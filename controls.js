'use strict'
const {labels} = require('./windows-shortcuts')

module.exports = function controls({app,Menu,Tray,dialog},win,actions) {
  const tray = new Tray(actions.icon)
  const links = actions.links
  tray.setToolTip('Avanti Clew')
  let quitting = false, timer
  const quit = () => app.quit()
  const hide = () => win.hide()
  function show() {
    win.show()
    win.focus()
  }
  const about = {label:'About Avanti Clew',click:()=>{
    show()
    require('./about')(dialog,win,actions.icon).catch(error=>dialog.showErrorBox('Avanti Clew',error.message))
  }}
  const refresh = {label:'Refresh now', click:actions.refresh}
  function run(operation) {
    try { operation() }
    catch (error) { dialog.showErrorBox('Avanti Clew',error.message) }
    finally { rebuild() }
  }
  function options() {
    const submenu = Object.entries(labels).map(([key,label]) => {
      const {status} = links.inspect(key)
      return {
        label,type:'checkbox',checked:status === 'current' || status === 'outdated',
        click:item=>run(()=>links.change(key,item.checked))
      }
    })
    submenu.push({
      label:'Remove launch shortcuts',
      click:()=>run(()=>{
        const {changed,failures} = links.remove()
        if (failures.length) throw Error('Could not verify or remove: ' + failures.join(', '))
        notify(changed ? 'Launch shortcuts removed' : 'No launch shortcuts')
      })
    })
    return {label:'Launch options',submenu}
  }
  function rebuild() {
    const visible = win.isVisible()
    tray.setContextMenu(Menu.buildFromTemplate([
      {label:visible ? 'Hide' : 'Show',click:visible ? hide : show},
      refresh, options(), about, {label:'Quit',click:quit}
    ]))
  }
  function context() {
    return Menu.buildFromTemplate([
      refresh,
      {label:'Choose project',click:actions.choose},
      {label:'View demo',click:actions.demo},
      {label:'Help',click:actions.help},
      options(),
      about,
      {type:'separator'},
      {label:'Hide',click:hide},
      {label:'Quit Avanti Clew',click:quit}
    ])
  }
  win.webContents.on('context-menu', () => context().popup({window:win}))
  tray.on('click',show)
  win.on('show',rebuild)
  win.on('hide',rebuild)
  rebuild()
  app.on('before-quit',()=>{ quitting = true })
  win.on('close',event=>{
    if (quitting) return
    event.preventDefault()
    actions.collapse()
  })
  win.on('closed',()=>{
    clearTimeout(timer)
    tray.destroy()
  })
  function notify(message) {
    clearTimeout(timer)
    tray.setToolTip('Avanti Clew · ' + message)
    win.webContents.send('notice',message)
    timer = setTimeout(()=>{
      tray.setToolTip('Avanti Clew')
    },1800)
  }
  return notify
}
