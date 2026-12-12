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
  global.document = {querySelector:query, createElement:element}
  global.window = {clew:{subscribe(fn){ render = fn }}}
  t.after(() => { delete global.document; delete global.window })
  require('./renderer')
  const sample = {projectName:'Console',lastUpdated:'2026-12-12T14:30:00-08:00',
    steps:['blocked','failed_qa','blocked','in_progress'].map((state,i)=>({id:i+1,state,name:'Step '+i}))}
  render({data:sample,stats:progress(sample.steps)})
  assert.equal(query('#now').textContent,'Step 3')
  assert.equal(query('#percent').textContent,'0%')
  assert.deepEqual(query('#alerts').children.map(node=>node.textContent),['!','×'])
  assert.equal(query('.meter').children.length,4)
  assert.equal(query('#ring').style.background.match(/var\(/g).length,4)
  assert.equal(query('time').dateTime,sample.lastUpdated)
  assert.match(query('time').textContent,/2026.*[AP]M/)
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
