# Contribute to Turncheck

[Choose a first issue](https://github.com/fxstudiomumbai/turncheck/issues?q=is%3Aopen%20label%3A%22good%20first%20issue%22) or open a reproducible bug. Comment with your approach before a large change. Use synthetic examples. Never include a real conversation, access token, customer record or private endpoint.

1. Fork and clone the repository. Create a branch for one change. Use Node.js 20+ and Python 3.10+. No packages are needed.
2. Edit check.cjs for rules, template.html for the browser, cli.cjs for command-line behavior or integrations for adapters. Add a failing example before fixing a bug.
3. Run the checks from the root.

```sh
node build.cjs
node --test test.cjs
python3 -m unittest discover -s integrations
```

4. Include the generated Turncheck.html, docs/index.html and integrations/vscode/check.cjs when they change. Never edit those copies directly.
5. For UI changes, open Turncheck.html offline. Test a valid and broken example, keyboard navigation and phone width. Confirm reports omit payload values.
6. Open a pull request linking the issue. Explain the behavior, tests and remaining limits. Contributions use the repository MIT license.

For sensitive security findings, use GitHub private vulnerability reporting if available. Otherwise open a minimal issue requesting a private contact channel without including sensitive details.
