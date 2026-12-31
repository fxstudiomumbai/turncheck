const vscode = require('vscode')
const check = require('./check.cjs')
exports.activate = context => {
  const output = vscode.window.createOutputChannel('Turncheck')
  context.subscriptions.push(output, vscode.commands.registerCommand('turncheck.inspect', () => {
    const editor = vscode.window.activeTextEditor
    if (!editor) return vscode.window.showWarningMessage('Open a JSON document first.')
    output.clear()
    try {
      const {issues,calls} = check(JSON.parse(editor.document.getText()))
      output.appendLine(calls.length+' calls, '+issues.length+' issues')
      for (const issue of issues) output.appendLine(issue.path+'  '+issue.text)
    } catch {
      output.appendLine('Invalid JSON. Check commas and quotes.')
    }
    output.show(true)
  }))
}
