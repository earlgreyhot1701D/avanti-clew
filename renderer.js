'use strict'
const get = selector => document.querySelector(selector)
const styles = {
  done: ['done','✓ Done'], in_progress: ['active','● In progress'],
  planned: ['planned','○ Planned'], blocked: ['blocked','! Blocked'],
  failed_qa: ['failed','× Failed QA']
}

function stage(step) {
  const item = document.createElement('li')
  const [style, label] = styles[step.state]
  item.className = style
  for (const [tag, text] of [['b',String(step.id).padStart(2,'0')],['span',step.name],['small',label]]) {
    const child = document.createElement(tag)
    child.textContent = text
    item.append(child)
  }
  return item
}

// Only the main process supplies validated data and calculated progress.
function render({data, stats, error, warning}) {
  get('#display').hidden = true
  let message = error
  if (!error) {
    if (stats.ambiguous) message = 'Multiple steps in progress. Current and next are ambiguous.'
    else if (stats.complete) message = 'Mission complete.'
    else if (!stats.count) message = 'No steps completed yet.'
  } else if (error !== 'Reading status…') {
    message += ' Correct the file or choose another.'
  }
  get('#message').textContent = [warning,message].filter(Boolean).join(' ')
  get('#message').hidden = !warning && !message
  if (error) return
  get('h1').textContent = data.projectName
  const percent = Number(stats.percent.toFixed(4))
  get('strong').textContent = percent + '%'
  get('.metric span').textContent = stats.count + ' OF ' + data.steps.length + ' COMPLETE'
  get('.meter').setAttribute('aria-valuenow', String(percent))
  get('.meter span').style.width = stats.percent + '%'
  get('.stages').replaceChildren()
  for (const step of data.steps) get('.stages').append(stage(step))
  for (const key of ['last','current','next']) get('#' + key).textContent = stats[key]
  get('time').dateTime = get('time').textContent = data.lastUpdated
  get('#display').hidden = false
}
window.clew?.subscribe(render)
// Future: optional completion sound or flash belongs here.

get('#close').onclick = () => window.clew.close()
get('#choose').onclick = () => window.clew.choose()


