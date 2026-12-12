const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const selection = require('./selection')

test('setup, temporary demo, root-only watch, recovery and remembered folder', {timeout:6000}, async t => {
  const root = fs.mkdtempSync(path.join(__dirname,'.reader-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  fs.mkdirSync(path.join(root,'child'))
  fs.copyFileSync('avanti.example.json',path.join(root,'child','avanti.json'))
  const settings = {}
  let receive, saved, expanded, options
  const win = {
    on: (_,cleanup) => t.after(cleanup),
    isDestroyed: () => false,
    webContents: {send(_,result) { if (result.error !== 'Reading status…') receive(result) }}
  }
  const notices = []
  const chooser = selection({
    win, settings, notify:message=>notices.push(message), setup:()=>{expanded=true},
    dialog:{showOpenDialog:async(_,args)=>{options=args;return {filePaths:[root]}}},
    remember:()=>{saved=settings.folder}
  })
  function result(action) {
    return new Promise(resolve => { receive = resolve; action() })
  }
  assert.equal((await result(chooser.ready)).setup,true)
  chooser.refresh()
  assert.equal(notices.pop(),'Choose a project first')
  assert.equal(expanded,true)
  assert.equal((await result(chooser.demo)).sample,true)
  assert.equal(saved,undefined)
  const missing = await result(chooser.choose)
  assert.ok(options.properties.includes('openDirectory'))
  assert.equal(missing.error,'No avanti.json found in ' + path.basename(root) + '.')
  assert.equal(saved,root)
  assert.deepEqual(fs.readdirSync(root),['child'])
  const loaded = await result(()=>fs.copyFileSync('avanti.example.json',path.join(root,'avanti.json')))
  assert.equal(loaded.data.projectName,'My project')
  assert.equal(loaded.sample,false)
  assert.equal((await result(chooser.refresh)).data.projectName,'My project')
  assert.equal(notices.pop(),'Refreshed')
  await result(chooser.demo)
  assert.equal((await result(chooser.ready)).folder,path.basename(root))
})
