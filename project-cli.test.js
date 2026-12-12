const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {spawnSync} = require('node:child_process')

function run(action,root,code=0) {
  const result = spawnSync(process.execPath,[path.join(__dirname,'project-cli.js'),action,root],{encoding:'utf8'})
  assert.equal(result.status,code,result.stdout + result.stderr)
  return result.stdout + result.stderr
}
function fixture(t) {
  try {
    const root = fs.mkdtempSync(path.join(__dirname,'.reader-project with spaces-'))
    t.after(()=>{try { fs.rmSync(root,{recursive:true}) } catch (e) { assert.fail(e.message) }})
    return root
  } catch (error) { assert.fail(error.message) }
}

test('init uses folder name, current UTC and exclusive creation even for invalid existing data',t=>{
  const root = fixture(t)
  const file = path.join(root,'avanti.json')
  const start = Date.now()
  assert.match(run('init',root),/Created .*avanti.json.*\n.*AGENT-INSTRUCTIONS.md/)
  try {
    const original = fs.readFileSync(file,'utf8')
    const data = JSON.parse(original)
    assert.equal(data.projectName,path.basename(root))
    assert.ok(Date.parse(data.lastUpdated)>=start && Date.parse(data.lastUpdated)<=Date.now())
    assert.deepEqual(data.steps.map(s=>s.state),['planned','planned','planned'])
    assert.match(run('init',root,1),/already exists/)
    assert.equal(fs.readFileSync(file,'utf8'),original)
    const output = run('check',root)
    assert.match(output,/3 steps · planned 3, in_progress 0, done 0, blocked 0, failed_qa 0/)
    assert.match(output,/WARNING.*placeholders/)
    assert.equal(fs.readFileSync(file,'utf8'),original)
    fs.writeFileSync(file,'{')
    assert.match(run('init',root,1),/already exists/)
    assert.equal(fs.readFileSync(file,'utf8'),'{')
    assert.match(run('check',root,1),/Malformed JSON/)
  } catch (error) { throw error }
})

test('check rejects missing, invalid, ambiguous, stale and future status',t=>{
  const root = fixture(t)
  assert.match(run('check',root,1),/FAIL.*No avanti.json/)
  const data = {projectName:'Test',lastUpdated:new Date().toISOString(),
    steps:[{id:1,name:'Start',state:'in_progress'},{id:2,name:'Finish',state:'complete'}]}
  function check(code=1) {
    try { fs.writeFileSync(path.join(root,'avanti.json'),JSON.stringify(data)) }
    catch(error) { assert.fail(error.message) }
    return run('check',root,code)
  }
  assert.match(check(),/Step 2 has state "complete"/)
  data.steps[1].state='in_progress'
  assert.match(check(),/FAIL.*More than one/)
  data.steps[1].state='blocked'
  assert.match(check(0),/PASS.*Updated just now/)
  data.lastUpdated='2000-01-01T00:00:00Z'
  assert.match(check(),/FAIL.*STALE/)
  data.lastUpdated='2099-01-01T00:00:00Z'
  assert.match(check(),/FAIL.*future/)
})
