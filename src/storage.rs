use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct UserSettings {
    pub font_size: u8,
    pub sound_enabled: bool,
    pub last_lesson_id: Option<String>,
    pub mcp_enabled: bool,
}

impl Default for UserSettings {
    fn default() -> Self {
        Self {
            font_size: 14,
            sound_enabled: true,
            last_lesson_id: None,
            mcp_enabled: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct UserProgress {
    pub completed_lessons: Vec<String>,
    pub completed_practices: Vec<String>,
    pub quiz_correct: Vec<String>,
    pub saved_code: HashMap<String, String>,
    pub xp: u32,
    pub settings: UserSettings,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct LiveState {
    pub updated_at: String,
    pub view: String,
    pub module_id: String,
    pub module_title: String,
    pub lesson_id: String,
    pub lesson_number: String,
    pub lesson_title: String,
    pub theory_summary: String,
    pub practice_title: String,
    pub practice_description: String,
    pub code_mode: String,
    pub filename: String,
    pub starter_code: String,
    pub current_code: String,
    pub hints: Vec<String>,
    pub last_run: Option<serde_json::Value>,
}

pub fn data_dir_path() -> PathBuf {
    let base = std::env::var_os("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("UnityQuest")
}

pub fn progress_file_path() -> PathBuf {
    data_dir_path().join("progress.json")
}

pub fn live_state_file_path() -> PathBuf {
    data_dir_path().join("live_state.json")
}

pub fn load_progress() -> UserProgress {
    let path = progress_file_path();
    match fs::read_to_string(&path) {
        Ok(contents) => serde_json::from_str(&contents).unwrap_or_default(),
        Err(_) => UserProgress::default(),
    }
}

pub fn save_progress(progress: &UserProgress) -> Result<(), String> {
    let path = progress_file_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create config dir: {e}"))?;
    }
    let json = serde_json::to_string_pretty(progress)
        .map_err(|e| format!("Failed to serialize progress: {e}"))?;
    fs::write(&path, json).map_err(|e| format!("Failed to write progress: {e}"))?;
    Ok(())
}

pub fn reset_progress() -> Result<UserProgress, String> {
    let fresh = UserProgress::default();
    save_progress(&fresh)?;
    Ok(fresh)
}

pub fn load_live_state() -> Option<LiveState> {
    let path = live_state_file_path();
    let contents = fs::read_to_string(path).ok()?;
    serde_json::from_str(&contents).ok()
}

pub fn save_live_state(state: &LiveState) -> Result<(), String> {
    let path = live_state_file_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create config dir: {e}"))?;
    }
    let json = serde_json::to_string_pretty(state)
        .map_err(|e| format!("Failed to serialize live state: {e}"))?;
    fs::write(&path, json).map_err(|e| format!("Failed to write live state: {e}"))?;
    Ok(())
}
