# Contribute to Turncheck

[Choose a first issue](https://github.com/fxstudiomumbai/turncheck/issues?q=is%3Aopen%20label%3A%22good%20first%20issue%22) or open a reproducible bug. Comment with your approach before a large change. Use synthetic examples. Never include a real conversation, access token, customer record or private endpoint.
## First run

1. Check the [beginner issues](https://github.com/fxstudiomumbai/turncheck/contribute) for an unclaimed task. Read the comments and share what you plan to try.
2. Fork Turncheck on GitHub. Replace YOUR-USERNAME below with your GitHub login.

```sh
git clone https://github.com/YOUR-USERNAME/turncheck.git
cd turncheck
git switch -c first-fix
node cli.cjs examples/order.json
node cli.cjs examples/good.json
```

The first command that runs the CLI should report two calls and one ordering issue. A nonzero exit is expected. The second should report two calls and no issues. No API key or package installation is needed.

### See the difference

Open Turncheck.html and try **Preview order fix** on the ordering demo. Check that both results come before the text, apply the fix and recheck.

![Before repair, one ordering issue](assets/turncheck.png)

![After repair, the ordering check passes](assets/fixed.png)

### Choose a starting point

- **Documentation** — [issue 4](https://github.com/fxstudiomumbai/turncheck/issues/4) walks through CLI exit codes. Run each example and use `echo $?` immediately afterwards in Bash.
- **Test and UI** — [issue 3](https://github.com/fxstudiomumbai/turncheck/issues/3) covers an error result. Start with a copy of examples/good.json. Set `is_error` to true on one result and keep its matching ID. A failed tool can still have a correctly paired reply.

If a task is closed or assigned, choose another from the beginner list.

## Prepare your pull request


1. Use Node.js 20+ and Python 3.10+. No packages are needed.
2. Edit check.cjs for rules, template.html for the browser, cli.cjs for command-line behavior or integrations for adapters. Add a failing example before fixing a bug.
3. Run the checks from the root.

```sh
node build.cjs
node --test test.cjs scripts/community.test.cjs
python3 -m unittest discover -s integrations
```

4. Include the generated Turncheck.html, docs/index.html and integrations/vscode/check.cjs when they change. Never edit those copies directly.
5. For UI changes, open Turncheck.html offline. Test a valid and broken example, keyboard navigation and phone width. Confirm reports omit payload values.
6. Open a pull request linking the issue. Explain the behavior, tests and remaining limits. Contributions use the repository MIT license.

For sensitive security findings, use GitHub private vulnerability reporting if available. Otherwise open a minimal issue requesting a private contact channel without including sensitive details.

Push your branch with `git push -u origin first-fix` if you used the branch above. Select **Compare & pull request** on GitHub and target `fxstudiomumbai/turncheck:main`. Include a short before-and-after example and link the issue with `Fixes #NUMBER` if fully resolved. Drafts are welcome if you need feedback. After merge, the [community tracker](COMMUNITY.md) credits eligible authors automatically.
