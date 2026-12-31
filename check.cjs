function check(data) {
  const messages = Array.isArray(data) ? data : data?.messages
  const issues = [], calls = [], ids = new Set()
  const issue = (path, text) => issues.push({path,text})
  const valid = x => typeof x === 'string' && x.trim().length > 0
  if (!Array.isArray(messages) || !messages.length) {
    issue('messages','Supply a nonempty array of messages or a request with a messages field.')
    return {issues,calls}
  }
  let pending = new Map()
  function flush() {
    for (const c of pending.values()) issue(c.path,'Return a matching tool_result in the immediately following user message.')
  }
  messages.forEach((m,i) => {
    const base = 'messages['+i+']', next = new Map()
    if (!['user','assistant'].includes(m?.role)) issue(base,'Use the user or assistant role.')
    const content = typeof m?.content === 'string' ? [{type:'text'}] : m?.content
    if (!Array.isArray(content) || !content.length) issue(base,'Provide message content.')
    let other = false
    if (Array.isArray(content)) content.forEach((b,j) => {
      const path = base+'.content['+j+']'
      if (!valid(b?.type)) issue(path,'Expected a content block with a type.')
      if (b?.type !== 'tool_result') other = true
      if (b?.type === 'tool_use') {
        if (m.role !== 'assistant') issue(path,'Move tool_use to an assistant message.')
        if (!valid(b.name) || !b.input || typeof b.input !== 'object' || Array.isArray(b.input))
          issue(path,'Supply a tool name and an input object.')
        if (!valid(b.id) || ids.has(b.id)) return issue(path,'Give each call a unique, nonempty string ID.')
        ids.add(b.id)
        const call = {name:valid(b.name)?b.name:'?',id:b.id,path,matched:false}
        calls.push(call)
        next.set(b.id,call)
      }
      if (b?.type === 'tool_result') {
        if (m.role !== 'user') return issue(path,'Move tool_result to a user message.')
        if (other) issue(path,'Move all tool results ahead of text and other blocks.')
        const c = pending.get(b.tool_use_id)
        if (!c) return issue(path,'No unmatched call has this ID in the preceding message. Check for a typo or repeated result.')
        c.matched = true
        pending.delete(b.tool_use_id)
      }
    })
    flush()
    pending = next
  })
  flush()
  return {issues,calls}
}
if (typeof module !== 'undefined') module.exports = check
