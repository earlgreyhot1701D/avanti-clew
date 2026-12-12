const path = require('node:path')
const {observe} = require('./status-reader')

// Future: a project switcher could call select for one project at a time.
module.exports = function selection({win, dialog, settings, prefs, remember}) {
  let stop, busy = false, sample = false
  function send(result) {
    if (!win.isDestroyed()) win.webContents.send('status', {...result, sample, warning:settings.warning})
  }
  function select(file, persist) {
    if (typeof file !== 'string' || !/^[A-Za-z]:[\\/]/.test(file) ||
        path.dirname(path.resolve(file)).toLowerCase() === path.dirname(prefs).toLowerCase()) {
      stop?.()
      send({error:'Choose a local status file separate from app preferences.'})
      return
    }
    stop?.()
    sample = path.resolve(file).toLowerCase() === path.join(__dirname,'status.json').toLowerCase()
    if (persist) {
      settings.selected = file
      delete settings.warning
      remember()
    }
    send({error:'Reading status…'})
    stop = observe(file, send)
  }
  win.on('closed', () => stop?.())
  return {
    ready() { select(settings.selected ?? path.join(__dirname,'build-status.json'), false) },
    async choose() {
      if (busy) return
      busy = true
      try {
        const result = await dialog.showOpenDialog(win, {
          title:'Choose status file', properties:['openFile'],
          filters:[{name:'JSON status', extensions:['json']}]
        })
        if (!result.canceled && !win.isDestroyed()) select(result.filePaths[0], true)
      } catch { send({error:'Could not open file chooser. Try again.'}) }
      finally { busy = false }
    }
  }
}
