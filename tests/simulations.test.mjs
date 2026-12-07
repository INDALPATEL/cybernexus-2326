import test from 'node:test'
import assert from 'node:assert/strict'
import {freshTerminal,runTerminal} from '../src/labs/terminal.ts'
import {trace,initialDevices} from '../src/labs/networkEngine.ts'
import {labs,missions} from '../src/labs/content.ts'

test('network trace obeys fictional DNS, firewall and network isolation',()=>{
 const record=initialDevices[4].ip
 assert.equal(trace(initialDevices,record,true,false,[]).at(-1).label,'HTTP 200')
 for(const [address,allow,isolated,down] of [['192.0.2.9',true,false,[]],[record,false,false,[]],[record,true,true,[]],[record,true,false,[0]]]){
  assert.ok(trace(initialDevices,address,allow,isolated,down).at(-1).blocked)
 }
})

test('virtual filesystem keeps learner changes in its own session',()=>{
 const fresh=freshTerminal()
 const after=runTerminal(fresh,'touch notes.txt').state
 assert.equal(after.files['/home/analyst/notes.txt'].kind,'file')
 assert.equal(fresh.files['/home/analyst/notes.txt'],undefined)
 assert.match(runTerminal(after,'grep DENIED /var/log/training.log').output,/status=DENIED/)
})

test('every lab and mission has a unique key and valid decision answers',()=>{
 for(const catalog of [labs,missions]){
  assert.equal(new Set(catalog.map(e=>e.id)).size,catalog.length)
  for(const item of catalog){
   assert.equal(item.checks.length,2)
   for(const [prompt,options,correct,reason] of item.checks){
    assert.ok(prompt && options[correct] && reason)
   }
  }
 }
})
