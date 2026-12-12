const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {read, observe} = require('./status-reader')
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(__dirname,'.reader-'))
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  return path.join(dir,'test.json')
}
test('retry a partial file without changing the completed bytes', async t => {
  const file = fixture(t)
  fs.writeFileSync(file,'{')
  const pending = read(file)
  setTimeout(() => fs.copyFileSync('status.json',file), 40)
  assert.equal((await pending).stats.percent,37.5)
  try { assert.deepEqual(fs.readFileSync(file),fs.readFileSync('status.json')) }
  catch (error) { assert.fail(error.message) }
})
test('observe atomic replacement in the same folder', {timeout:5000}, async t => {
  const file = fixture(t)
  fs.copyFileSync('status.json',file)
  await new Promise((resolve,reject) => {
    let first = true
    const stop = observe(file, result => {
      if (result.error) return reject(Error(result.error))
      if (!first) return result.data.projectName === 'Avanti Clew' ? resolve() : reject(Error('stale data'))
      first = false
      fs.copyFileSync('build-status.json',file+'.tmp')
      fs.renameSync(file+'.tmp', file)
    })
    t.after(stop)
  })
})
test('missing, malformed and invalid files have different messages', async t => {
  const files = [fixture(t),fixture(t),fixture(t)]
  fs.writeFileSync(files[1],'{')
  fs.writeFileSync(files[2],'{}')
  const results = await Promise.all(files.map(read))
  assert.match(results[0].error,/missing/)
  assert.match(results[1].error,/Malformed/)
  assert.match(results[2].error,/Invalid status/)
})
test('missing file recovers without reopening the window', {timeout:5000}, async t => {
  const file = fixture(t)
  await new Promise(resolve => {
    const stop = observe(file, result => {
      if (result.error) fs.copyFileSync('status.json',file)
      else resolve()
    })
    t.after(stop)
  })
})
