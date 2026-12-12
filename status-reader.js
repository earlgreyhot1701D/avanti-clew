const fs = require('node:fs')
const path = require('node:path')
const {setTimeout: delay} = require('node:timers/promises')
const validate = require('./status-validator')
const progress = require('./progress')

// Future: adapt other status formats before validation.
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

function observe(file, publish) {
  let watcher, timer, fallback, generation = 0, closed = false
  const name = path.basename(file).toLowerCase()
  async function refresh() {
    const ticket = ++generation
    const result = await read(file)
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
      watcher = fs.watch(path.dirname(file), (_event, changed) => {
        if (closed || (changed && changed.toLowerCase() !== name)) return
        generation++
        clearTimeout(timer)
        timer = setTimeout(refresh, 100)
      })
      watcher.on('error', retryWatch)
    } catch { retryWatch() }
  }
  watch()
  refresh()
  function stop() {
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
module.exports = {read, observe}
