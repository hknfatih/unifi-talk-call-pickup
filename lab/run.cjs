const {spawnSync}=require('node:child_process')
const fs=require('node:fs')
const input=fs.readFileSync(__dirname+'/smoke.sh','utf8').replaceAll('\r','')+'\n'
const result=spawnSync('docker',['run','--rm','-i','--network','none',
  '--entrypoint','sh','ghcr.io/patrickbaus/freeswitch-docker@sha256:c09ffcdf2f7ba574359ba9583f70407b91533e34684b2356fcd53614977084ab','-s'],
  {input,stdio:['pipe','inherit','inherit']})
if(result.error) console.error(result.error)
process.exitCode=result.status ?? 1

