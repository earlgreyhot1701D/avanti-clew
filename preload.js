const {contextBridge, ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('clew', {
  choose: () => ipcRenderer.send('choose'),
  close: () => ipcRenderer.send('close-window'),
  subscribe: callback => {
    ipcRenderer.on('status', (_event, value) => callback(value))
    ipcRenderer.send('ready')
  }
})


window.addEventListener('DOMContentLoaded', () => {
  const bar = document.querySelector('#bar')
  const panel = document.querySelector('main')
  const send = (action,value) => ipcRenderer.send('bar', action, value)
  bar.onclick = () => send('toggle')
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') send('escape')
  })
  document.addEventListener('mouseenter', () => send('hover',true))
  document.addEventListener('mouseleave', () => send('hover',false))
  ipcRenderer.on('mode', (_event, expanded, up) => {
    document.body.classList.toggle('up',up)
    bar.setAttribute('aria-expanded', String(expanded))
    panel.inert = !expanded
    if (!expanded) panel.scrollTop = 0
  })
  panel.inert = true
  const content = document.querySelector('article')
  new ResizeObserver(() => {
    send('height', Math.ceil(content.getBoundingClientRect().height) + 60)
  }).observe(content)
})

