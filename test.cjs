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
