# Turncheck

[Download Turncheck.html](https://github.com/fxstudiomumbai/turncheck/raw/refs/heads/main/Turncheck.html) · Runs offline without an API key.

Check client tool call and result pairing in Claude Messages API request JSON. Open Turncheck.html in a browser. Start with Missing result, then choose Valid parallel calls to compare. Paste a request or open a local JSON file under 2 MB. The report uses zero-based array positions and excludes conversation values.

## Command line

With Node.js 20+ run `node cli.cjs request.json` or pipe a JSON request to `node cli.cjs`. Exit codes are 0 for no detected issues, 1 for findings and 2 for unreadable or malformed JSON. Run `node --test test.cjs` for tests and `node build.cjs` to rebuild the standalone page. No dependencies.

## Scope

Accepts a messages array or a request containing one. Checks client tool_use and tool_result roles, IDs, ordering and immediately following results. Expects a completed round trip. A pending call is flagged even if a tool is still running. A tool error result counts as a reply. Server tools, streaming events, tool schema validation and API acceptance are outside scope. Never paste credentials. The UI displays tool names and IDs locally.

[Anthropic tool use documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/implement-tool-use)

Independent project by FX Studio Mumbai.

## License

[MIT License](LICENSE) © 2026 FX Studio Mumbai.
