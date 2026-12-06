use serde::{Deserialize, Serialize};
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct ConnectedClientRecord {
    pub name: String,
    pub version: String,
    pub last_seen_epoch: u64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct McpAgentStatus {
    pub id: String,
    pub name: String,
    pub format: String,
    pub config_path: String,
    pub installed: bool,
    pub configured: bool,
    pub connected: bool,
    pub last_seen_epoch: Option<u64>,
    pub snippet: String,
}

enum ConfigFormat {
    Json {
        server_map_key: &'static str,
        include_stdio_type: bool,
    },
    JsonOpenCode,
    TomlCodex,
}

struct AgentSpec {
    id: &'static str,
    name: &'static str,
    format: ConfigFormat,
    config_path: PathBuf,
    install_markers: Vec<PathBuf>,
    client_aliases: &'static [&'static str],
}

fn home_dir() -> PathBuf {
    std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."))
}

fn appdata_dir() -> PathBuf {
    std::env::var_os("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|| home_dir().join("AppData").join("Roaming"))
}

fn clients_record_path() -> PathBuf {
    crate::storage::data_dir_path().join("mcp_clients.json")
}

pub fn record_connected_client(name: &str, version: &str) {
    if name.trim().is_empty() {
        return;
    }
    let path = clients_record_path();
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    let mut map: HashMap<String, ConnectedClientRecord> = fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);

    let key = name.trim().to_lowercase();
    map.insert(
        key,
        ConnectedClientRecord {
            name: name.trim().to_string(),
            version: version.trim().to_string(),
            last_seen_epoch: now,
        },
    );

    if let Ok(json_str) = serde_json::to_string_pretty(&map) {
        let _ = fs::write(path, json_str);
    }
}

