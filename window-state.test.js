const test = require('node:test')
const assert = require('node:assert/strict')
const {visiblePosition} = require('./window-state')
test('restore negative coordinates only on a connected display with reachable header', () => {
  const screens = [{workArea:{x:-1200,y:0,width:1200,height:800}}]
  const valid = {x:-800,y:50}
  assert.deepEqual(visiblePosition(valid, screens), valid)
  for (const pos of [null,{x:-800,y:-1},{x:-800,y:700},{x:-100,y:50},{x:'1',y:0}]) {
    assert.equal(visiblePosition(pos,screens),null)
  }
  assert.equal(visiblePosition(valid,[]),null)
})
test('preferences round trip and unreadable content falls back with a warning', t => {
  const fs = require('node:fs')
  const path = require('node:path')
  const {save,load} = require('./window-state')
  const dir = fs.mkdtempSync(path.join(__dirname,'.reader-'))
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  const file = path.join(dir,'preferences.json')
  assert.deepEqual(load(file),{})
  const position = {x:-123,y:100}
  assert.equal(save(file,position,'first.json'),true)
  assert.equal(save(file,position,'second.json'),true)
  assert.deepEqual(load(file),{position,selected:'second.json'})
  fs.writeFileSync(file,'{')
  assert.match(load(file).warning,/preferences/)
})

const {layout,bar} = require('./window-state')
const area = {x:-1200,y:20,width:1200,height:800}
test('compact anchor at bottom right is reachable and restored after growing up', () => {
  const anchor = {x:-320,y:760}
  assert.deepEqual(visiblePosition(anchor,[{workArea:area}],bar),anchor)
  assert.deepEqual(layout(anchor,area,600),{up:true,bounds:{x:-320,y:220,width:320,height:600}})
  assert.deepEqual(layout(anchor,area,60).bounds,{...anchor,...bar})
})
test('grow down when possible and cap long content to the larger side', () => {
  const anchor = {x:-900,y:100}
  assert.deepEqual(layout(anchor,area,500),{up:false,bounds:{...anchor,width:320,height:500}})
  assert.equal(layout(anchor,area,2000).bounds.height,720)
  assert.equal(layout({...anchor,y:500},area,2000).bounds.height,540)
})
test('clamp after display changes without modifying the original position', () => {
  const anchor = {x:450,y:-50}
  assert.deepEqual(layout(anchor,area,60).bounds,{x:-320,y:20,...bar})
  assert.deepEqual(anchor,{x:450,y:-50})
})
