const check = require('./check.cjs')
const args = process.argv.slice(2)
const paths = args.filter(x => x !== '--request')
if (paths.length > 1 || paths[0]?.startsWith('--')) {
  console.error('Usage: node cli.cjs [--request] [file.json|-]')
  process.exit(2)
}
try {
  const raw = require('node:fs').readFileSync(!paths.length || paths[0] === '-' ? 0 : paths[0], 'utf8')
  const {issues,calls} = check(JSON.parse(raw),args.includes('--request')?'request':'pairs')
  console.log(JSON.stringify({calls:calls.length,issues},null,2))
  process.exitCode = issues.length ? 1 : 0
} catch {
  console.error('Cannot read JSON. Pass a file path or pipe JSON to stdin.')
  process.exitCode = 2
}
