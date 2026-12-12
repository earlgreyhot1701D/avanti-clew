const path = require('node:path')
const {observe} = require('./status-reader')

// Future: recent projects and switching. Only one root file is watched today.
// Future: subfolder discovery would require explicit opt-in.
module.exports = function selection({win, dialog, settings, remember, setup, notify}) {
  let refreshing = false, stop, busy = false, folder, sample = false
  function send(result) {
    if (win.isDestroyed()) return
    if (result.missing && folder) result.error = 'No avanti.json found in ' + folder + '.'
    if (refreshing) {
      refreshing = false
      notify(result.error ? 'Refresh failed' : 'Refreshed')
    }
    win.webContents.send('status', {...result, folder, sample, warning:settings.warning})
  }
  function select(root, persist) {
    refreshing = false
    stop?.()
    stop = undefined
    sample = !root
    folder = undefined
    if (!sample && (typeof root !== 'string' || !/^[A-Za-z]:[\\/]/.test(root))) {
      send({error:'Choose a local project folder.'})
      return
    }
    if (root) folder = path.basename(root) || root
    if (persist) {
      settings.folder = root
      delete settings.warning
      remember()
    }
    send({error:'Reading status…'})
    stop = observe(root ? path.join(root,'avanti.json') : path.join(__dirname,'status.json'), send)
  }
  win.on('closed', () => stop?.())
  return {
    ready() {
      if (settings.folder) return select(settings.folder,false)
      send({setup:true})
      setup()
    },
    refresh() {
      if (!stop) return notify('Choose a project first')
      refreshing = true
      return stop.refresh()
    },
    demo() { select(null,false) },
    async choose() {
      if (busy) return
      busy = true
      try {
        const result = await dialog.showOpenDialog(win, {
          title:'Choose project', properties:['openDirectory','dontAddToRecent']
        })
        if (!result.canceled && !win.isDestroyed() && result.filePaths[0]) select(result.filePaths[0],true)
      } catch { send({error:'Could not open the folder picker. Try again.'}) }
      finally { busy = false }
    }
  }
}
