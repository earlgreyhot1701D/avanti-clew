const test = require('node:test')
const assert = require('node:assert/strict')
const {EventEmitter} = require('node:events')
const controls = require('./controls')

test('both menus, tray restore, collapse and deliberate quit',()=>{
  const app = new EventEmitter()
  let visible = true, tray, menu, collapsed = false
  app.quit = () => app.emit('before-quit')
  class Tray extends EventEmitter {
    constructor(){super();tray=this}
    setContextMenu(items){this.items=items}
    setToolTip(){}
    setImage(){}
    destroy(){this.destroyed=true}
  }
  const Menu = {buildFromTemplate:items=>Object.assign(items,{popup(){menu=items}})}
  const win = Object.assign(new EventEmitter(),{
    webContents:new EventEmitter(),isVisible:()=>visible,focus(){},
    hide(){visible=false;win.emit('hide')},show(){visible=true;win.emit('show')}
  })
  const calls = []
  const notify = controls({Menu,Tray,app,nativeImage:{createFromBitmap:b=>b}},win,{
    collapse(){collapsed=true},refresh(){calls.push('refresh')},choose(){calls.push('choose')},
    demo(){calls.push('demo')},help(){calls.push('help')}
  })
  win.webContents.send=(_,message)=>calls.push(message)
  win.webContents.emit('context-menu')
  for(const item of menu.slice(0,4)) item.click()
  notify('Refreshed')
  assert.deepEqual(calls,['refresh','choose','demo','help','Refreshed'])
  menu.find(item=>item.label==='Hide').click()
  assert.deepEqual(tray.items.map(i=>i.label),['Show','Refresh now','Quit'])
  tray.items[0].click()
  assert.equal(visible,true)
  assert.equal(tray.items[0].label,'Hide')
  let prevented=0
  const event={preventDefault(){prevented++}}
  win.emit('close',event)
  assert.ok(collapsed)
  tray.items[2].click()
  win.emit('close',event)
  assert.equal(prevented,1)
  win.emit('closed')
  assert.ok(tray.destroyed)
})
