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

function draw(data, stats, percent) {
  const meter = get('.meter')
  const alerts = get('#alerts')
  meter.replaceChildren()
  alerts.replaceChildren()
  const arc = 240 / data.steps.length
  const stops = []
  const issues = {blocked:0,failed:0}
  const tips = []
  for (const [index, step] of data.steps.entries()) {
    const [style,label] = styles[step.state]
    const segment = document.createElement('i')
    segment.className = style
    segment.title = 'Step ' + step.id + ' · ' + step.name + ' · ' + label
    tips.push(segment.title)
    meter.append(segment)
    const shade = {done:'mint',active:'ice',planned:'steel',blocked:'amber',failed:'coral'}[style]
    const end = (index + 1) * arc
    stops.push('var(--' + shade + ') ' + index * arc + 'deg ' + (end - Math.min(2,arc/8)) + 'deg',
      'transparent 0 ' + end + 'deg')
    if (style === 'blocked' || style === 'failed') issues[style]++
  }
  for (const [style,count] of Object.entries(issues)) {
    if (!count) continue
    const badge = document.createElement('b')
    badge.className = style
    badge.textContent = style === 'blocked' ? '! ' + count + ' BLOCKED' : '× ' + count + ' QA FAILED'
    alerts.append(badge)
  }
  // Match the CSS arc, which begins 240 degrees clockwise from twelve o'clock.
  get('.gauge').onpointermove = event => {
    const ring = get('#ring').getBoundingClientRect()
    const x = event.clientX - ring.left - ring.width / 2
    const y = event.clientY - ring.top - ring.height / 2
    const radius = 2 * Math.hypot(x,y) / ring.width
    const angle = (Math.atan2(x,-y) * 180 / Math.PI + 120) % 360
    const tip = radius >= .80 && radius <= 1 && angle >= 0 && angle < 240 ? tips[Math.floor(angle / arc)] : ''
    if (event.currentTarget.title !== tip) event.currentTarget.title = tip
  }
  get('#ring').style.background = 'conic-gradient(from 240deg,' + stops.join(',') + ',transparent 360deg)'
  get('#project').textContent = get('#project').title = data.projectName
  get('#now').textContent = stats.complete ? '✓ COMPLETE' : 'NOW · ' + stats.current
  get('#percent').textContent = percent + '%'
  get('#percent').style.fontSize = String(percent).length > 4 ? '20px' : '28px'
  get('strong').style.fontSize = String(percent).length > 5 ? '29px' : '48px'
}
let project, timer, revision = 0
function updateAge(now = Date.now()) {
  if (!project) return
  const {data,folder} = project
  const {age,stale,issues} = tracking(data,now)
  if (folder) {
    const total = data.steps.length
    get('#folder').className = issues.length ? 'issue' : ''
    get('#folder').textContent = [issues.join(' · ') || 'TRACKING OK',folder,
      total + (total === 1 ? ' step' : ' steps'),age.charAt(0).toLowerCase()+age.slice(1)].join(' · ')
  }
  get('#age').textContent = (stale ? 'STALE · ' : '') + age
  get('#stale').hidden = !stale
  get('#stale').title = age
  get('#age').className = stale ? 'stale' : ''
}
function help(show) {
  get('#setup').hidden = !show
  get('#help').setAttribute('aria-expanded',String(show))
  if (show) get('#panel').scrollTop = 0
}
async function starter(kind,copy) {
  const request = revision
  const target = get(copy ? '#feedback' : '#example')
  try {
    const result = await window.clew.starter(kind,copy)
    if (request !== revision) return
    target.textContent = result.error || (copy ? (kind === 'agent' ? 'Agent instructions copied.' : 'Template copied.') : result.text)
  } catch { target.textContent = 'Could not access the starter material.' }
}

// Only the main process supplies validated data and calculated progress.
function render({data, stats, error, warning, sample, setup, folder, missing}) {
  revision++
  clearInterval(timer)
  project = null
  get('#stale').hidden = true
  get('#folder').hidden = !folder
  get('#folder').className = error ? 'issue' : ''
  get('#folder').textContent = folder ? [folder,error].filter(Boolean).join(' · ') : ''
  get('#missing').hidden = !missing
  get('#feedback').textContent = ''
  if (missing) starter('template',false)
  if (setup || error === 'Reading status…') help(!!setup)
  get('#sample').hidden = !sample
  get('#display').hidden = true
  let message = folder ? null : error
  if (!error && !setup) {
    if (stats.ambiguous) message = 'Multiple steps in progress. Current and next are ambiguous.'
    else if (stats.complete) message = 'Mission complete.'
    else if (!stats.count) message = 'No steps completed yet.'
  }
  get('#message').textContent = [warning,message].filter(Boolean).join(' ')
  get('#message').hidden = !warning && !message
  if (error || setup) {
    get('#project').textContent = get('#project').title = 'Avanti Clew'
    get('#percent').textContent = '—'
    get('#now').textContent = setup ? 'Choose a project to get started' : error
    get('.meter').replaceChildren()
    get('#alerts').replaceChildren()
    return
  }
  get('h1').textContent = data.projectName
  const percent = Number(stats.percent.toFixed(4))
  get('strong').textContent = percent + '%'
  get('.metric span').textContent = stats.count + ' OF ' + data.steps.length + ' COMPLETE'
  get('.gauge').setAttribute('aria-valuenow', String(percent))
  draw(data, stats, percent)
  get('.stages').replaceChildren()
  for (const step of data.steps) get('.stages').append(stage(step))
  for (const key of ['last','current','next']) get('#' + key).textContent = stats[key]
  project = {data,folder}
  updateAge()
  timer = setInterval(updateAge, 30000)
  timer.unref?.()
  get('time').dateTime = data.lastUpdated
  get('time').textContent = new Date(data.lastUpdated).toLocaleString('en-US', {
    month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit', timeZoneName:'short'
  })
  get('#display').hidden = false
}
window.clew?.onHelp?.(() => help(true))
window.clew?.subscribe(render)
// Future: optional completion sound or flash belongs here.

get('#close').onclick = () => window.clew.collapse()
get('#choose').onclick = () => window.clew.choose()
get('#help').onclick = () => help(get('#setup').hidden)
get('#demo').onclick = () => window.clew.demo()
get('#different').onclick = () => window.clew.choose()
get('#template').onclick = () => starter('template',true)
get('#agent').onclick = () => starter('agent',true)
