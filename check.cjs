function check(data, mode = 'pairs') {
  const messages = Array.isArray(data) ? data : data?.messages
  const issues = [], calls = [], ids = new Set()
  const issue = (path, text) => issues.push({path,text})
  const valid = x => typeof x === 'string' && x.trim().length > 0
  if (!Array.isArray(messages) || !messages.length) {
    issue('messages','Supply a nonempty array of messages or a request with a messages field.')
    return {issues,calls}
  }
  if (mode === 'request') {
    if (!valid(data.model)) issue('model','Specify a model ID.')
    if (!Number.isSafeInteger(data.max_tokens) || data.max_tokens < 1)
      issue('max_tokens','Use a positive integer output limit.')
    if (messages[0]?.role !== 'user') issue('messages[0]','Start with a user message.')
    const names = new Set()
    if (data.tools !== undefined && !Array.isArray(data.tools)) issue('tools','Provide a tool array.')
    if (Array.isArray(data.tools)) data.tools.forEach((tool,i) => {
      const path = 'tools['+i+']'
      if (!valid(tool?.name) || names.has(tool.name)) issue(path,'Choose a distinct tool name.')
      names.add(tool?.name)
      if ((!tool?.type || tool.type === 'custom') && tool?.input_schema?.type !== 'object')
        issue(path,'Set input_schema.type to object for a custom tool.')
    })
  }
  let pending = new Map()
  function flush() {
    for (const c of pending.values()) issue(c.path,'Return a matching tool_result in the immediately following user message.')
  }
  messages.forEach((m,i) => {
    const base = 'messages['+i+']', next = new Map(), mcp = new Map()
    if (!['user','assistant'].includes(m?.role)) issue(base,'Use the user or assistant role.')
    const content = typeof m?.content === 'string' ? [{type:'text',text:m.content}] : m?.content
    if (!Array.isArray(content) || !content.length) issue(base,'Provide message content.')
    let other = false
    if (Array.isArray(content)) content.forEach((b,j) => {
      const path = base+'.content['+j+']'
      if (!valid(b?.type)) issue(path,'Expected a content block with a type.')
      const use = b?.type === 'tool_use' || b?.type === 'mcp_tool_use'
      const result = b?.type === 'tool_result' || b?.type === 'mcp_tool_result'
      const server = use || result ? b.type.startsWith('mcp_') : false
      if (mode === 'request' && b?.type === 'text' && !valid(b.text))
        issue(path,'Supply nonempty text.')
      if (b?.type !== 'tool_result') other = true
      if (use) {
        if (server && !valid(b.server_name)) issue(path,'Specify server_name on the MCP call.')
        if (m.role !== 'assistant') issue(path,'Move tool_use to an assistant message.')
        if (!valid(b.name) || !b.input || typeof b.input !== 'object' || Array.isArray(b.input))
          issue(path,'Supply a tool name and an input object.')
        if (!valid(b.id) || ids.has(b.id)) return issue(path,'Give each call a unique, nonempty string ID.')
        ids.add(b.id)
        const call = {name:valid(b.name)?b.name:'?',id:b.id,path,kind:server?'MCP':'Client',matched:false}
        calls.push(call)
        if (server) mcp.set(b.id,call)
        else next.set(b.id,call)
      }
      if (result) {
        if ('is_error' in b && typeof b.is_error !== 'boolean') issue(path,'Use true or false for is_error.')
        if (server) {
          const call = mcp.get(b.tool_use_id)
          if (m.role !== 'assistant' || !call) return issue(path,'Expected a preceding MCP call in this assistant message.')
          call.matched = true
          mcp.delete(b.tool_use_id)
          return
        }
        if (m.role !== 'user') return issue(path,'Move tool_result to a user message.')
        if (other) issue(path,'Move all tool results ahead of text and other blocks.')
        const c = pending.get(b.tool_use_id)
        if (!c) return issue(path,'No unmatched call has this ID in the preceding message. Check for a typo or repeated result.')
        c.matched = true
        pending.delete(b.tool_use_id)
      }
    })
    for (const c of mcp.values()) issue(c.path,'Missing MCP result in this assistant message.')
    flush()
    pending = next
  })
  flush()
  return {issues,calls}
}
// Stable partition. Never fabricate missing results or change IDs.
check.reorder = function(data) {
  const messages = Array.isArray(data) ? data : data?.messages
  if (!Array.isArray(messages)) return data
  const rows = messages.map(m => {
    if (m?.role !== 'user' || !Array.isArray(m.content)) return m
    const first = m.content.filter(b => b?.type === 'tool_result')
    return {...m, content:first.concat(m.content.filter(b => b?.type !== 'tool_result'))}
  })
  return Array.isArray(data) ? rows : {...data,messages:rows}
}
if (typeof module !== 'undefined') module.exports = check
