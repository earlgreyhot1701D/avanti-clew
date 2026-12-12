const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const selection = require('./selection')

test('development default, explicit sample tag and remembered choice', {timeout:5000}, async t => {
  const settings = {}
  let receive, saved
  const win = {
    on: (_,cleanup) => t.after(cleanup),
    isDestroyed: () => false,
    webContents: {send(_,result) { if (result.data) receive(result) }}
  }
  const sample = path.join(__dirname,'status.json')
  const chooser = selection({
    win, settings, prefs:path.join(__dirname,'.cache','prefs.json'),
    dialog:{showOpenDialog:async()=>({filePaths:[sample]})},
    remember:()=>{saved=settings.selected}
  })
  function result(action) {
    return new Promise(resolve => { receive = resolve; action() })
  }
  const initial = await result(chooser.ready)
  assert.equal(initial.data.projectName,'Avanti Clew')
  assert.equal(initial.sample,false)
  assert.equal((await result(chooser.choose)).sample,true)
  assert.equal(saved,sample)
  assert.equal((await result(chooser.ready)).sample,true)
})
