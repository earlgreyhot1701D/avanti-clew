const {contextBridge, ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('clew', {
  demo: () => ipcRenderer.send('demo'),
  starter: (kind,copy) => ipcRenderer.invoke('starter',kind,copy),
  choose: () => ipcRenderer.send('choose'),
  collapse: () => ipcRenderer.send('collapse'),
  onHelp: callback => { ipcRenderer.on('show-help', () => callback()) },
  subscribe: callback => {
    ipcRenderer.on('status', (_event, value) => callback(value))
    ipcRenderer.send('ready')
  }
})


window.addEventListener('DOMContentLoaded', () => {
  const bar = document.querySelector('#bar')
  const panel = document.querySelector('main')
  const notice = document.querySelector('#notice')
  let timeout
  ipcRenderer.on('notice', (_event,message) => {
    clearTimeout(timeout)
    notice.textContent = message
    notice.hidden = false
    timeout = setTimeout(()=>{ notice.hidden = true },1800)
  })
  const send = (action,value) => ipcRenderer.send('bar', action, value)
  // Native drag regions swallow click events. Capture only the active pointer.
  let active = null
  const coords = event => ({x:Math.round(event.screenX), y:Math.round(event.screenY)})
  for (const region of document.querySelectorAll('header,nav')) {
    region.onpointerdown = event => {
      if (active !== null || event.button !== 0 || !event.isPrimary || event.target.closest('#choose,#close,#help')) return
      active = event.pointerId
      region.setPointerCapture(active)
      send('press',{...coords(event), toggle:region.tagName === 'HEADER'})
    }
    region.onpointermove = event => {
      if (event.pointerId === active) send('move',coords(event))
    }
    region.onpointerup = event => {
      if (event.pointerId !== active) return
      active = null
      send('release',coords(event))
    }
    region.onlostpointercapture = region.onpointercancel = event => {
      if (event.pointerId !== active) return
      active = null
      send('cancel')
    }
  }
  bar.onclick = event => { if (event.detail === 0) send('toggle') }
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
  const observer = new ResizeObserver(() => {
    send('height', {content:Math.ceil(content.getBoundingClientRect().height), alerts:!!document.querySelector('#alerts b')})
  })
  observer.observe(content)
  observer.observe(document.querySelector('#alerts'))
})
