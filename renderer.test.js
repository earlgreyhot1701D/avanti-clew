const test = require('node:test')
const assert = require('node:assert/strict')
const progress = require('./progress')
test('renderer recovers and distinguishes all progress states', t => {
  const nodes = new Map()
  const element = () => ({style:{}, append(){}, replaceChildren(){}, setAttribute(){}})
  const query = key => {
    if (!nodes.has(key)) nodes.set(key,element())
    return nodes.get(key)
  }
  let render
  global.document = {querySelector:query, createElement:element}
  global.window = {clew:{subscribe(fn){ render = fn }}}
  t.after(() => { delete global.document; delete global.window })
  require('./renderer')
  render({error:'Malformed JSON.'})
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
