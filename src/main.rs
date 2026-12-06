use crate::{mcp_agents, storage};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::io::{self, BufRead, Write};

#[derive(Deserialize)]
struct JsonRpcRequest {
    #[allow(dead_code)]
    jsonrpc: Option<String>,
    id: Option<Value>,
    method: String,
    #[serde(default)]
    params: Value,
}

#[derive(Serialize)]
struct JsonRpcResponse {
    jsonrpc: &'static str,
    id: Value,
    #[serde(skip_serializing_if = "Option::is_none")]
    result: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<Value>,
}

fn ok_resp(id: Value, result: Value) -> JsonRpcResponse {
    JsonRpcResponse {
        jsonrpc: "2.0",
        id,
        result: Some(result),
        error: None,
    }
}

fn err_resp(id: Value, code: i32, message: &str) -> JsonRpcResponse {
    JsonRpcResponse {
        jsonrpc: "2.0",
        id,
        result: None,
        error: Some(json!({ "code": code, "message": message })),
    }
}

fn number_lines(code: &str) -> String {
    code.lines()
        .enumerate()
        .map(|(i, line)| format!("{:>3} | {}", i + 1, line))
        .collect::<Vec<_>>()
        .join("\n")
}

fn text_tool_result(text: String, is_error: bool) -> Value {
    json!({
        "content": [{ "type": "text", "text": text }],
        "isError": is_error
    })
}

fn handle_tool_call(name: &str, _args: &Value) -> Value {
    let progress = storage::load_progress();
    if !progress.settings.mcp_enabled {
        return text_tool_result(
            "MCP Live Context Sharing is currently disabled in UnityQuest. Ask the user to open UnityQuest -> 'MCP' and enable Live Context Sharing.".to_string(),
            true,
        );
    }

    match name {
        "get_current_learning_context" => {
            let Some(live) = storage::load_live_state() else {
                return text_tool_result(
                    "UnityQuest has no active session snapshot yet. Ask the user to open UnityQuest and select a lesson.".to_string(),
                    false,
                );
            };
            let numbered = number_lines(&live.current_code);
            let run_str = match &live.last_run {
                Some(r) => serde_json::to_string_pretty(r).unwrap_or_default(),
                None => "Not run yet".to_string(),
            };
            let summary = format!(
                "# UnityQuest Live Learning Context\n\
                 - **View:** {view}\n\
                 - **Module:** {mod_title}\n\
                 - **Lesson:** {num} {les_title} (`{les_id}`)\n\
                 - **Practice:** {prac_title}\n\
                 - **File:** `{filename}` (mode: `{mode}`)\n\
                 - **Progress:** {done_prac}/32 labs passed, {xp} XP\n\n\
                 ## Lesson Theory Summary\n{theory}\n\n\
                 ## Practice Goal\n{prac_desc}\n\n\
                 ## Learner's Current C# Code\n```csharp\n{code}\n```\n\n\
                 ## Latest Run Result\n```json\n{run}\n```\n\n\
                 ## Available Hints\n{hints}",
                view = live.view,
                mod_title = live.module_title,
                num = live.lesson_number,
                les_title = live.lesson_title,
                les_id = live.lesson_id,
                prac_title = live.practice_title,
                filename = live.filename,
                mode = live.code_mode,
                done_prac = progress.completed_practices.len(),
                xp = progress.xp,
                theory = live.theory_summary,
                prac_desc = live.practice_description,
                code = numbered,
                run = run_str,
                hints = if live.hints.is_empty() {
                    "(none)".to_string()
                } else {
                    live.hints
                        .iter()
                        .enumerate()
                        .map(|(i, h)| format!("{}. {}", i + 1, h))
                        .collect::<Vec<_>>()
                        .join("\n")
                },
            );
            text_tool_result(summary, false)
        }
        "get_current_code" => {
            let Some(live) = storage::load_live_state() else {
                return text_tool_result("No open lesson code found yet.".to_string(), false);
            };
            let msg = format!(
                "Lesson: {} {} (`{}`)\nFile: `{}` (mode: `{}`)\nUpdated: {}\n\n```csharp\n{}\n```",
                live.lesson_number,
                live.lesson_title,
                live.lesson_id,
                live.filename,
                live.code_mode,
                live.updated_at,
                number_lines(&live.current_code)
            );
            text_tool_result(msg, false)
        }
        "get_last_run_result" => {
            let Some(live) = storage::load_live_state() else {
                return text_tool_result("No active session found.".to_string(), false);
            };
            match live.last_run {
                Some(run) => text_tool_result(
                    serde_json::to_string_pretty(&run).unwrap_or_else(|_| run.to_string()),
                    false,
                ),
                None => text_tool_result(
                    format!("The learner has not clicked 'Run Code' yet on {} {}.", live.lesson_number, live.lesson_title),
                    false,
                ),
            }
        }
        "get_learning_progress" => {
            let payload = json!({
                "xp": progress.xp,
                "completed_lessons": progress.completed_lessons,
                "completed_practices": progress.completed_practices,
                "quizzes_correct_count": progress.quiz_correct.len(),
                "last_lesson_id": progress.settings.last_lesson_id,
                "saved_code_lessons": progress.saved_code.keys().collect::<Vec<_>>()
            });
            text_tool_result(serde_json::to_string_pretty(&payload).unwrap_or_default(), false)
        }
        _ => text_tool_result(format!("Unknown tool: {name}"), true),
    }
}

