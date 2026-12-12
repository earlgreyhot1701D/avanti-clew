const fs = require('node:fs')
const path = require('node:path')

function visiblePosition(position, displays) {
  const {x,y} = position || {}
  if (![x,y].every(Number.isSafeInteger)) return null
  for (const {workArea: area} of displays) {
    const overlap = Math.min(x + 400, area.x + area.width) - Math.max(x, area.x)
    if (overlap >= 240 && y >= area.y && y + 120 <= area.y + area.height &&
        x + 400 <= area.x + area.width) return {x,y}
  }
  return null
}

function load(file) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error()
    return {position:value.position, selected:value.selected}
  } catch (error) {
    return error.code === 'ENOENT' ? {} : {warning:'Could not load preferences. Using defaults.'}
  }
}

function save(file, position, selected) {
  try {
    fs.mkdirSync(path.dirname(file), {recursive:true})
    const temporary = file + '.' + require('node:crypto').randomUUID()
    fs.writeFileSync(temporary, JSON.stringify({position, selected}), {flag:'wx'})
    fs.renameSync(temporary, file)
    return true
  } catch { return false }
}

module.exports = {visiblePosition, load, save}

