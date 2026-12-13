const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {config} = require('./launch-config')
const {shortcuts,labels} = require('./windows-shortcuts')

function fixture(t) {
  const base = fs.mkdtempSync(path.join(__dirname,'.reader-launch-'))
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}))
  const dirs = {}
  for (const key of Object.keys(labels)) {
    dirs[key] = path.join(base,key)
    fs.mkdirSync(dirs[key])
  }
  const shell = {
    readShortcutLink(file) {
      try { return JSON.parse(fs.readFileSync(file,'utf8')) }
      catch (error) { throw Error('Unreadable link: ' + error.message) }
    },
    writeShortcutLink(file,operation,value) {
      try {
        assert.equal(operation,fs.statSync(file).size ? 'replace' : 'create')
        fs.writeFileSync(file,JSON.stringify(value))
        return true
      } catch { return false }
    }
  }
  return {base,dirs,shell,links:shortcuts(shell,dirs)}
}

test('default off, individual toggles, repair on move, idempotence and removal',t=>{
  const {base,dirs,shell,links} = fixture(t)
  assert.equal(links.repair().changed,0)
  for (const key of Object.keys(labels)) assert.equal(links.inspect(key).status,'absent')
  const previous = shortcuts(shell,dirs,config(path.join(base,'Old checkout')))
  previous.change('desktop',true)
  previous.change('startup',true)
  assert.equal(links.inspect('startup').status,'outdated')
  assert.deepEqual(links.repair(),{changed:2,failures:[]})
  assert.equal(links.inspect('programs').status,'absent')
  assert.equal(links.repair().changed,0)
  links.change('programs',true)
  for (const key of Object.keys(labels)) {
    const {status,file} = links.inspect(key)
    assert.equal(status,'current')
    const link = shell.readShortcutLink(file)
    assert.equal(link.icon,config().icon)
    assert.equal(link.appUserModelId,config().appId)
    assert.equal(link.target,config().target)
  }
  links.change('startup',false)
  assert.equal(links.inspect('startup').status,'absent')
  assert.equal(links.remove().changed,2)
  assert.equal(links.remove().changed,0)
})

test('repair, enable, disable and remove never overwrite unowned or unreadable files',t=>{
  const {shell,links} = fixture(t)
  for (const key of Object.keys(labels)) {
    links.change(key,true)
    const {file} = links.inspect(key)
    const link = shell.readShortcutLink(file)
    if (key === 'startup') link.appUserModelId='Other.Application'
    else link.description = 'My personal shortcut'
    const content = key === 'desktop' ? 'not a link' : JSON.stringify(link)
    try { fs.writeFileSync(file,content) } catch(error) { assert.fail(error.message) }
    assert.throws(()=>links.change(key,true),/safely/)
    assert.throws(()=>links.change(key,false),/safely/)
    assert.equal(links.repair().changed,0)
    assert.equal(links.remove().changed,0)
    try { assert.equal(fs.readFileSync(file,'utf8'),content) } catch(error) { assert.fail(error.message) }
  }
})

test('failed creation leaves the switch off and unknown folders cannot be written',t=>{
  const {links,shell} = fixture(t)
  shell.writeShortcutLink=()=>false
  assert.throws(()=>links.change('startup',true),/verify/)
  assert.equal(links.inspect('startup').status,'absent')
  assert.throws(()=>shortcuts(shell,{}).change('desktop',true),/safely/)
})
