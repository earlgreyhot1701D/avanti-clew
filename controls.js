'use strict'

// Mint chevron over a midnight tile, drawn at tray resolution.
function icon(nativeImage,color) {
  const pixels = Buffer.alloc(32*32*4)
  for (let y=0;y<32;y++) {
    for (let x=0;x<32;x++) {
      const d = Math.abs(x-15.5)
      if (d + Math.abs(y-15.5) > 26) continue
      const stripe = y - 1.65*d
      const lit = (stripe >= 4 && stripe < 13 && y < 25) || (d < 3 && y >= 21 && y < 27)
      pixels.writeUInt32LE(lit ? color : 0xff102337,(y*32+x)*4)
    }
  }
  return nativeImage.createFromBitmap(pixels,{width:32,height:32})
}

module.exports = function controls({app,Menu,Tray,nativeImage},win,actions) {
  const normal = icon(nativeImage,0xff65ebbd)
  const tray = new Tray(normal)
  tray.setToolTip('Avanti Clew')
  let quitting = false, timer
  const quit = () => app.quit()
  const hide = () => win.hide()
  function show() {
    win.show()
    win.focus()
  }
  const refresh = {label:'Refresh now', click:actions.refresh}
  function rebuild() {
    const visible = win.isVisible()
    tray.setContextMenu(Menu.buildFromTemplate([
      {label:visible ? 'Hide' : 'Show',click:visible ? hide : show},
      refresh, {label:'Quit',click:quit}
    ]))
  }
  const menu = Menu.buildFromTemplate([
    refresh,
    {label:'Choose project',click:actions.choose},
    {label:'View demo',click:actions.demo},
    {label:'Help',click:actions.help},
    {type:'separator'},
    {label:'Hide',click:hide},
    {label:'Quit Avanti Clew',click:quit}
  ])
  win.webContents.on('context-menu', () => menu.popup({window:win}))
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
  return message => {
    clearTimeout(timer)
    tray.setToolTip('Avanti Clew · ' + message)
    tray.setImage(icon(nativeImage,message === 'Refreshed' ? 0xff65ceff : 0xffffbc48))
    win.webContents.send('notice',message)
    timer = setTimeout(()=>{
      tray.setImage(normal)
      tray.setToolTip('Avanti Clew')
    },1800)
  }
}
