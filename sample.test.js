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
  assert.deepEqual(steps.slice(0,7).map(step => step.id),[1,2,3,4,5,6,7])
  assert.equal(steps.length,13)
  assert.match(steps[12].name,/^Block 12 /)
  assert.match(steps[11].name,/^Block 11 /)
  assert.match(steps[10].name,/^Block 10 /)
  assert.match(steps[9].name,/^Block 9 /)
  assert.match(steps[8].name,/^Block 8 /)
  assert.match(steps[7].name,/^Block 7 /)
})
