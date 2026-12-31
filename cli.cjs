const check = require('./check.cjs')
try {
  const {issues,calls} = check(JSON.parse(require('node:fs').readFileSync(process.argv[2] || 0,'utf8')))
  console.log(JSON.stringify({calls:calls.length,issues},null,2))
  process.exitCode = issues.length ? 1 : 0
} catch {
  console.error('Cannot read JSON. Pass a file path or pipe JSON to stdin.')
  process.exitCode = 2
}
