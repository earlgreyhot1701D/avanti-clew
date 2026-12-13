const fs = require('node:fs')
const path = require('node:path')

function visiblePosition(position, displays, size = {width:400,height:120}) {
  const {x,y} = position || {}
  if (![x,y].every(Number.isSafeInteger)) return null
  for (const {workArea: area} of displays) {
    const overlap = Math.min(x + size.width, area.x + area.width) - Math.max(x, area.x)
    if (overlap >= size.width && y >= area.y && y + size.height <= area.y + area.height &&
        x + size.width <= area.x + area.width) return {x,y}
  }
  return null
}

function load(file) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error()
    const result = {position:value.position,folder:value.folder}
    if (value.history && typeof value.history === 'object' && !Array.isArray(value.history)) result.history=value.history
    return result
  } catch (error) {
    return error.code === 'ENOENT' ? {} : {warning:'Could not load preferences. Using defaults.'}
  }
}

function save(file, position, folder, history) {
  try {
    fs.mkdirSync(path.dirname(file), {recursive:true})
    const temporary = file + '.' + require('node:crypto').randomUUID()
    fs.writeFileSync(temporary, JSON.stringify({position, folder, history}), {flag:'wx'})
    fs.renameSync(temporary, file)
    return true
  } catch { return false }
}

module.exports = {visiblePosition, load, save}

const bar = {width:320, height:60}

// Future: optional corner snapping after dragging.
function layout(anchor, area, height, compact = bar.height) {
  const width = Math.min(bar.width, area.width)
  const x = Math.max(area.x, Math.min(anchor.x, area.x + area.width - width))
  const y = Math.max(area.y, Math.min(anchor.y, area.y + area.height - compact))
  const below = area.y + area.height - y
  const above = y + compact - area.y
  const up = height > below && above > below
  height = Math.min(height, up ? above : below)
  return {up, bounds:{x, y:up ? y + compact - height : y, width, height}}
}
module.exports.bar = bar
module.exports.layout = layout

// Always measure from the press, never from the moving window.
module.exports.dragPoint = function dragPoint(press, point) {
  const dx = point.x - press.x
  const dy = point.y - press.y
  if (!press.dragged && Math.hypot(dx,dy) <= 5) return null
  press.dragged = true
  return {x:press.origin.x + dx, y:press.origin.y + dy}
}
