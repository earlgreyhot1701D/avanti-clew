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
  try { tracker = require('./build-status.json') } catch (error) { assert.fail(error.message) }
  assert.equal(require('./status-validator')(tracker).steps.length,7)
})
