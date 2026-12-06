#[path = "../mcp.rs"]
mod mcp;
#[path = "../storage.rs"]
mod storage;

fn main() {
    mcp::run_stdio_server();
}
