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
