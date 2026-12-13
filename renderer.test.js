const test = require('node:test')
const assert = require('node:assert/strict')
const progress = require('./progress')
test('renderer recovers and distinguishes all progress states', t => {
  const nodes = new Map()
  const element = () => ({style:{}, children:[], append(node){this.children.push(node)}, replaceChildren(){this.children=[]}, setAttribute(){}})
  const query = key => {
    if (!nodes.has(key)) nodes.set(key,element())
    return nodes.get(key)
  }
  let render
  global.tracking = require('./tracking')
  t.after(()=>{delete global.tracking})
  global.document = {querySelector:query, createElement:element}
  global.window = {clew:{subscribe(fn){ render = fn }}}
  t.after(() => { delete global.document; delete global.window })
  require('./renderer')
  render({setup:true})
  assert.equal(query('#setup').hidden,false)
  assert.equal(query('#sample').hidden,true)
  query('#help').onclick()
  assert.equal(query('#setup').hidden,true)
  query('#help').onclick()
  assert.equal(query('#setup').hidden,false)
  const sample = {projectName:'Console',lastUpdated:'2026-12-12T14:30:00-08:00',
    steps:['blocked','failed_qa','blocked','in_progress'].map((state,i)=>({id:i+1,state,name:'Step '+i}))}
  render({sample:true,data:sample,stats:progress(sample.steps)})
  const original = Date.now
  try {
    for (const [elapsed, label, stale] of [
      [7200000,'Updated 2 hours ago',false],
      [86400000,'Updated 1 day ago',false],
      [86400001,'STALE · Updated 1 day ago',true],
      [-60000,'Timestamp is 1 minute ahead',false]
    ]) {
      Date.now = () => Date.parse(sample.lastUpdated) + elapsed
      render({folder:"Real",data:sample,stats:progress(sample.steps)})
      assert.match(query("#folder").textContent, /Real · 4 steps/)
      assert.equal(query("#folder").textContent.includes("TRACKING OK"),!stale && elapsed>=0)
      assert.equal(query('#age').textContent,label)
      assert.equal(query('#stale').hidden,!stale)
    }
  } finally { Date.now = original }
  render({sample:true,data:sample,stats:progress(sample.steps)})
  assert.equal(query('#now').textContent,'NOW · Step 3')
  assert.equal(query('#percent').textContent,'0%')
  assert.deepEqual(query('#alerts').children.map(node=>node.textContent),['! 2 BLOCKED','× 1 QA FAILED'])
  assert.equal(query('.meter').children.length,4)
  assert.equal(query('#sample').hidden,false)
  assert.equal(query('.meter').children[1].title,'Step 2 · Step 1 · × Failed QA')
  query('#ring').getBoundingClientRect = () => ({width:200,height:200,left:0,top:0})
  const gauge = query('.gauge')
  gauge.onpointermove({clientX:10,clientY:100,currentTarget:gauge})
  assert.equal(gauge.title,query('.meter').children[0].title)
  gauge.onpointermove({clientX:100,clientY:100,currentTarget:gauge})
  assert.equal(gauge.title,'')
  assert.equal(query('#ring').style.background.match(/var\(/g).length,4)
  assert.equal(query('time').dateTime,sample.lastUpdated)
  assert.match(query('time').textContent,/2026.*[AP]M/)
  const checklist = {projectName:'Local',checklist:'docs/TASKS.md',modified:new Date().toISOString()}
  const parsed = require('./checklist-parser').parseChecklist('## First\n- [x] A\n- [ ] B\n## Other\n- [ ] C\n- [x] D\n- [ ] E',checklist.checklist)
  render({data:checklist,stats:parsed,folder:'Local'})
  assert.equal(query('#mode').textContent,'CHECKLIST MODE · docs/TASKS.md')
  assert.equal(query('#folder').textContent,'TRACKING OK · Local · 5 items in 2 phases · file changed just now')
  assert.equal(query('.metric span').textContent,'2 OF 5 ITEMS')
  assert.equal(query('#now').textContent,'FIRST OPEN · B')
  assert.equal(query('dl').hidden,true)
  assert.equal(query('#message').hidden,true)
  assert.equal(query('#alerts').children.length,0)
  assert.deepEqual(query('#next-items').children.map(n=>n.title),['B','C','E'])
  assert.deepEqual(query('.stages').children.map(n=>n.title),['First · 1/2','Other · 1/3'])
  assert.deepEqual(query('.meter').children.map(n=>n.className),['partial','partial'])
  assert.match(query('.meter').children[0].style.background,/50%/)
  render({error:'Malformed JSON.'})
  assert.equal(query('#alerts').children.length,0)
  assert.equal(query('#now').textContent,'Malformed JSON.')
  assert.equal(query('#display').hidden,true)
  assert.match(query('#message').textContent,/Malformed/)
  for (const [state, message, percentage] of [
    ['planned',/No steps/, '0%'], ['in_progress',/Multiple/, '0%'], ['done',/complete/, '100%']
  ]) {
    const steps = [1,2].map(id => ({id,name:'Step '+id,state}))
    const data = {projectName:'<b>literal</b>',steps,lastUpdated:'2026-12-12T01:02Z'}
    render({data, stats:progress(steps)})
    assert.equal(query('dl').hidden,false)
    assert.equal(query('#mode').hidden,true)
    assert.equal(query('#sample').hidden,true)
    assert.equal(query('#display').hidden,false)
    assert.equal(query('h1').textContent,data.projectName)
    assert.match(query('#message').textContent,message)
    assert.equal(query('strong').textContent, percentage)
    if (state === 'in_progress') {
      assert.equal(query('#current').textContent,'Ambiguous')
      assert.equal(query('#next').textContent,'Ambiguous')
    }
  }
})
