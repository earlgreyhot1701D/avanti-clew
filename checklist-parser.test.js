const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {parseChecklist,limit} = require('./checklist-parser')

test('not-quite d894104: item weighting, phase order and bullet-only proposals',()=>{
  let raw
  try { raw = fs.readFileSync('fixtures/not-quite/docs/CHECKLIST.md','utf8') }
  catch (error) { assert.fail(error.message) }
  assert.match(raw,/## Proposed lines/)
  const result = parseChecklist(raw,'CHECKLIST.md')
  assert.deepEqual([result.count,result.total,result.percent,result.phases.length],[22,49,44.9,8])
  assert.deepEqual(result.phases.map(p=>[p.checked,p.total]),[[12,13],[7,8],[1,3],[0,8],[1,6],[1,4],[0,5],[0,2]])
  assert.equal(result.phases.at(-1).name,'After')
  assert.deepEqual(result.next,['Item 9','Item 21','Item 22'])
})
test('BOM, CRLF, uppercase, nested boxes, whitespace, literal markup and long lines',()=>{
  const long = '<script>' + 'x'.repeat(10000)
  const result = parseChecklist('\uFEFF## Build\r\n- [X] yes\r\n  - [ ] '+long+'\r\n\t- [x] yes\r\n- [ ]\r\n','TODO.md')
  assert.deepEqual(result.phases,[{name:'Build',checked:2,total:4}])
  assert.deepEqual(result.next,[long,'Untitled item'])
})
test('ignore empty sections, plain text and fenced examples including longer fences',()=>{
  const ticks = String.fromCharCode(96).repeat(3)
  const raw = ['## Empty','- plain','text - [ ] skip','- [-] skip','- [x]word','## A',ticks+' '+ 'js',
    '## hidden','- [X] hidden','  '+ticks,'- [x] visible','## B','~~~~','~~~','- [ ] hidden',
    '~~~~~','- [ ] visible',ticks,'- [x] unterminated'].join('\n')
  const result = parseChecklist(raw,'CHECKLIST.md')
  assert.deepEqual(result.phases,[{name:'A',checked:1,total:1},{name:'B',checked:0,total:1}])
  assert.deepEqual(result.next,['visible'])
})
test('filename fallback, preamble, empty headings, duplicate headings and complete list',()=>{
  const result = parseChecklist('- [x] Done','docs/TASKS.md')
  assert.equal(result.phases[0].name,'TASKS.md')
  assert.equal(result.complete,true)
  assert.equal(result.percent,100)
  assert.deepEqual(result.next,[])
  const pre = parseChecklist('- [ ] a\n## Same\n- [ ] b\n## Same\n- [ ] c\n## \n- [ ] d','TODO.md')
  assert.deepEqual(pre.phases.map(p=>p.name),['TODO.md','Same','Same','TODO.md'])
  assert.equal(pre.percent,0)
  assert.equal(pre.complete,false)
  assert.deepEqual(pre.next,['a','b','c'])
})
test('no boxes and over-limit files have explicit errors, measured in UTF-8 bytes',()=>{
  assert.throws(()=>parseChecklist('## Empty\n- bullet','TODO.md'),/No checklist items/)
  const raw = '- [x] ' + 'a'.repeat(limit-6)
  assert.equal(parseChecklist(raw,'TODO.md').count,1)
  assert.throws(()=>parseChecklist(raw+'é','TODO.md'),/over 1 MB/)
})
