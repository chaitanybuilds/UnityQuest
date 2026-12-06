use serde::{Deserialize, Serialize};
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin, ChildStdout, Command, Stdio};
use std::sync::Mutex;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x08000000;

struct WorkerProcess {
    child: Child,
    stdin: ChildStdin,
    stdout: BufReader<ChildStdout>,
}

pub struct RunnerManager {
    worker: Mutex<Option<WorkerProcess>>,
    project_root: PathBuf,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EngineStatus {
    pub ready: bool,
    pub label: String,
    pub detail: String,
}

impl RunnerManager {
    pub fn new() -> Self {
        let project_root = Self::detect_project_root();
        Self {
            worker: Mutex::new(None),
            project_root,
        }
    }

    fn detect_project_root() -> PathBuf {
        if let Ok(exe) = std::env::current_exe() {
            // Check sibling csharp_runner (e.g. running from project root or packaged dist)
            for ancestor in exe.ancestors() {
                let candidate = ancestor.join("csharp_runner");
                if candidate.exists() {
                    return ancestor.to_path_buf();
                }
            }
        }
        std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
    }

    fn find_runner_command(&self) -> Option<(String, Vec<String>)> {
        let runner_dir = self.project_root.join("csharp_runner");
        let release_exe = runner_dir.join("bin").join("Release").join("net10.0").join("UnityQuest.Runner.exe");
        let release_dll = runner_dir.join("bin").join("Release").join("net10.0").join("UnityQuest.Runner.dll");
        let debug_dll = runner_dir.join("bin").join("Debug").join("net10.0").join("UnityQuest.Runner.dll");

        if release_exe.exists() {
            return Some((release_exe.to_string_lossy().into_owned(), vec![]));
        }
        if release_dll.exists() {
            return Some(("dotnet".to_string(), vec![release_dll.to_string_lossy().into_owned()]));
        }
        if debug_dll.exists() {
            return Some(("dotnet".to_string(), vec![debug_dll.to_string_lossy().into_owned()]));
        }

        // Check next to exe directly
        if let Ok(exe) = std::env::current_exe() {
            if let Some(dir) = exe.parent() {
                let bundled_exe = dir.join("UnityQuest.Runner.exe");
                let bundled_dll = dir.join("UnityQuest.Runner.dll");
                if bundled_exe.exists() {
                    return Some((bundled_exe.to_string_lossy().into_owned(), vec![]));
                }
                if bundled_dll.exists() {
                    return Some(("dotnet".to_string(), vec![bundled_dll.to_string_lossy().into_owned()]));
                }
            }
        }

        let csproj = runner_dir.join("UnityQuest.Runner.csproj");
        if csproj.exists() {
            return Some((
                "dotnet".to_string(),
                vec![
                    "run".to_string(),
                    "--project".to_string(),
                    csproj.to_string_lossy().into_owned(),
                    "-c".to_string(),
                    "Release".to_string(),
                ],
            ));
        }

        None
    }

    fn spawn_worker(&self) -> Result<WorkerProcess, String> {
        let (program, args) = self
            .find_runner_command()
            .ok_or_else(|| "Could not find UnityQuest.Runner in csharp_runner/.".to_string())?;

        let mut cmd = Command::new(&program);
        cmd.args(&args)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let mut child = cmd
            .spawn()
            .map_err(|e| format!("Failed to start C# runner ({program}): {e}. Make sure .NET SDK/Runtime is installed."))?;

        let stdin = child.stdin.take().ok_or("Failed to open runner stdin")?;
        let stdout_raw = child.stdout.take().ok_or("Failed to open runner stdout")?;
        let mut stdout = BufReader::new(stdout_raw);

        // Wait for {"ready":true}
        let mut line = String::new();
        loop {
            line.clear();
            let n = stdout
                .read_line(&mut line)
                .map_err(|e| format!("Failed waiting for C# runner readiness: {e}"))?;
            if n == 0 {
                return Err("C# runner exited during startup.".to_string());
            }
            if line.contains("\"ready\":true") {
                break;
            }
        }

        Ok(WorkerProcess {
            child,
            stdin,
            stdout,
        })
    }

    pub fn warm_up(&self) -> EngineStatus {
        let mut guard = self.worker.lock().unwrap();
        if guard.is_some() {
            return EngineStatus {
                ready: true,
                label: "C# 13 / .NET 10 Ready".into(),
                detail: "Roslyn live compiler & Unity simulation engine active".into(),
            };
        }
        match self.spawn_worker() {
            Ok(proc) => {
                *guard = Some(proc);
                EngineStatus {
                    ready: true,
                    label: "C# 13 / .NET 10 Ready".into(),
                    detail: "Roslyn live compiler & Unity simulation engine active".into(),
                }
            }
            Err(err) => EngineStatus {
                ready: false,
                label: "C# Engine Offline".into(),
                detail: err,
            },
        }
    }

    pub fn execute_json(&self, request_json: &str) -> String {
        let mut guard = self.worker.lock().unwrap();
        if guard.is_none() {
            match self.spawn_worker() {
                Ok(proc) => *guard = Some(proc),
                Err(err) => {
                    return serde_json::json!({
                        "compiled": false,
                        "allPassed": false,
                        "runtimeError": err,
                        "diagnostics": [],
                        "checks": [],
                        "logs": [],
                        "frames": []
                    })
                    .to_string();
                }
            }
        }

        let compact = request_json.replace(['\r', '\n'], " ");
        if let Some(worker) = guard.as_mut() {
            if writeln!(worker.stdin, "{compact}").is_ok() && worker.stdin.flush().is_ok() {
                let mut resp = String::new();
                if let Ok(n) = worker.stdout.read_line(&mut resp) {
                    if n > 0 && !resp.trim().is_empty() {
                        return resp;
                    }
                }
            }
            // Worker died; clean up and retry once
            let _ = worker.child.kill();
            *guard = None;
        }

        match self.spawn_worker() {
            Ok(mut proc) => {
                let _ = writeln!(proc.stdin, "{compact}");
                let _ = proc.stdin.flush();
                let mut resp = String::new();
                let ok = proc.stdout.read_line(&mut resp).unwrap_or(0) > 0;
                *guard = Some(proc);
                if ok && !resp.trim().is_empty() {
                    return resp;
                }
            }
            Err(err) => {
                return serde_json::json!({
                    "compiled": false,
                    "allPassed": false,
                    "runtimeError": err,
                    "diagnostics": [],
                    "checks": [],
                    "logs": [],
                    "frames": []
                })
                .to_string();
            }
        }

        serde_json::json!({
            "compiled": false,
            "allPassed": false,
            "runtimeError": "C# runner failed to return a response.",
            "diagnostics": [],
            "checks": [],
            "logs": [],
            "frames": []
        })
        .to_string()
    }
}

impl Drop for RunnerManager {
    fn drop(&mut self) {
        if let Ok(mut guard) = self.worker.lock() {
            if let Some(mut w) = guard.take() {
                let _ = w.child.kill();
            }
        }
    }
}
