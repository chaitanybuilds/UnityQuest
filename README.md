# UnityQuest — Interactive C# & Unity Game Dev Academy

[](https://github.com/chaitanybuilds/UnityQuest)
[Built with Rust](https://www.google.com/search?q=https%3A%2F%2Fwww.rust-lang.org%2F)
[C# 13 / .NET 10](https://www.google.com/search?q=https%3A%2F%2Fdotnet.microsoft.com%2F)
[License: MIT](https://www.google.com/search?q=LICENSE)

An interactive desktop application built with **Rust** (`tao` + `wry` WebView2) and a persistent **Roslyn C# 13 / .NET 10** Unity simulation runner, inspired by GDQuest's *Learn GDScript From Zero* and tailored for **C# & Unity Game Development from A to Z**.

---

## Key Features

- **32 Interactive Lessons across 8 Progressive Modules** — from `Debug.Log` and variables to `MonoBehaviour`, `Vector2/3`, `Rigidbody2D`, `Physics2D.Raycast`, `Interfaces`, `Coroutines`, `event Action`, `ObjectPool<T>`, `LINQ`, `ScriptableObject`, Finite State Machines, and BFS Grid Pathfinding.
- **Real C# Compiler & Unity API Simulation** — user code is compiled in-memory using Roslyn (`Microsoft.CodeAnalysis.CSharp`) with beginner-friendly error explanations, infinite-loop protection, and a frame-by-frame Unity simulation trace.
- **Live 60fps 2D Game Viewport** — watch your robot, turtle trails, projectiles, physics jump arcs, raycasts, dungeon grids, and pathfinding play out visually.
- **Inline Quizzes, Hints, Solutions & Progress Persistence** — progress, XP, and saved practice code persist automatically in `%APPDATA%\UnityQuest\progress.json`.
- **Sleek Dark Glassmorphic UI & Custom App Icon** — clean workspace with resizable panes, custom Windows `.exe` icon (`assets/app.ico`), and a clickable **Made by ChaitanyBuilds** link.

---

## 🤖 MCP AI Agent Hub (`unity_quest_mcp`)

Connect your favorite AI coding assistant directly to your live UnityQuest session via the **Model Context Protocol (MCP)**. Click **🤖 MCP** in the top bar to open the Agent Hub:

- **Auto-Discovery**: Scans your PC for installed AI agents, including **Claude Desktop**, **Claude Code (CLI)**, **Cursor**, **Windsurf**, **VS Code / GitHub Copilot**, **OpenAI Codex CLI**, **Gemini CLI**, **Antigravity**, **OpenCode**, **Cline**, **Roo Code**, and **Zed Editor**.
- **Live Connection Status**: Shows whether each agent is **Connected** (actively communicating with `unity_quest_mcp`), **Configured** (saved in its config file), **Detected** (installed on PC), or **Not Found**.
- **One-Click Auto-Configure**: Writes the MCP server entry directly into each agent's `.json` or `.toml` config file without overwriting your existing servers (plus an **Auto-Configure All Detected** button).

### Exposed MCP Tools & Prompts
- **Tools**: `get_current_learning_context`, `get_current_code`, `get_last_run_result`, `get_learning_progress`
- **Resources**: `unityquest://live-state`, `unityquest://progress`
- **Prompts**: `explain_my_code`, `debug_my_unity_error`

---

## Prerequisites

- [Rust](https://www.google.com/search?q=https%3A%2F%2Frustup.rs%2F) (`stable-x86_64-pc-windows-msvc`)
- [.NET 10 SDK](https://www.google.com/search?q=https%3A%2F%2Fdotnet.microsoft.com%2F) (for `UnityQuest.Runner`)
- Microsoft Edge WebView2 Runtime (pre-installed on Windows 10/11)

---

## Build & Run (Development)

```powershell
# 1. Build the C# Roslyn Unity simulation runner
dotnet build csharp_runner\UnityQuest.Runner.csproj -c Release

# 2. Build & run the Rust desktop application (with embedded app icon)
cargo run --release
```

---

## Package a Standalone Windows Release

```powershell
# 1. Publish self-contained C# runner (users don't need .NET 10 installed)
dotnet publish csharp_runner\UnityQuest.Runner.csproj -c Release -r win-x64 --self-contained true -o dist\UnityQuest

# 2. Build release binaries
cargo build --release

# 3. Copy both Rust executables into the distribution folder
Copy-Item target\release\unity_quest.exe, target\release\unity_quest_mcp.exe dist\UnityQuest\

# 4. Create the release zip
Compress-Archive -Path dist\UnityQuest\* -DestinationPath UnityQuest-win-x64.zip -Force
```

---

## Project Structure

```text
UnityQuest/
├── assets/
│   └── app.ico              # Windows executable & taskbar icon
├── build.rs                 # Embeds assets/app.ico via winres
├── Cargo.toml               # Rust workspace & binary targets
├── csharp_runner/           # Roslyn C# 13 / .NET 10 simulation engine
├── src/
│   ├── main.rs              # Desktop WebView2 shell & IPC handlers
│   ├── mcp.rs               # MCP stdio JSON-RPC 2.0 server
│   ├── mcp_agents.rs        # AI agent discovery, live tracking & .json/.toml writer
│   ├── runner.rs            # Persistent C# runner process manager
│   ├── storage.rs           # Progress & live_state persistence
│   └── bin/
│       └── unity_quest_mcp.rs
└── ui/                      # Frontend HTML/CSS/JS workspace & curriculum
```

---

## License

MIT — see [LICENSE](https://github.com/chaitanybuilds/UnityQuest/blob/main/LICENSE).

Made by [ChaitanyBuilds](https://github.com/chaitanybuilds/UnityQuest).
