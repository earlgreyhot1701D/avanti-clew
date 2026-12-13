'use strict'

const limit = 1024 * 1024

function parseChecklist(text, filename) {
  if (Buffer.byteLength(text,'utf8') > limit) throw Error('Checklist is over 1 MB. Choose a smaller file.')
  const phases = []
  const next = []
  const items = []
  const fallback = filename.split(/[\\/]/).pop()
  let phase, heading = fallback, fence, count = 0, total = 0
  for (const line of text.replace(/^\uFEFF/,'').split(/\r\n?|\n/)) {
    const marker = /^\s*(`{3,}|~{3,})(.*)$/s.exec(line)
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null
      continue
    }
    if (marker) {
      fence = marker[1]
      continue
    }
    if (/^##[ \t]/.test(line)) {
      heading = line.slice(3).trim() || fallback
      phase = null
      continue
    }
    const item = /^[ \t]*-[ \t]+\[([xX ])\](?:[ \t]+(.*))?$/s.exec(line)
    if (!item) continue
    if (!phase) {
      phase = {name:heading, checked:0,total:0}
      phases.push(phase)
    }
    const name = item[2]?.trim() || 'Untitled item'
    items.push({name,phase:phases.length-1,done:item[1] !== ' '})
    total++
    phase.total++
    if (item[1] !== ' ') {
      phase.checked++
      count++
    } else if (next.length < 3) next.push(name)
  }
  if (!total) throw Error('No checklist items found. Use - [ ] or - [x] for each item.')
  return {phases,items,next,count,total,complete:count === total,percent:Number((100*count/total).toFixed(1))}
}
module.exports = {parseChecklist,limit}
