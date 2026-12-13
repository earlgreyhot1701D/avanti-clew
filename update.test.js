const test = require('node:test')
const assert = require('node:assert/strict')
const {verifyCheckout,update,dependencies} = require('./update')
const about = require('./about')
const root = __dirname
function fixture(options={}) {
  const events = []
  function run(command,arg) {
    switch (command) {
      case 'rev-parse': return arg === '--show-toplevel' ? root : arg==='HEAD' ? 'old' : 'new'
      case 'remote': return options.origin || 'https://github.com/earlgreyhot1701D/avanti-clew.git'
      case 'branch': return options.branch || 'main'
      case 'status': return options.dirty || ''
      case 'fetch': return ''
      case 'merge-base': return options.diverged ? 'other' : arg
      case 'merge': assert.equal(arg,'--ff-only'); events.push('merge'); return ''
      case 'show': return arg.endsWith(':package.json') ? JSON.stringify({name:'avanti-clew',version:'1.1.0'}) :
        JSON.stringify({packages:{'':{version:arg}}})
      default: throw Error(command)
    }
  }
  return {events,run,root,exists:file=>file.endsWith('electron.exe'),closed(){},lookup:()=>options.tag || 'v1.1.0',install(cmd){
    events.push(cmd)
    if (cmd==='test' && options.fail) throw Error('Tests failed')
  },start(){events.push('start')}}
}
test('updater stops on local changes, incompatible history and untrusted inputs',async()=>{
  for (const options of [{dirty:'?? local'}, {branch:'dev'}, {origin:'other'}]) {
    assert.throws(()=>verifyCheckout(fixture(options).run,root))
  }
  for (const options of [{diverged:true},{tag:'v1.1.0-preview'},{tag:'v1.2.0'}]) {
    const f=fixture(options)
    await assert.rejects(update(f))
    assert.deepEqual(f.events,[])
  }
})
test('updater runs tests before starting and skips a version-only reinstall',async()=>{
  const lock=(version,dep)=>JSON.stringify({version,packages:{'':{version,dependencies:{dep}}}})
  assert.deepEqual(dependencies(lock('1','a')),dependencies(lock('2','a')))
  assert.notDeepEqual(dependencies(lock('1','a')),dependencies(lock('1','b')))
  const ok=fixture()
  await update(ok)
  assert.deepEqual(ok.events,['merge','test','start'])
  const failed=fixture({fail:true})
  await assert.rejects(update(failed),/Tests failed/)
  assert.deepEqual(failed.events,['merge','test'])
})
test('About shows the installed version, local release notes and update steps',async()=>{
  for (const response of [0,1,2]) {
    const boxes=[]
    await about({showMessageBox:async(_,box)=>{boxes.push(box);return {response}}})
    assert.equal(boxes[0].message,'Avanti Clew '+require('./package.json').version)
    if(response===0) assert.ok(boxes[1].detail.startsWith(require('./package.json').version))
    if(response===1) assert.match(boxes[1].detail,/Update Avanti Clew.cmd/)
    if(response===2) assert.equal(boxes.length,1)
  }
})
