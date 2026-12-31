# Turncheck 2.0

[Try the live app](https://fxstudiomumbai.github.io/turncheck/) · [Download the offline HTML](https://github.com/fxstudiomumbai/turncheck/raw/refs/heads/main/Turncheck.html) · [Find a task](https://github.com/fxstudiomumbai/turncheck/issues) · [Contribute](CONTRIBUTING.md)

Both tools replied. Why did the request fail? Open the demo and look at the second result. A text block sits between two results. **Preview order fix** moves both results to the start of the user message. Review the JSON, apply the change and recheck. Undo restores the original.

![The inspector shows two matched calls and one block ordering issue](assets/turncheck.png)

## Pick a check

- **Pairing only** accepts a messages array or a request object. It checks client call IDs, roles, immediate replies and result ordering. It also checks paired mcp_tool_use and mcp_tool_result blocks in the same assistant message.
- **Request basics** adds checks for model, max_tokens, first role, text and basic custom tool declarations. The [incomplete request](examples/request.json) produces two extra findings.
- **Estimate token costs** multiplies your input and output counts by your rates per million. For 10,000 input and 1,000 output tokens at hypothetical rates of $3 and $15, the estimate is $0.045. It does not tokenize prompts or fetch prices.

Inputs stay in the browser. No API key, telemetry or third-party scripts. The hosted page still makes a normal site request. Use the downloaded file for offline work. Reports include counts, zero-based paths and fixed messages. Avoid pasting credentials. Format and repair use standard JavaScript JSON parsing, which can collapse duplicate keys and round large numbers. Keep a copy of the original.

## Terminal

Use Node.js 20+ from the repository root. No package installation required.

```sh
node cli.cjs examples/good.json
node cli.cjs examples/order.json
node cli.cjs --request examples/request.json
```

Pass a filename or pipe JSON to stdin. Exit code 0 means no detected issues, 1 means findings, and 2 means invalid input or usage. In CI, check a known-good fixture with the first command. See [the test workflow](.github/workflows/test.yml).

## Python and VS Code previews

Python 3.10+ can call the same local Node checker. The adapter accepts dictionaries and objects implementing Pydantic v2 style model_dump. Pass a complete conversation including any replies.

```python
import json
from pathlib import Path
from integrations.turncheck import inspect_request

messages = json.loads(Path("examples/good.json").read_text())
print(inspect_request(messages))
```

For the unpackaged VS Code extension, run `code --extensionDevelopmentPath="$PWD/integrations/vscode" .` in a POSIX shell with the VS Code CLI available. Open examples/order.json in the development window and run **Turncheck: Check Active JSON** from the Command Palette. The Output panel shows pairing diagnostics. The command has been tested with a simulated editor.

## Limits

This independent tool checks completed exchanges. It flags pending calls and repeated IDs. An error result still counts as a reply. Streaming, raw MCP JSON-RPC, other server tools, full JSON Schema and API acceptance are outside scope. See [Anthropic’s tool documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/implement-tool-use).

[Roadmap](ROADMAP.md) · [MIT License](LICENSE) © 2026 FX Studio Mumbai

## Make your first contribution

[Pick a beginner issue](https://github.com/fxstudiomumbai/turncheck/contribute) · [Follow the first-run walkthrough](CONTRIBUTING.md) · [See community progress](COMMUNITY.md)

With Node.js 20+ installed, clone your fork and run `node cli.cjs examples/order.json` from the repository root. Expect one ordering issue. Compare with `node cli.cjs examples/good.json`. No packages or API key needed.

### Thanks to our community

We credit external pull request authors here after their first merge.

<!-- credits -->
The first merged community pull request will appear here.
<!-- credits -->
