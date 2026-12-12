const {contextBridge, ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('clew', {
  choose: () => ipcRenderer.send('choose'),
  close: () => ipcRenderer.send('close-window'),
  subscribe: callback => {
    ipcRenderer.on('status', (_event, value) => callback(value))
    ipcRenderer.send('ready')
  }
})

