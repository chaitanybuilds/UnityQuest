#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod mcp;
mod mcp_agents;
mod runner;
mod storage;

use runner::RunnerManager;
use serde::Deserialize;
use std::process::Command;
use std::sync::Arc;
use tao::dpi::LogicalSize;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder};
use tao::window::WindowBuilder;
use wry::http::{header::CONTENT_TYPE, Response};
use wry::WebViewBuilder;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x08000000;

enum UserEvent {
    EvalJs(String),
}

#[derive(Deserialize)]
#[serde(tag = "type")]
enum IpcMessage {
    #[serde(rename = "init")]
    Init,
    #[serde(rename = "run_code")]
    RunCode {
        #[serde(rename = "requestId")]
        request_id: String,
        payload: serde_json::Value,
    },
    #[serde(rename = "save_progress")]
    SaveProgress { progress: storage::UserProgress },
    #[serde(rename = "update_live_state")]
    UpdateLiveState { state: storage::LiveState },
    #[serde(rename = "reset_progress")]
    ResetProgress,
    #[serde(rename = "scan_mcp_agents")]
    ScanMcpAgents,
    #[serde(rename = "auto_configure_mcp_agent")]
    AutoConfigureMcpAgent {
        #[serde(rename = "agentId")]
        agent_id: String,
    },
    #[serde(rename = "auto_configure_all_mcp_agents")]
    AutoConfigureAllMcpAgents,
    #[serde(rename = "open_external_url")]
    OpenExternalUrl { url: String },
}

fn resolve_mcp_command() -> (String, Vec<String>) {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let mcp_name = if cfg!(windows) {
                "unity_quest_mcp.exe"
            } else {
                "unity_quest_mcp"
            };
            let mcp_exe = dir.join(mcp_name);
            if mcp_exe.exists() {
                return (mcp_exe.to_string_lossy().into_owned(), vec![]);
            }
        }
        return (exe.to_string_lossy().into_owned(), vec!["--mcp".to_string()]);
    }
    ("unity_quest_mcp.exe".to_string(), vec![])
}

fn open_url_in_browser(url: &str) {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return;
    }
    #[cfg(target_os = "windows")]
    {
        let mut cmd = Command::new("cmd");
        cmd.args(["/C", "start", "", url]);
        cmd.creation_flags(CREATE_NO_WINDOW);
        let _ = cmd.spawn();
    }
    #[cfg(target_os = "macos")]
    {
        let _ = Command::new("open").arg(url).spawn();
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let _ = Command::new("xdg-open").arg(url).spawn();
    }
}

fn asset_response(path: &str) -> Response<std::borrow::Cow<'static, [u8]>> {
    let clean = path.trim_start_matches('/');
    let (bytes, mime): (&'static [u8], &'static str) = match clean {
        "" | "index.html" => (include_bytes!("../ui/index.html"), "text/html; charset=utf-8"),
        "styles.css" => (include_bytes!("../ui/styles.css"), "text/css; charset=utf-8"),
        "editor.js" => (include_bytes!("../ui/editor.js"), "application/javascript; charset=utf-8"),
        "viewport.js" => (include_bytes!("../ui/viewport.js"), "application/javascript; charset=utf-8"),
        "curriculum.js" => (include_bytes!("../ui/curriculum.js"), "application/javascript; charset=utf-8"),
        "app.js" => (include_bytes!("../ui/app.js"), "application/javascript; charset=utf-8"),
        _ => (b"Not Found", "text/plain; charset=utf-8"),
    };

    Response::builder()
        .status(if mime.starts_with("text/plain") { 404 } else { 200 })
        .header(CONTENT_TYPE, mime)
        .body(std::borrow::Cow::Borrowed(bytes))
        .unwrap()
}

