const test = require('node:test')
const assert = require('node:assert/strict')
test('sample has eight stages, all five states and three completed', () => {
  let sample
  try { sample = require('./status.json') } catch (error) { assert.fail(error.message) }
  const states = sample.steps.map(step => step.state)
  assert.equal(states.length, 8)
  assert.deepEqual([...new Set(states)].sort(), ['blocked','done','failed_qa','in_progress','planned'])
  assert.equal(states.filter(state => state === 'done').length, 3)
})
test('build tracker follows the same contract', () => {
  let tracker
  try { tracker = require('./avanti.json') } catch (error) { assert.fail(error.message) }
  const steps = require('./status-validator')(tracker).steps
  const blocks = steps.map(({name}, index) => {
    const match = /^Block (\d+) \S.*$/.exec(name)
    assert.ok(match, 'Expected a numbered block at step ' + (index + 1))
    return Number(match[1])
  })
  assert.equal(steps.length,blocks.at(-1) + 1,'Include every block from zero through the last block')
  blocks.forEach((number,index)=>assert.equal(number,index,'Missing, duplicate or out-of-order block at step ' + (index + 1)))
})
