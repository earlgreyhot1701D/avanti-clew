const {app, BrowserWindow, ipcMain, screen, session, dialog} = require('electron')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const state = require('./window-state')
const {config,prepareTemp} = require('./launch-config')
const launch = config()
app.setName('Avanti Clew')
app.setAppUserModelId(launch.appId)
prepareTemp(launch.temp)
app.setPath('temp',launch.temp)
const page = path.join(__dirname, 'index.html')
const prefs = path.join(app.getPath('appData'), 'Avanti Clew', 'preferences.json')
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.setPath('sessionData', app.getPath('userData'))

function openWindow() {
  const settings = state.load(prefs)
  const {folders,shortcuts} = require('./windows-shortcuts')
  let dirs
  try { dirs = folders() } catch { dirs = {} }
  const links = shortcuts(require('electron').shell,dirs,launch)
  const repair = links.repair()
  const position = state.visiblePosition(settings.position, screen.getAllDisplays(), state.bar)
  const win = new BrowserWindow({
    title:app.getName(), icon:launch.icon, ...state.bar, frame:false, thickFrame:false, alwaysOnTop:true, backgroundColor:'#10151c',
    resizable:false, ...position,
    webPreferences:{
      preload:path.join(__dirname,'preload.js'), contextIsolation:true,
      nodeIntegration:false, sandbox:true, devTools:false
    }
  })
  win.setAppDetails(launch.details)
  if (!position) win.center()
  app.on('second-instance', () => {
    if (win.isMinimized()) win.restore()
    win.show()
    win.focus()
  })
  const contents = win.webContents
  const trusted = event => event.sender === contents && event.senderFrame && event.senderFrame === contents.mainFrame &&
    event.senderFrame.url === pathToFileURL(page).href
  contents.setWindowOpenHandler(() => ({action:'deny'}))
  contents.on('will-navigate', event => event.preventDefault())
  ipcMain.on('collapse', event => { if (trusted(event)) resize(false) })
  // Future: remembering expanded mode is deliberately disabled.
  let expanded = false, hovering = false, choosing = false
  let compact = state.bar.height, height = compact, up = false, press
  let anchor = win.getBounds()
  function opacity() {
    win.setOpacity(expanded || hovering || win.isFocused() ? 1 : 0.89)
  }
  function resize(open) {
    if (!expanded) anchor = win.getBounds()
    expanded = open
    const area = screen.getDisplayMatching(anchor).workArea
    const view = state.layout(anchor, area, open ? height : compact, compact)
    up = view.up
    anchor = {x:view.bounds.x, y:view.bounds.y + (up ? view.bounds.height - compact : 0), width:view.bounds.width, height:compact}
    win.setBounds(view.bounds)
    contents.send('mode', open, view.up)
    opacity()
  }
  win.on('focus', opacity)
  win.on('blur', () => {
    pointer('cancel')
    if (expanded && !choosing) resize(false)
    else opacity()
  })
  function pointer(action, value) {
    if (action === 'cancel') {
      if (press?.dragged) { resize(expanded); remember() }
      press = null
      return
    }
    if (![value?.x,value?.y].every(n => Number.isSafeInteger(n) && Math.abs(n) < 1000000)) return
    if (action === 'press') {
      press = {x:value.x, y:value.y, origin:win.getBounds(), toggle:value.toggle === true, up}
      return
    }
    if (!press) return
    const point = state.dragPoint(press, value)
    if (point) {
      const actual = win.getBounds()
      if (actual.x !== point.x || actual.y !== point.y) win.setPosition(point.x, point.y)
      anchor = {...point, width:state.bar.width, height:compact}
      if (press.up) anchor.y += press.origin.height - compact
    }
    if (action === 'release') {
      const {dragged,toggle} = press
      press = null
      if (dragged) {
        resize(expanded)
        remember()
      } else if (toggle) resize(!expanded)
    }
  }
  const adjust = () => resize(expanded)
  screen.on('display-removed', adjust)
  screen.on('display-metrics-changed', adjust)
  win.on('closed', () => {
    screen.off('display-removed', adjust)
    screen.off('display-metrics-changed', adjust)
  })
  ipcMain.on('bar', (event, action, value) => {
    if (!trusted(event)) return
    if (['press','move','release','cancel'].includes(action)) return pointer(action,value)
    if (action === 'toggle') resize(!expanded)
    if (action === 'escape' && expanded) resize(false)
    if (action === 'hover') { hovering = value === true; opacity() }
    if (action === 'height' && Number.isSafeInteger(value?.content) && value.content > 0) {
      const next = value.alerts ? 82 : state.bar.height
      if (next !== compact || height !== value.content + next) {
        compact = next
        height = value.content + compact
        resize(expanded)
      }
    }
  })
  function remember() {
    const {x,y} = expanded ? anchor : win.getBounds()
    if (!state.save(prefs, {x,y}, settings.folder, settings.history)) dialog.showErrorBox('Avanti Clew','Could not save preferences.')
  }
  const selection = require('./selection')({win,dialog,settings,remember,setup:()=>resize(true),notify:message=>notify(message)})
  ipcMain.on('demo', event => { if (trusted(event)) selection.demo() })
  ipcMain.handle('starter', (event,kind,copy) => {
    if (!trusted(event)) return
    const name = kind === 'template' ? 'avanti.example.json' : kind === 'agent' ? 'AGENT-INSTRUCTIONS.md' : null
    if (!name) return
    try {
      const text = require('node:fs').readFileSync(path.join(__dirname,name),'utf8')
      if (copy === true) require('electron').clipboard.writeText(text)
      return {text}
    } catch { return {error:'Could not ' + (copy ? 'copy ' : 'load ') + name + '.'} }
  })
  ipcMain.on('ready', event => { if (trusted(event)) selection.ready() })
  async function choose() {
    if (choosing) return
    choosing = true
    try { await selection.choose() } finally { choosing = false }
  }
  ipcMain.on('choose', event => { if (trusted(event)) choose() })
  const notify = require('./controls')(require('electron'),win,{
    links, icon:launch.icon, choose, refresh:selection.refresh, demo:selection.demo,
    help() { resize(true); contents.send('show-help') },
    collapse() { resize(false) }
  })
  contents.once('did-finish-load', () => {
    if (repair.failures.length) notify('Check launch options')
    else if (repair.changed) notify('Launch shortcuts repaired')
  })
  win.on('close', remember)
  win.loadFile(page).catch(() => dialog.showErrorBox('Avanti Clew','Could not open the interface.'))
}

if (!app.requestSingleInstanceLock()) app.quit()
else app.whenReady().then(() => {
  require('electron').Menu.setApplicationMenu(null)
  const allowed = new Set(['index.html','styles.css','renderer.js','tracking.js'].map(name =>
    pathToFileURL(path.join(__dirname,name)).href))
  session.defaultSession.setPermissionCheckHandler(() => false)
  session.defaultSession.setPermissionRequestHandler((_web, _permission, reply) => reply(false))
  session.defaultSession.webRequest.onBeforeRequest((request, reply) => {
    reply({cancel: !allowed.has(request.url)})
  })
  openWindow()
})
app.on('window-all-closed', () => app.quit())
