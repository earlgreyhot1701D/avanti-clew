const fs = require('node:fs')
const path = require('node:path')
const {setTimeout: delay} = require('node:timers/promises')
const validate = require('./status-validator')
const progress = require('./progress')

const {locate,sources} = require('./project-source')
const readChecklist = require('./checklist-reader')

async function readProject(root, watchDocs = () => {}) {
  let source
  try { source = await locate(root) }
  catch (error) { return {error:error.message} }
  watchDocs(source.docs)
  if (!source.file) return {missing:true,error:'No avanti.json found in ' + root + '.'}
  if (source.name === 'avanti.json') return read(source.file)
  return readChecklist(root,source)
}

async function read(file) {
  let error
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await delay(75 * attempt)
    let raw
    try { raw = await fs.promises.readFile(file, 'utf8') }
    catch (cause) {
      error = cause.code === 'ENOENT' ? 'Status file missing.' : 'Cannot read status file.'
      continue
    }
    let data
    try { data = JSON.parse(raw.replace(/^\uFEFF/, '')) }
    catch { error = 'Malformed JSON.'; continue }
    try {
      validate(data)
      return {data, stats:progress(data.steps)}
    } catch (cause) { error = 'Invalid status. ' + cause.message }
  }
  return {error, missing:error === 'Status file missing.'}
}

function observe(file, publish, project = false) {
  let docsWatcher
  const root = project ? file : path.dirname(file)
  function watchDocs(needed) {
    if (closed) return
    if (!needed) {
      docsWatcher?.close()
      docsWatcher = null
    } else if (!docsWatcher) {
      try {
        docsWatcher = fs.watch(path.join(root,'docs'), (_event, name) => {
          if (!name || sources.some(n => n.toLowerCase() === 'docs/' + name.toLowerCase())) changed()
        })
        docsWatcher.on('error', () => { watchDocs(false); retryWatch() })
      } catch { retryWatch() }
    }
  }
  function changed() {
    if (closed) return
    generation++
    clearTimeout(timer)
    timer = setTimeout(refresh,100)
  }
  let watcher, timer, fallback, generation = 0, closed = false
  const name = path.basename(file).toLowerCase()
  async function refresh() {
    const ticket = ++generation
    const result = project ? await readProject(root,needed => {
      if (ticket === generation) watchDocs(needed)
    }) : await read(file)
    if (!closed && ticket === generation) publish(result)
  }
  function retryWatch() {
    watcher?.close()
    if (closed || fallback) return
    fallback = setTimeout(() => {
      fallback = null
      if (!closed) { watch(); refresh() }
    }, 2000)
  }
  function watch() {
    try {
      watcher = fs.watch(root, (_event, entry) => {
        const key = entry?.toLowerCase()
        if (project && (!key || key === 'docs')) watchDocs(false)
        if (!key || (project ? key === 'docs' || sources.some(n => n.toLowerCase() === key) : key === name)) changed()
      })
      watcher.on('error', retryWatch)
    } catch { retryWatch() }
  }
  watch()
  refresh()
  function stop() {
    watchDocs(false)
    closed = true
    clearTimeout(timer)
    clearTimeout(fallback)
    watcher?.close()
  }
  stop.refresh = () => {
    clearTimeout(timer)
    return refresh()
  }
  return stop
}
module.exports = {read, observe, readProject}