fn main() -> wry::Result<()> {
    if std::env::args().any(|a| a == "--mcp") {
        mcp::run_stdio_server();
        return Ok(());
    }

    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    let window = WindowBuilder::new()
        .with_title("UnityQuest - Learn C# for Unity From Zero to Master")
        .with_inner_size(LogicalSize::new(1440.0, 900.0))
        .with_min_inner_size(LogicalSize::new(1080.0, 680.0))
        .build(&event_loop)
        .expect("Failed to create application window");

    let runner = Arc::new(RunnerManager::new());

    {
        let runner_warm = Arc::clone(&runner);
        let proxy_warm = proxy.clone();
        std::thread::spawn(move || {
            let status = runner_warm.warm_up();
            if let Ok(json) = serde_json::to_string(&status) {
                let _ = proxy_warm.send_event(UserEvent::EvalJs(format!(
                    "window.__onEngineStatus && window.__onEngineStatus({json});"
                )));
            }
        });
    }

    let runner_ipc = Arc::clone(&runner);
    let proxy_ipc = proxy.clone();

    let webview = WebViewBuilder::new()
        .with_custom_protocol("unityquest".into(), |_id, request| {
            let path = request.uri().path();
            asset_response(path)
        })
        .with_url("http://unityquest.localhost/index.html")
        .with_ipc_handler(move |request| {
            let body = request.body();
            let Ok(msg) = serde_json::from_str::<IpcMessage>(body) else {
                return;
            };
            match msg {
                IpcMessage::Init => {
                    let progress = storage::load_progress();
                    let status = runner_ipc.warm_up();
                    let (mcp_cmd, mcp_args) = resolve_mcp_command();
                    let agents = mcp_agents::scan_all_agents(&mcp_cmd, &mcp_args);
                    let payload = serde_json::json!({
                        "progress": progress,
                        "engineStatus": status,
                        "mcpInfo": {
                            "mcpBinaryPath": mcp_cmd,
                            "mcpArgs": mcp_args,
                            "liveStatePath": storage::live_state_file_path().to_string_lossy()
                        },
                        "mcpAgents": agents
                    });
                    let _ = proxy_ipc.send_event(UserEvent::EvalJs(format!(
                        "window.__onInit && window.__onInit({payload});"
                    )));
                }
                IpcMessage::RunCode {
                    request_id,
                    payload,
                } => {
                    let runner_bg = Arc::clone(&runner_ipc);
                    let proxy_bg = proxy_ipc.clone();
                    std::thread::spawn(move || {
                        let req_str = payload.to_string();
                        let res_str = runner_bg.execute_json(&req_str);
                        let req_id_json =
                            serde_json::to_string(&request_id).unwrap_or_else(|_| "\"\"".into());
                        let js = format!(
                            "window.__onRunResult && window.__onRunResult({req_id_json}, {res_str});"
                        );
                        let _ = proxy_bg.send_event(UserEvent::EvalJs(js));
                    });
                }
                IpcMessage::SaveProgress { progress } => {
                    let _ = storage::save_progress(&progress);
                }
                IpcMessage::UpdateLiveState { state } => {
                    let _ = storage::save_live_state(&state);
                }
                IpcMessage::ResetProgress => {
                    if let Ok(fresh) = storage::reset_progress() {
                        if let Ok(json) = serde_json::to_string(&fresh) {
                            let _ = proxy_ipc.send_event(UserEvent::EvalJs(format!(
                                "window.__onProgressReset && window.__onProgressReset({json});"
                            )));
                        }
                    }
                }
                IpcMessage::ScanMcpAgents => {
                    let (mcp_cmd, mcp_args) = resolve_mcp_command();
                    let agents = mcp_agents::scan_all_agents(&mcp_cmd, &mcp_args);
                    if let Ok(json) = serde_json::to_string(&agents) {
                        let _ = proxy_ipc.send_event(UserEvent::EvalJs(format!(
                            "window.__onMcpAgents && window.__onMcpAgents({json});"
                        )));
                    }
                }
                IpcMessage::AutoConfigureMcpAgent { agent_id } => {
                    let (mcp_cmd, mcp_args) = resolve_mcp_command();
                    let result = mcp_agents::auto_configure_agent(&agent_id, &mcp_cmd, &mcp_args);
                    let agents = mcp_agents::scan_all_agents(&mcp_cmd, &mcp_args);
                    let payload = match result {
                        Ok(msg) => serde_json::json!({ "ok": true, "message": msg, "agents": agents }),
                        Err(err) => serde_json::json!({ "ok": false, "message": err, "agents": agents }),
                    };
                    let _ = proxy_ipc.send_event(UserEvent::EvalJs(format!(
                        "window.__onMcpConfigured && window.__onMcpConfigured({payload});"
                    )));
                }
                IpcMessage::AutoConfigureAllMcpAgents => {
                    let (mcp_cmd, mcp_args) = resolve_mcp_command();
                    let before = mcp_agents::scan_all_agents(&mcp_cmd, &mcp_args);
                    let mut configured_count = 0usize;
                    let mut errors = Vec::new();
                    for agent in before.iter().filter(|a| a.installed && !a.configured) {
                        match mcp_agents::auto_configure_agent(&agent.id, &mcp_cmd, &mcp_args) {
                            Ok(_) => configured_count += 1,
                            Err(e) => errors.push(e),
                        }
                    }
                    let agents = mcp_agents::scan_all_agents(&mcp_cmd, &mcp_args);
                    let msg = if errors.is_empty() {
                        format!("Auto-configured {configured_count} detected AI agent(s).")
                    } else {
                        format!(
                            "Configured {configured_count} agent(s); {} error(s): {}",
                            errors.len(),
                            errors.join("; ")
                        )
                    };
                    let payload = serde_json::json!({
                        "ok": errors.is_empty(),
                        "message": msg,
                        "agents": agents
                    });
                    let _ = proxy_ipc.send_event(UserEvent::EvalJs(format!(
                        "window.__onMcpConfigured && window.__onMcpConfigured({payload});"
                    )));
                }
                IpcMessage::OpenExternalUrl { url } => {
                    open_url_in_browser(&url);
                }
            }
        })
        .build(&window)?;

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => *control_flow = ControlFlow::Exit,
            Event::UserEvent(UserEvent::EvalJs(script)) => {
                let _ = webview.evaluate_script(&script);
            }
            _ => {}
        }
    });
}