fn load_connected_clients() -> HashMap<String, ConnectedClientRecord> {
    fs::read_to_string(clients_record_path())
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn build_agent_specs() -> Vec<AgentSpec> {
    let home = home_dir();
    let appdata = appdata_dir();

    vec![
        AgentSpec {
            id: "claude_desktop",
            name: "Claude Desktop",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: appdata.join("Claude").join("claude_desktop_config.json"),
            install_markers: vec![appdata.join("Claude")],
            client_aliases: &["claude-ai", "claude desktop", "claude"],
        },
        AgentSpec {
            id: "claude_code",
            name: "Claude Code (CLI)",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: home.join(".claude.json"),
            install_markers: vec![home.join(".claude.json"), home.join(".claude")],
            client_aliases: &["claude-code"],
        },
        AgentSpec {
            id: "cursor",
            name: "Cursor",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: home.join(".cursor").join("mcp.json"),
            install_markers: vec![home.join(".cursor"), appdata.join("Cursor")],
            client_aliases: &["cursor"],
        },
        AgentSpec {
            id: "windsurf",
            name: "Windsurf",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: home.join(".codeium").join("windsurf").join("mcp_config.json"),
            install_markers: vec![home.join(".codeium").join("windsurf"), appdata.join("Windsurf")],
            client_aliases: &["windsurf", "codeium"],
        },
        AgentSpec {
            id: "vscode",
            name: "VS Code / GitHub Copilot",
            format: ConfigFormat::Json {
                server_map_key: "servers",
                include_stdio_type: true,
            },
            config_path: appdata.join("Code").join("User").join("mcp.json"),
            install_markers: vec![appdata.join("Code"), home.join(".vscode")],
            client_aliases: &["visual studio code", "vscode", "copilot"],
        },
        AgentSpec {
            id: "codex_cli",
            name: "OpenAI Codex CLI",
            format: ConfigFormat::TomlCodex,
            config_path: home.join(".codex").join("config.toml"),
            install_markers: vec![home.join(".codex")],
            client_aliases: &["codex", "openai-codex"],
        },
        AgentSpec {
            id: "gemini_cli",
            name: "Gemini CLI",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: home.join(".gemini").join("settings.json"),
            install_markers: vec![home.join(".gemini")],
            client_aliases: &["gemini-cli", "gemini"],
        },
        AgentSpec {
            id: "antigravity",
            name: "Antigravity",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: home.join(".gemini").join("antigravity").join("mcp_config.json"),
            install_markers: vec![home.join(".gemini").join("antigravity")],
            client_aliases: &["antigravity"],
        },
        AgentSpec {
            id: "opencode",
            name: "OpenCode",
            format: ConfigFormat::JsonOpenCode,
            config_path: home.join(".config").join("opencode").join("opencode.json"),
            install_markers: vec![home.join(".config").join("opencode")],
            client_aliases: &["opencode"],
        },
        AgentSpec {
            id: "cline",
            name: "Cline (VS Code)",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: appdata
                .join("Code")
                .join("User")
                .join("globalStorage")
                .join("saoudrizwan.claude-dev")
                .join("settings")
                .join("cline_mcp_settings.json"),
            install_markers: vec![appdata
                .join("Code")
                .join("User")
                .join("globalStorage")
                .join("saoudrizwan.claude-dev")],
            client_aliases: &["cline"],
        },
        AgentSpec {
            id: "roo_code",
            name: "Roo Code (VS Code)",
            format: ConfigFormat::Json {
                server_map_key: "mcpServers",
                include_stdio_type: false,
            },
            config_path: appdata
                .join("Code")
                .join("User")
                .join("globalStorage")
                .join("rooveterinaryinc.roo-cline")
                .join("settings")
                .join("mcp_settings.json"),
            install_markers: vec![appdata
                .join("Code")
                .join("User")
                .join("globalStorage")
                .join("rooveterinaryinc.roo-cline")],
            client_aliases: &["roo-cline", "roo code", "roo"],
        },
        AgentSpec {
            id: "zed",
            name: "Zed Editor",
            format: ConfigFormat::Json {
                server_map_key: "context_servers",
                include_stdio_type: false,
            },
            config_path: appdata.join("Zed").join("settings.json"),
            install_markers: vec![appdata.join("Zed")],
            client_aliases: &["zed"],
        },
    ]
}

fn is_configured_json(path: &Path, server_map_key: &str) -> bool {
    let Ok(raw) = fs::read_to_string(path) else {
        return false;
    };
    let Ok(val) = serde_json::from_str::<Value>(&raw) else {
        return false;
    };
    let Some(servers) = val.get(server_map_key).and_then(|v| v.as_object()) else {
        return false;
    };
    if servers.contains_key("unityquest") || servers.contains_key("UnityQuest") {
        return true;
    }
    servers.values().any(|entry| {
        entry
            .get("command")
            .and_then(|c| c.as_str())
            .map(|c| c.to_lowercase().contains("unity_quest"))
            .unwrap_or(false)
    })
}

fn is_configured_opencode(path: &Path) -> bool {
    let Ok(raw) = fs::read_to_string(path) else {
        return false;
    };
    let Ok(val) = serde_json::from_str::<Value>(&raw) else {
        return false;
    };
    let Some(mcp_map) = val.get("mcp").and_then(|v| v.as_object()) else {
        return false;
    };
    mcp_map.contains_key("unityquest") || mcp_map.contains_key("UnityQuest")
}

fn is_configured_toml(path: &Path) -> bool {
    let Ok(raw) = fs::read_to_string(path) else {
        return false;
    };
    raw.lines().any(|line| {
        let t = line.trim();
        t == "[mcp_servers.unityquest]" || t == "[mcp_servers.\"unityquest\"]"
    })
}

fn escape_toml_str(s: &str) -> String {
    s.replace('\\', "\\\\").replace('"', "\\\"")
}

fn build_snippet(spec: &AgentSpec, mcp_cmd: &str, mcp_args: &[String]) -> String {
    match &spec.format {
        ConfigFormat::Json {
            server_map_key,
            include_stdio_type,
        } => {
            let mut entry = Map::new();
            if *include_stdio_type {
                entry.insert("type".to_string(), json!("stdio"));
            }
            entry.insert("command".to_string(), json!(mcp_cmd));
            entry.insert("args".to_string(), json!(mcp_args));

            let mut servers = Map::new();
            servers.insert("unityquest".to_string(), Value::Object(entry));

            let mut root = Map::new();
            root.insert((*server_map_key).to_string(), Value::Object(servers));
            serde_json::to_string_pretty(&Value::Object(root)).unwrap_or_default()
        }
        ConfigFormat::JsonOpenCode => {
            let mut cmd_vec = vec![mcp_cmd.to_string()];
            cmd_vec.extend(mcp_args.iter().cloned());
            let root = json!({
                "mcp": {
                    "unityquest": {
                        "type": "local",
                        "command": cmd_vec,
                        "enabled": true
                    }
                }
            });
            serde_json::to_string_pretty(&root).unwrap_or_default()
        }
        ConfigFormat::TomlCodex => {
            let args_toml = mcp_args
                .iter()
                .map(|a| format!("\"{}\"", escape_toml_str(a)))
                .collect::<Vec<_>>()
                .join(", ");
            format!(
                "[mcp_servers.unityquest]\ncommand = \"{}\"\nargs = [{}]",
                escape_toml_str(mcp_cmd),
                args_toml
            )
        }
    }
}

pub fn scan_all_agents(mcp_cmd: &str, mcp_args: &[String]) -> Vec<McpAgentStatus> {
    let clients = load_connected_clients();
    build_agent_specs()
        .into_iter()
        .map(|spec| {
            let installed =
                spec.install_markers.iter().any(|p| p.exists()) || spec.config_path.exists();
            let configured = match &spec.format {
                ConfigFormat::Json { server_map_key, .. } => {
                    is_configured_json(&spec.config_path, server_map_key)
                }
                ConfigFormat::JsonOpenCode => is_configured_opencode(&spec.config_path),
                ConfigFormat::TomlCodex => is_configured_toml(&spec.config_path),
            };
            let matched_client = clients.iter().find_map(|(k, rec)| {
                if spec.client_aliases.iter().any(|alias| k.contains(alias)) {
                    Some(rec)
                } else {
                    None
                }
            });
            let format = match spec.format {
                ConfigFormat::Json { .. } | ConfigFormat::JsonOpenCode => "json".to_string(),
                ConfigFormat::TomlCodex => "toml".to_string(),
            };
            McpAgentStatus {
                id: spec.id.to_string(),
                name: spec.name.to_string(),
                format,
                config_path: spec.config_path.to_string_lossy().into_owned(),
                installed,
                configured,
                connected: matched_client.is_some(),
                last_seen_epoch: matched_client.map(|c| c.last_seen_epoch),
                snippet: build_snippet(&spec, mcp_cmd, mcp_args),
            }
        })
        .collect()
}

pub fn auto_configure_agent(
    agent_id: &str,
    mcp_cmd: &str,
    mcp_args: &[String],
) -> Result<String, String> {
    let spec = build_agent_specs()
        .into_iter()
        .find(|s| s.id == agent_id)
        .ok_or_else(|| format!("Unknown agent ID: {agent_id}"))?;

    if let Some(parent) = spec.config_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create directory {}: {e}", parent.display()))?;
    }

    match &spec.format {
        ConfigFormat::Json {
            server_map_key,
            include_stdio_type,
        } => {
            let mut root: Value = if spec.config_path.exists() {
                let raw = fs::read_to_string(&spec.config_path)
                    .map_err(|e| format!("Failed to read {}: {e}", spec.config_path.display()))?;
                if raw.trim().is_empty() {
                    json!({})
                } else {
                    serde_json::from_str(&raw).map_err(|e| {
                        format!(
                            "{} contains invalid JSON ({e}). Fix it manually before auto-configuring.",
                            spec.config_path.display()
                        )
                    })?
                }
            } else {
                json!({})
            };

            let root_obj = root.as_object_mut().ok_or_else(|| {
                format!("{} root must be a JSON object", spec.config_path.display())
            })?;

            if !root_obj.contains_key(*server_map_key) {
                root_obj.insert((*server_map_key).to_string(), json!({}));
            }
            let servers_obj = root_obj
                .get_mut(*server_map_key)
                .and_then(|v| v.as_object_mut())
                .ok_or_else(|| format!("'{server_map_key}' is not a JSON object"))?;

            let mut entry = Map::new();
            if *include_stdio_type {
                entry.insert("type".to_string(), json!("stdio"));
            }
            entry.insert("command".to_string(), json!(mcp_cmd));
            entry.insert("args".to_string(), json!(mcp_args));

            servers_obj.insert("unityquest".to_string(), Value::Object(entry));

            let pretty = serde_json::to_string_pretty(&root)
                .map_err(|e| format!("Failed to serialize JSON: {e}"))?;
            fs::write(&spec.config_path, pretty)
                .map_err(|e| format!("Failed to write {}: {e}", spec.config_path.display()))?;
        }
        ConfigFormat::JsonOpenCode => {
            let mut root: Value = if spec.config_path.exists() {
                let raw = fs::read_to_string(&spec.config_path)
                    .map_err(|e| format!("Failed to read {}: {e}", spec.config_path.display()))?;
                if raw.trim().is_empty() {
                    json!({})
                } else {
                    serde_json::from_str(&raw).map_err(|e| {
                        format!(
                            "{} contains invalid JSON ({e}). Fix it manually before auto-configuring.",
                            spec.config_path.display()
                        )
                    })?
                }
            } else {
                json!({})
            };

            let root_obj = root.as_object_mut().ok_or_else(|| {
                format!("{} root must be a JSON object", spec.config_path.display())
            })?;

            if !root_obj.contains_key("mcp") {
                root_obj.insert("mcp".to_string(), json!({}));
            }
            let mcp_obj = root_obj
                .get_mut("mcp")
                .and_then(|v| v.as_object_mut())
                .ok_or_else(|| "'mcp' is not a JSON object".to_string())?;

            let mut cmd_vec = vec![mcp_cmd.to_string()];
            cmd_vec.extend(mcp_args.iter().cloned());

            mcp_obj.insert(
                "unityquest".to_string(),
                json!({
                    "type": "local",
                    "command": cmd_vec,
                    "enabled": true
                }),
            );

            let pretty = serde_json::to_string_pretty(&root)
                .map_err(|e| format!("Failed to serialize JSON: {e}"))?;
            fs::write(&spec.config_path, pretty)
                .map_err(|e| format!("Failed to write {}: {e}", spec.config_path.display()))?;
        }
        ConfigFormat::TomlCodex => {
            if is_configured_toml(&spec.config_path) {
                return Ok(format!("{} is already configured.", spec.name));
            }
            let mut existing = if spec.config_path.exists() {
                fs::read_to_string(&spec.config_path)
                    .map_err(|e| format!("Failed to read {}: {e}", spec.config_path.display()))?
            } else {
                String::new()
            };
            if !existing.is_empty() && !existing.ends_with('\n') {
                existing.push('\n');
            }
            if !existing.is_empty() {
                existing.push('\n');
            }
            existing.push_str(&build_snippet(&spec, mcp_cmd, mcp_args));
            existing.push('\n');
            fs::write(&spec.config_path, existing)
                .map_err(|e| format!("Failed to write {}: {e}", spec.config_path.display()))?;
        }
    }

    Ok(format!(
        "Configured {} at {}",
        spec.name,
        spec.config_path.display()
    ))
}