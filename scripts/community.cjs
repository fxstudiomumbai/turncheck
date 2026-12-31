const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const repo = 'fxstudiomumbai/turncheck'
function report(pulls, now = new Date()) {
  const since = new Date(now)
  since.setUTCFullYear(now.getUTCFullYear()-1)
  if (since.getUTCMonth() !== now.getUTCMonth()) since.setUTCDate(0)
  const people = new Map()
  for (const {user,merged_at,number} of pulls) {
    const time = Date.parse(merged_at)
    if (!Number.isFinite(time) || time > now || !Number.isSafeInteger(number) ||
        user?.type !== 'User' || !Number.isSafeInteger(user.id) || user.id === 341032316 ||
        !/^[a-z0-9-]+$/i.test(user.login) || /^(ghost|fxstudiomumbai)$/i.test(user.login)) continue
    if (!people.has(user.id)) people.set(user.id,{login:user.login, recent:new Set()})
    if (time >= since) people.get(user.id).recent.add(number)
  }
  const all = [...people.values()].sort((a,b)=>a.login.localeCompare(b.login,'en'))
  const link = p => '[@'+p.login+'](https://github.com/'+p.login+')'
  const active = all.filter(p=>p.recent.size)
  const rows = active.map(p=>'- '+link(p)+' — '+[...p.recent].sort((a,b)=>a-b).map(n=>'[#'+n+'](https://github.com/'+repo+'/pull/'+n+')').join(', '))
  return {credits:all.map(link).join(' · ') || 'The first merged community pull request will appear here.',
    progress:'**'+active.length+' distinct external contributors** in the past 12 months.\n\n'+(rows.join('\n') || 'No qualifying merges yet.')}
}
module.exports = report
if (require.main === module) {
  const pulls = []
  for (let page=1;;page++) {
    const items = JSON.parse(execFileSync('gh',['api','repos/'+repo+'/pulls?state=closed&per_page=100&page='+page],{maxBuffer:64*1024*1024}))
    if (!Array.isArray(items)) throw Error('Expected a list of pulls')
    pulls.push(...items)
    if (items.length < 100) break
  }
  for (const [key,value] of Object.entries(report(pulls))) {
    const file = key==='credits'?'README.md':'COMMUNITY.md'
    const input = fs.readFileSync(file,'utf8')
    const parts = input.split('<!-- '+key+' -->')
    if (parts.length!==3) throw Error('Check markers in '+file)
    parts[1]='\n'+value+'\n'
    fs.writeFileSync(file,parts.join('<!-- '+key+' -->'))
  }
}
