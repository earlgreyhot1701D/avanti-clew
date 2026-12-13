const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const {spawnSync} = require('node:child_process')
const {readProject,observe} = require('./status-reader')
const {limit} = require('./checklist-parser')
const tracking = require('./tracking')

function fixture(t) {
  try {
    const root = fs.mkdtempSync(path.join(__dirname,'.reader-checklist-'))
    t.after(()=>{try { fs.rmSync(root,{recursive:true,force:true}) } catch(error){assert.fail(error.message)}})
    return root
  } catch(error) { assert.fail(error.message) }
}
function write(root,name,text) {
  try { fs.writeFileSync(path.join(root,name),text) } catch(error) { assert.fail(error.message) }
}

test('fixed precedence, no scanning or fallback past invalid JSON',async t=>{
  const root = fixture(t)
  fs.mkdirSync(path.join(root,'docs'))
  write(root,'docs/TODO.md','- [x] not supported')
  assert.ok((await readProject(root)).missing)
  for (const name of ['TODO.md','TASKS.md','docs/TASKS.md','CHECKLIST.md','docs/CHECKLIST.md']) {
    write(root,name,'- [ ] test')
    assert.equal((await readProject(root)).data.checklist,name)
  }
  write(root,'avanti.json','{}')
  assert.match((await readProject(root)).error,/projectName/)
  fs.copyFileSync('avanti.example.json',path.join(root,'avanti.json'))
  assert.equal((await readProject(root)).data.projectName,'My project')
})
test('skip oversized content, report empty checklists and use mtime for freshness',async t=>{
  const root = fixture(t)
  write(root,'TODO.md','x'.repeat(limit+1))
  assert.match((await readProject(root)).error,/over 1 MB/)
  write(root,'TODO.md','No tasks yet')
  assert.match((await readProject(root)).error,/No checklist items/)
  write(root,'TODO.md','- [x] checked')
  const date = new Date('2025-01-01T00:00:00Z')
  fs.utimesSync(path.join(root,'TODO.md'),date,date)
  const {data} = await readProject(root)
  assert.equal(data.modified,date.toISOString())
  assert.equal(tracking(data,+date+7200000).age,'File changed 2 hours ago')
  assert.equal(tracking(data,+date+86400000).stale,false)
  assert.equal(tracking(data,+date+86400001).stale,true)
})
test('watch newly created docs, edits, JSON takeover and deletion', {timeout:8000},async t=>{
  const root = fixture(t)
  const json = path.join(root,'avanti.json')
  let resolve
  function result(action) {
    return new Promise(done=>{resolve=done;action()})
  }
  const first = await result(()=>{
    const stop = observe(root, value=>resolve(value),true)
    t.after(stop)
  })
  assert.ok(first.missing)
  const created = await result(()=>{
    fs.mkdirSync(path.join(root,'docs'))
    write(root,'docs/TASKS.md','- [ ] Open')
  })
  assert.equal(created.stats.count,0)
  assert.equal((await result(()=>write(root,'docs/TASKS.md','- [x] Open'))).stats.count,1)
  assert.equal((await result(()=>fs.copyFileSync('avanti.example.json',json))).data.projectName,'My project')
  assert.equal((await result(()=>fs.unlinkSync(json))).data.checklist,'docs/TASKS.md')
})
test('CLI reports chosen file and weighted totals for the pinned structure',()=>{
  const output = spawnSync(process.execPath,['project-cli.js','check','fixtures/not-quite'],{encoding:'utf8'})
  assert.match(output.stdout,/Found docs\/CHECKLIST.md/)
  assert.match(output.stdout,/Phase 0: Set up · 12\/13/)
  assert.match(output.stdout,/22 of 49 items · 44.9% · 8 phases/)
  assert.doesNotMatch(output.stdout,/Proposed lines/)
})
