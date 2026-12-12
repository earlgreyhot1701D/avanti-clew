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
  const position = state.visiblePosition(settings.position, screen.getAllDisplays())
  const win = new BrowserWindow({
    width:400, height:440, frame:false, alwaysOnTop:true, backgroundColor:'#10151c',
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
  function remember() {
    const [x,y] = win.getPosition()
    if (!state.save(prefs, {x,y}, settings.selected)) dialog.showErrorBox('Avanti Clew','Could not save preferences.')
  }
  const selection = require('./selection')({win,dialog,settings,prefs,remember})
  ipcMain.on('ready', event => { if (trusted(event)) selection.ready() })
  ipcMain.on('choose', event => { if (trusted(event)) selection.choose() })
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


