const test = require('node:test')
const assert = require('node:assert/strict')
const validate = require('./status-validator')
const progress = require('./progress')
let sample
try { sample = require('./status.json') } catch (error) { assert.fail(error.message) }

test('sample summaries use array order', () => {
  assert.deepEqual(progress(validate(sample).steps), {
    count:3, percent:37.5, last:'Console design', current:'Interface build',
    next:'File integration', ambiguous:false, complete:false
  })
})
test('reject bad shape, unknown fields and invalid step data', () => {
  for (const input of [null, [], {}, {...sample, percent:1}, {...sample, steps:[]},
    {...sample, projectName:' '}, {...sample, projectName:'a'.repeat(121)}]) {
    assert.throws(() => validate(input))
  }
  for (const change of [{id:2},{id:0},{id:1.5},{name:' '},{name:'a'.repeat(161)},{state:'active'},{extra:true}]) {
    const data = structuredClone(sample)
    Object.assign(data.steps[0], change)
    assert.throws(() => validate(data))
  }
})
test('calendar and timezone are checked explicitly', () => {
  for (const lastUpdated of ['1900-02-29T12:00Z','2024-04-31T12:00Z','2026-01-01T24:01Z',
    '2026-01-01T12:00','2026-01-01T12:00+24:00','2026-01-01T12:00+01:60']) {
    assert.throws(() => validate({...sample,lastUpdated}))
  }
  validate({...sample,lastUpdated:'2000-02-29T23:59:59.999Z'})
})
test('no current starts at first unfinished and last done ignores IDs', () => {
  const steps = [...sample.steps].reverse().filter(s => s.state !== 'in_progress')
  assert.equal(progress(steps).next, 'Release')
  assert.equal(progress(steps).last, 'Requirements')
})
test('actionable errors identify the field and step without changing allowed states', () => {
  const copy = structuredClone(sample)
  copy.steps[2].state = 'complete'
  assert.throws(()=>validate(copy),/Step 3 has state "complete".*planned, in_progress, done, blocked, failed_qa/)
  delete copy.steps[2].state
  assert.throws(()=>validate(copy),/Step 3 is missing state/)
  copy.steps[2] = {...sample.steps[2],evidence:'commit'}
  assert.throws(()=>validate(copy),/Step 3.*extra field "evidence"/)
  assert.throws(()=>validate({...sample,lastUpdated:'yesterday'}),/lastUpdated/)
  assert.throws(()=>validate({...sample,projectName:''}),/projectName/)
})
