#[path = "../mcp.rs"]
mod mcp;
#[path = "../mcp_agents.rs"]
mod mcp_agents;
#[path = "../storage.rs"]
mod storage;

fn main() {
    mcp::run_stdio_server();
}