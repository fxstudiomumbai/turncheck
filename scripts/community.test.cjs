const test = require('node:test')
const assert = require('node:assert/strict')
const report = require('./community.cjs')
const now = new Date('2024-02-29T12:00:00Z')
const pr = {number:1,merged_at:'2023-02-28T12:00:00Z',user:{id:1,type:'User',login:'ada'}}
test('calendar cutoff, multiple PRs and permanent credit',()=>{
  const r=report([pr,{...pr,number:2},{...pr,number:3,user:{...pr.user,id:2,login:'old'},merged_at:'2023-02-28T11:59:59Z'}],now)
  assert.match(r.progress,/1 distinct.*\n\n.*#1.*#2/)
  assert.doesNotMatch(r.progress,/old/)
  assert.match(r.credits,/ada.*old/)
})
test('ignore owner, bots, deleted users and unmerged work',()=>{
  const list=[null,{type:'Bot'},{id:341032316},{login:'ghost'}].map(u=>({...pr,user:u && {...pr.user,...u}}))
  assert.deepEqual(report([...list,{...pr,merged_at:null}],now),report([],now))
})
