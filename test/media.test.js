const {test} = require('node:test')
const assert = require('node:assert/strict')
const {createSocket} = require('node:dgram')
const {once} = require('node:events')
const Switch = require('../frontend/switch')

// Synthetic RTP/AVP payload 0 (PCMU), one 20 ms frame per direction.
// The switch decision supplies the two endpoint IDs. No SIP or hardware.
test('loopback RTP reaches both selected phones and leaves the desk idle', {timeout:5000}, async t=>{
  const phones = {}
  const users = {}
  for(const id of ['100','101','102']) {
    users[id]={ext:id,site:'lab',groups:['desk']}
    const socket=phones[id]=createSocket('udp4')
    t.after(()=>socket.close())
    socket.bind(0,'127.0.0.1')
    await once(socket,'listening')
  }
  const pbx=new Switch(users,{enabled:true})
  const id=pbx.ring('100','101')
  const {from,peer}=pbx.dial('102','*8101')
  let leaked=0
  phones['101'].on('message',()=>leaked++)
  async function send(a,b) {
    const frame=Buffer.alloc(172)
    frame[0]=0x80
    frame.writeUInt16BE(1,2)
    frame.writeUInt32BE(160,4)
    frame.writeUInt32BE(Number(a),8)
    for(let i=12;i<172;i++) frame[i]=((i+Number(a))%16<8)?0x9f:0x1f
    const received=once(phones[b],'message',{signal:AbortSignal.timeout(2000)})
    phones[a].send(frame,phones[b].address().port,'127.0.0.1')
    const [data,source]=await received
    assert.equal(source.port,phones[a].address().port)
    assert.deepEqual(data,frame)
  }
  assert.equal(peer,'102')
  await send(from,peer)
  await send(peer,from)
  assert.equal(leaked,0)
  assert.ok(pbx.hangup(id,from))
})
