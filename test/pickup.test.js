const test = require('node:test')
const assert = require('node:assert/strict')
const Switch = require('../frontend/switch')
const users = Object.fromEntries(['100','101','102','103','104','105','106','107'].map(ext =>
  [ext,{ext,site:ext==='107'?'B':'A',groups:[ext==='103'?'sales':'support']}]))
function fixture(options={enabled:true}) {
  const pbx = new Switch(users,options)
  pbx.ring('100','101')
  return pbx
}
test('T02 group pickup releases target and preserves caller',()=>{
  const s=fixture()
  assert.deepEqual(s.dial('102','*8'),{id:1,from:'100',target:'101',peer:'102'})
  assert.equal(s.answer(1,'101'),null)
  s.ring('104','101')
  assert.equal(s.hangup(1,'101'),false)
  assert.ok(s.hangup(1,'102'))
})
for (const [digits,expected] of [['*8','101'],['*8105','105']])
  test('T03/T09 select '+digits,()=>{
    const s=fixture()
    s.ring('104','105')
    assert.equal(s.dial('102',digits).target,expected)
  })
for(const actor of ['103','107','unknown'])
  test('T04/T05 reject '+actor,()=>{
    const s=fixture()
    for(const code of ['*8','*8101']) assert.equal(s.dial(actor,code),null)
    assert.ok(s.answer(1,'101'))
  })
test('T06 both arrival orders yield one winner',()=>{
  for(const order of [['102','106'],['106','102']]){
    const s=fixture()
    assert.equal(order.map(a=>s.dial(a,'*8')).filter(Boolean).length,1)
    assert.equal(s.audit[0].peer,order[0])
    assert.equal(s.withdraw(1),false)
  }
})
for (const [name,action] of [
  ['T07 cancellation',s=>s.hangup(1,'100')],
  ['T08 target answers',s=>s.answer(1,'101')],
  ['T13 timeout',s=>s.withdraw(1)]
]) test(name,()=>{
  const s=fixture()
  assert.ok(action(s))
  assert.equal(s.dial('102','*8'),null)
})
test('T10 no call',()=>assert.equal(new Switch(users,{enabled:true}).dial('102','*8'),null))
test('T11 disabled by default',()=>assert.equal(fixture({}).dial('102','*8'),null))
test('T12 reserved prefix',()=>assert.throws(()=>fixture({reserved:['*81']}),/conflict/))
test('directed off and invalid codes',()=>{
  const s=fixture({enabled:true,directed:false})
  for(const code of ['*8101','*81','*8101#','911']) assert.equal(s.dial('102',code),null)
  assert.ok(s.dial('102','*8'))
})
