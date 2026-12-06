# UnityQuest — Interactive C# & Unity Game Dev Academy

An interactive desktop application built with **Rust** (`tao` + `wry` WebView2) and a persistent **Roslyn C# 13 / .NET 10** Unity simulation runner, inspired by GDQuest's *Learn GDScript From Zero* and tailored for **C# & Unity Game Development from A to Z**.

## Features

- **32 Interactive Lessons across 8 Progressive Modules** — from `Debug.Log` and variables to `MonoBehaviour`, `Vector2/3`, `Rigidbody2D`, `Physics2D.Raycast`, `Interfaces`, `Coroutines`, `event Action`, `ObjectPool<T>`, `LINQ`, `ScriptableObject`, Finite State Machines, and BFS Grid Pathfinding.
- **Real C# Compiler & Unity API Simulation** — user code is compiled in-memory using Roslyn (`Microsoft.CodeAnalysis.CSharp`) with friendly beginner error explanations, loop-infinite-guard protection, and a frame-by-frame Unity simulation trace.
- **Live 60fps 2D Game Viewport** — watch your robot, turtle trails, projectiles, physics jump arcs, raycasts, dungeon grids, and pathfinding play out visually.
- **Inline Quizzes, Hints, Solutions & Progress Persistence** — progress, XP, and saved practice code persist automatically in `%APPDATA%\UnityQuest\progress.json`.
- **AI Agent Tutor via MCP (`unity_quest_mcp`)** — connect Claude Desktop, Claude Code, Antigravity, OpenCode, or Codex so your AI agent can inspect the current lesson, your live C# code, and your latest compiler/test results in real time. Click **🤖 MCP** inside the app for copy-paste configs.

## Prerequisites

- [Rust](https://rustup.rs/) (`stable-x86_64-pc-windows-msvc`)
- [.NET 10 SDK](https://dotnet.microsoft.com/) (for `UnityQuest.Runner`)
- Windows Edge WebView2 Runtime (pre-installed on Windows 10/11)

## Build & Run

```powershell
# 1. Build the C# Roslyn Unity simulation runner
cd csharp_runner
dotnet build -c Release
cd ..

# 2. Build & run the Rust desktop application
cargo run --release
```

## License

MIT — see [LICENSE](LICENSE).
