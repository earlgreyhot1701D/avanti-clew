'use strict'
const {createHash} = require('node:crypto')
const digest = value => createHash('sha256').update(value).digest('hex')

function snapshot(stats) {
  const phases = stats.phases.map(p=>digest(p.name))
  const occurrences = new Map()
  const items = stats.items.map(item=>{
    const key = digest(phases[item.phase]+item.name)
    const index = occurrences.get(key) || 0
    occurrences.set(key,index+1)
    return {...item,key,id:key+':'+index}
  })
  const order = digest(items.map(item=>item.id).join(','))
  return {items,order,occurrences}
}

module.exports = function cursor(settings,remember) {
  let previous, source, recent
  return function observe(folder,filename,stats) {
    const key = digest(JSON.stringify([folder.toLowerCase(),filename.toLowerCase()]))
    const saved = settings.history?.[key]
    const current = snapshot(stats)
    if (source !== key) { previous = null; recent = null }
    source = key
    const before = new Map(previous?.items.map(item=>[item.id,item.done]))
    // Duplicates can only be matched reliably if checklist order is unchanged.
    const checked = current.items.filter(item=>item.done && before.get(item.id) === false &&
      (current.order === previous.order ||
        (current.occurrences.get(item.key) === 1 && previous.occurrences.get(item.key) === 1)))
    let anchor = checked.at(-1)
    if (anchor) recent = {count:checked.length,until:Date.now()+60000}
    else anchor = current.items.find(item=>item.id === saved?.id && item.done &&
      (saved.order === current.order || (saved.unique && current.occurrences.get(item.key) === 1)))
    previous = current
    if (anchor && (anchor.id !== saved?.id || saved.order !== current.order)) {
      settings.history ||= {}
      settings.history[key] = {id:anchor.id,order:current.order,unique:current.occurrences.get(anchor.key) === 1}
      remember()
    } else if (!anchor && saved) {
      delete settings.history[key]
      remember()
    }
    const index = current.items.indexOf(anchor)
    const earlier = [], later = []
    current.items.forEach((item,i)=>{
      if (!item.done) (i < index ? earlier : later).push(item.name)
    })
    if (!anchor) recent = null
    return {next:later.concat(earlier).slice(0,3),earlier,observed:anchor?.name,recent}
  }
}
