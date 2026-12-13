const test = require('node:test')
const assert = require('node:assert/strict')
const {EventEmitter} = require('node:events')
const controls = require('./controls')

test('both menus, tray restore, collapse and deliberate quit',()=>{
  const app = new EventEmitter()
  let visible = true, tray, menu, collapsed = false
  app.quit = () => app.emit('before-quit')
  class Tray extends EventEmitter {
    constructor(icon){super();tray=this;assert.equal(icon,'assets/avanti-clew.ico')}
    setContextMenu(items){this.items=items}
    setToolTip(){}
    destroy(){this.destroyed=true}
  }
  const Menu = {buildFromTemplate:items=>Object.assign(items,{popup(){menu=items}})}
  const win = Object.assign(new EventEmitter(),{
    webContents:new EventEmitter(),isVisible:()=>visible,focus(){},
    hide(){visible=false;win.emit('hide')},show(){visible=true;win.emit('show')}
  })
  const calls = []
  const selected = new Set()
  const notify = controls({Menu,Tray,app},win,{
    icon:'assets/avanti-clew.ico',
    links:{
      inspect:key=>({status:selected.has(key)?'current':'absent'}),
      change(key,enabled){if(enabled) selected.add(key);else selected.delete(key)},
      remove(){selected.clear();return {changed:1,failures:[]}}
    },
    collapse(){collapsed=true},refresh(){calls.push('refresh')},choose(){calls.push('choose')},
    demo(){calls.push('demo')},help(){calls.push('help')}
  })
  win.webContents.send=(_,message)=>calls.push(message)
  win.webContents.emit('context-menu')
  for(const item of menu.slice(0,4)) item.click()
  notify('Refreshed')
  assert.deepEqual(calls,['refresh','choose','demo','help','Refreshed'])
  menu.find(item=>item.label==='Hide').click()
  assert.deepEqual(tray.items.map(i=>i.label),['Show','Refresh now','Launch options','About Avanti Clew','Quit'])
  tray.items[0].click()
  assert.equal(visible,true)
  assert.equal(tray.items[0].label,'Hide')
  let prevented=0
  const event={preventDefault(){prevented++}}
  win.emit('close',event)
  assert.ok(collapsed)
  const options = menu.find(item=>item.label==='Launch options').submenu
  assert.deepEqual(options.map(i=>i.label),['Start with Windows','Desktop shortcut','Start menu shortcut','Remove launch shortcuts'])
  assert.equal(options[0].checked,false)
  options[0].click({checked:true})
  assert.equal(tray.items[2].submenu[0].checked,true)
  tray.items[2].submenu[1].click({checked:true})
  win.webContents.emit('context-menu')
  assert.ok(menu[4].submenu[1].checked)
  menu[4].submenu[3].click()
  assert.equal(selected.size,0)
  assert.equal(menu[5].label,'About Avanti Clew')
  tray.items[4].click()
  win.emit('close',event)
  assert.equal(prevented,1)
  win.emit('closed')
  assert.ok(tray.destroyed)
})
