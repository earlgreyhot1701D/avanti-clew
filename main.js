const {app, BrowserWindow, ipcMain, screen, session, dialog} = require('electron')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const state = require('./window-state')
const page = path.join(__dirname, 'index.html')
const prefs = path.join(app.getPath('appData'), 'Avanti Clew', 'preferences.json')
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.setPath('sessionData', app.getPath('userData'))

function openWindow() {
  const settings = state.load(prefs)
  const position = state.visiblePosition(settings.position, screen.getAllDisplays(), state.bar)
  const win = new BrowserWindow({
    ...state.bar, frame:false, thickFrame:false, alwaysOnTop:true, backgroundColor:'#10151c',
    resizable:false, ...position,
    webPreferences:{
      preload:path.join(__dirname,'preload.js'), contextIsolation:true,
      nodeIntegration:false, sandbox:true, devTools:false
    }
  })
  if (!position) win.center()
  const contents = win.webContents
  const trusted = event => event.sender === contents && event.senderFrame && event.senderFrame === contents.mainFrame &&
    event.senderFrame.url === pathToFileURL(page).href
  contents.setWindowOpenHandler(() => ({action:'deny'}))
  contents.on('will-navigate', event => event.preventDefault())
  ipcMain.on('close-window', event => { if (trusted(event)) win.close() })
  // Future: remembering expanded mode is deliberately disabled.
  let expanded = false, hovering = false, choosing = false
  let height = state.bar.height
  let anchor = win.getBounds()
  function opacity() {
    win.setOpacity(expanded || hovering || win.isFocused() ? 1 : 0.89)
  }
  function resize(open) {
    if (!expanded) anchor = win.getBounds()
    expanded = open
    const area = screen.getDisplayMatching(anchor).workArea
    const view = state.layout(anchor, area, open ? height : state.bar.height)
    win.setBounds(view.bounds)
    contents.send('mode', open, view.up)
    opacity()
  }
  win.on('focus', opacity)
  win.on('blur', () => {
    if (expanded && !choosing) resize(false)
    else opacity()
  })
  win.on('moved', () => {
    if (!expanded) return
    const bounds = win.getBounds()
    const expected = state.layout(anchor, screen.getDisplayMatching(anchor).workArea, height)
    if (bounds.x !== expected.bounds.x || bounds.y !== expected.bounds.y) {
      anchor = {x:bounds.x,y:bounds.y + (expected.up ? bounds.height - state.bar.height : 0), ...state.bar}
      resize(true)
    }
  })
  const adjust = () => resize(expanded)
  screen.on('display-removed', adjust)
  screen.on('display-metrics-changed', adjust)
  win.on('closed', () => {
    screen.off('display-removed', adjust)
    screen.off('display-metrics-changed', adjust)
  })
  ipcMain.on('bar', (event, action, value) => {
    if (!trusted(event)) return
    if (action === 'toggle') resize(!expanded)
    if (action === 'escape' && expanded) resize(false)
    if (action === 'hover') { hovering = value === true; opacity() }
    if (action === 'height' && Number.isSafeInteger(value) && value > state.bar.height && value !== height) {
      height = value
      if (expanded) resize(true)
    }
  })
  function remember() {
    const {x,y} = expanded ? anchor : win.getBounds()
    if (!state.save(prefs, {x,y}, settings.selected)) dialog.showErrorBox('Avanti Clew','Could not save preferences.')
  }
  const selection = require('./selection')({win,dialog,settings,prefs,remember})
  ipcMain.on('ready', event => { if (trusted(event)) selection.ready() })
  ipcMain.on('choose', async event => {
    if (!trusted(event) || choosing) return
    choosing = true
    try { await selection.choose() } finally { choosing = false }
  })
  win.on('close', remember)
  win.loadFile(page).catch(() => dialog.showErrorBox('Avanti Clew','Could not open the interface.'))
}

app.whenReady().then(() => {
  const allowed = new Set(['index.html','styles.css','renderer.js'].map(name =>
    pathToFileURL(path.join(__dirname,name)).href))
  session.defaultSession.setPermissionCheckHandler(() => false)
  session.defaultSession.setPermissionRequestHandler((_web, _permission, reply) => reply(false))
  session.defaultSession.webRequest.onBeforeRequest((request, reply) => {
    reply({cancel: !allowed.has(request.url)})
  })
  openWindow()
})
app.on('window-all-closed', () => app.quit())
