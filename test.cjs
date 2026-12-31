const check=require('./check.cjs'), test=require('node:test'), assert=require('node:assert/strict')
const a={role:'assistant',content:[{type:'tool_use',name:'lookup',id:'x',input:{private:'hidden'}}]}
const r={type:'tool_result',tool_use_id:'x',content:'secret'}
const user=(...content)=>({role:'user',content})
for(const [name,data,n] of [
  ['matched',{messages:[a,user(r)]},0],['missing',[a],1],['orphan',[user(r)],1],
  ['duplicate',[a,user(r,r)],1],['late',[a,user({type:'text',text:'hello'}),user(r)],2],
  ['order',[a,user({type:'text'},r)],1],['invalid',null,1],['text only',[{role:'user',content:'Hi'}],0],
  ['wrong result role',[a,{role:'assistant',content:[r]}],2],['duplicate id',[a,user(r),a],1],
  ['parallel',[{...a,content:[...a.content,{...a.content[0],id:'y'}]},user({...r,tool_use_id:'y'},r)],0]
]) test(name,()=>assert.equal(check(data).issues.length,n))
test('diagnostics omit input and result values',()=>assert.doesNotMatch(JSON.stringify(check([a,user(r,r)]).issues),/secret|hidden/))

const fs = require('node:fs')
const fixture = name => JSON.parse(fs.readFileSync('examples/'+name+'.json','utf8'))
test('order repair keeps the input unchanged and all blocks intact',()=>{
  const data=fixture('order'), before=JSON.stringify(data)
  const fixed=check.reorder(data)
  assert.equal(JSON.stringify(data),before)
  assert.deepEqual(fixed[2].content,[data[2].content[0],data[2].content[2],data[2].content[1]])
  assert.deepEqual(check.reorder(fixed),fixed)
  assert.equal(check(fixed).issues.length,0)
})
test('repair never fabricates missing results',()=>assert.equal(check(check.reorder(fixture('missing'))).issues.length,1))
test('request mode locates two missing or invalid fields',()=>{
  assert.deepEqual(check(fixture('request'),'request').issues.map(x=>x.path),['model','max_tokens'])
})
test('request mode accepts basic fields',()=>{
  assert.deepEqual(check({model:'example',max_tokens:20,messages:fixture('good')},'request').issues,[])
})
test('custom tool schema and duplicate names',()=>{
  const tool={name:'lookup',input_schema:{type:'object'}}
  assert.equal(check({model:'example',max_tokens:1,messages:fixture('good'),tools:[tool,{name:'lookup'}]},'request').issues.length,2)
})
test('MCP pairing in assistant turn',()=>{
  const report=check(fixture('mcp'))
  assert.equal(report.calls[0].matched,true)
  assert.equal(report.issues.length,0)
})
test('mismatched MCP id',()=>{
  const data=fixture('mcp')
  data[1].content[1].tool_use_id='unmatched'
  assert.equal(check(data).issues.length,2)
})
test('MCP requires server name',()=>{
  const data=fixture('mcp')
  delete data[1].content[0].server_name
  assert.equal(check(data).issues.length,1)
})
test('error result still counts as a reply',()=>{
  assert.equal(check([a,user({...r,is_error:true})]).issues.length,0)
  assert.equal(check([a,user({...r,is_error:'true'})]).issues.length,1)
})
test('CLI exit statuses and privacy',()=>{
  const run=(input,...args)=>require('node:child_process').spawnSync(process.execPath,['cli.cjs',...args],{input,encoding:'utf8'})
  assert.equal(run(JSON.stringify(fixture('good'))).status,0)
  assert.equal(run(JSON.stringify(fixture('request')),'--request').status,1)
  const bad=run('{"secret":')
  assert.equal(bad.status,2)
  assert.doesNotMatch(bad.stderr,/secret/)
})
test('editor command produces diagnostics without raw content',()=>{
  const lines=[]
  let cmd
  const vscode={window:{activeTextEditor:{document:{getText:()=>JSON.stringify(fixture('order'))}},
    createOutputChannel:()=>({clear(){},appendLine:x=>lines.push(x),show(){}})},
    commands:{registerCommand:(_,fn)=>{cmd=fn}}}
  const exports={}
  require('node:vm').runInNewContext(fs.readFileSync('integrations/vscode/extension.cjs','utf8'),
    {exports,require:x=>x==='vscode'?vscode:require('./integrations/vscode/check.cjs')})
  exports.activate({subscriptions:[]})
  cmd()
  assert.match(lines[1],/Move all tool results/)
  assert.doesNotMatch(lines.join(''),/Mumbai/)
})