pub fn run_stdio_server() {
    let stdin = io::stdin();
    let stdout = io::stdout();
    let mut out = io::BufWriter::new(stdout.lock());

    for line_res in stdin.lock().lines() {
        let Ok(line) = line_res else { break };
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }

        let Ok(req) = serde_json::from_str::<JsonRpcRequest>(trimmed) else {
            continue;
        };

        let Some(id) = req.id else {
            continue;
        };

        let resp = match req.method.as_str() {
            "initialize" => {
                if let Some(client) = req.params.get("clientInfo") {
                    let cname = client.get("name").and_then(|v| v.as_str()).unwrap_or("");
                    let cver = client.get("version").and_then(|v| v.as_str()).unwrap_or("");
                    mcp_agents::record_connected_client(cname, cver);
                }
                ok_resp(
                    id,
                    json!({
                        "protocolVersion": "2024-11-05",
                        "capabilities": {
                            "tools": { "listChanged": false },
                            "resources": { "subscribe": false, "listChanged": false },
                            "prompts": { "listChanged": false }
                        },
                        "serverInfo": {
                            "name": "unityquest-mcp",
                            "version": "0.1.0"
                        }
                    }),
                )
            }
            "ping" => ok_resp(id, json!({})),
            "tools/list" => ok_resp(
                id,
                json!({
                    "tools": [
                        {
                            "name": "get_current_learning_context",
                            "description": "Read what the user is currently learning in UnityQuest (current module, lesson theory, practice task, their live C# code with line numbers, and latest compiler/run output) so you can explain concepts or debug with them.",
                            "inputSchema": { "type": "object", "properties": {}, "additionalProperties": false }
                        },
                        {
                            "name": "get_current_code",
                            "description": "Get the exact C# code currently written in the UnityQuest editor with line numbers.",
                            "inputSchema": { "type": "object", "properties": {}, "additionalProperties": false }
                        },
                        {
                            "name": "get_last_run_result",
                            "description": "Get the latest C# Roslyn compiler errors, friendly hints, Debug.Log output, and test check results from UnityQuest.",
                            "inputSchema": { "type": "object", "properties": {}, "additionalProperties": false }
                        },
                        {
                            "name": "get_learning_progress",
                            "description": "Get the learner's completed UnityQuest lessons, passed coding labs, quizzes, and XP.",
                            "inputSchema": { "type": "object", "properties": {}, "additionalProperties": false }
                        }
                    ]
                }),
            ),
            "tools/call" => {
                let name = req.params.get("name").and_then(|v| v.as_str()).unwrap_or("");
                let args = req.params.get("arguments").cloned().unwrap_or(Value::Null);
                ok_resp(id, handle_tool_call(name, &args))
            }
            "resources/list" => ok_resp(
                id,
                json!({
                    "resources": [
                        {
                            "uri": "unityquest://live-state",
                            "name": "UnityQuest Live Lesson & Code",
                            "description": "Real-time snapshot of the lesson, editor code, and last run output",
                            "mimeType": "application/json"
                        },
                        {
                            "uri": "unityquest://progress",
                            "name": "UnityQuest Progress",
                            "description": "Learner progress, completed labs, and XP",
                            "mimeType": "application/json"
                        }
                    ]
                }),
            ),
            "resources/read" => {
                let uri = req.params.get("uri").and_then(|v| v.as_str()).unwrap_or("");
                let progress = storage::load_progress();
                if !progress.settings.mcp_enabled {
                    err_resp(id, -32000, "MCP sharing is disabled in UnityQuest settings.")
                } else if uri == "unityquest://live-state" {
                    let data = storage::load_live_state()
                        .and_then(|s| serde_json::to_string_pretty(&s).ok())
                        .unwrap_or_else(|| "{}".to_string());
                    ok_resp(
                        id,
                        json!({
                            "contents": [{ "uri": uri, "mimeType": "application/json", "text": data }]
                        }),
                    )
                } else if uri == "unityquest://progress" {
                    let data = serde_json::to_string_pretty(&progress).unwrap_or_else(|_| "{}".to_string());
                    ok_resp(
                        id,
                        json!({
                            "contents": [{ "uri": uri, "mimeType": "application/json", "text": data }]
                        }),
                    )
                } else {
                    err_resp(id, -32602, "Unknown resource URI")
                }
            }
            "prompts/list" => ok_resp(
                id,
                json!({
                    "prompts": [
                        {
                            "name": "explain_my_code",
                            "description": "Explain what I am currently learning in UnityQuest and walk through my current C# code step-by-step."
                        },
                        {
                            "name": "debug_my_unity_error",
                            "description": "Inspect my latest UnityQuest compiler/runtime error and guide me to fix it without spoiling the whole solution."
                        }
                    ]
                }),
            ),
            "prompts/get" => {
                let pname = req.params.get("name").and_then(|v| v.as_str()).unwrap_or("");
                let prompt_text = match pname {
                    "debug_my_unity_error" => "Call `get_current_learning_context` first. Explain the learner's latest compiler or runtime error in beginner-friendly Unity C# terms, point to the exact line number, and give a helpful nudge without immediately pasting the full solution unless they ask.",
                    _ => "Call `get_current_learning_context` first. Explain the current Unity C# concept clearly, walk through what the learner's current code is doing line-by-line, and suggest the next step."
                };
                ok_resp(
                    id,
                    json!({
                        "description": "UnityQuest interactive tutor prompt",
                        "messages": [{
                            "role": "user",
                            "content": { "type": "text", "text": prompt_text }
                        }]
                    }),
                )
            }
            other => err_resp(id, -32601, &format!("Method not found: {other}")),
        };

        if let Ok(line_out) = serde_json::to_string(&resp) {
            let _ = writeln!(out, "{line_out}");
            let _ = out.flush();
        }
    }
}
