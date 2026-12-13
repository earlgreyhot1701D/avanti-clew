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

function phaseRow(phase,index) {
  const row = document.createElement('li')
  row.className = 'phase ' + phase.style
  row.title = phase.title
  for (const [tag,text] of [['b',String(index+1).padStart(2,'0')],['span',phase.name],['small','· ' + phase.label]]) {
    const node = document.createElement(tag)
    node.textContent = text
    row.append(node)
  }
  return row
}

let observedTimer
function checklistView(stats) {
  const earlier = stats.earlier || []
  get('#observed').hidden = !stats.observed
  get('#done-item').textContent = get('#done-item').title = stats.observed || ''
  const remaining = (stats.recent?.until || 0) - Date.now()
  get('#done-label').textContent = remaining > 0 ?
    (stats.recent.count > 1 ? 'Just done · ' + stats.recent.count + ' checked together' : 'Just done') : 'Last observed'
  if (remaining > 0) {
    observedTimer = setTimeout(()=>{get('#done-label').textContent='Last observed'},remaining)
    observedTimer.unref?.()
  }
  get('#next-label').textContent = !stats.next.length ? '' : stats.observed ? 'Next items' : 'First open'
  get('#earlier').hidden = !earlier.length
  get('#earlier-label').textContent = earlier.length + ' earlier open'
  get('#earlier-items').replaceChildren()
  for (const name of earlier) {
    const item = document.createElement('li')
    item.title = item.textContent = name
    get('#earlier-items').append(item)
  }
  const list = get('#next-items')
  list.replaceChildren()
  get('#upcoming').hidden = !stats.next.length && !stats.observed
  for (const name of stats.next) {
    const node = document.createElement('li')
    node.textContent = node.title = name
    list.append(node)
  }
  return stats.phases.map(phase => {
    const fraction = phase.checked / phase.total
    const label = phase.checked + '/' + phase.total
    return {...phase, fraction, label, title:phase.name + ' · ' + label,
      style:fraction === 1 ? 'done' : fraction ? 'partial' : 'planned'}
  })
}

function draw(data, stats, percent, segments) {
  const meter = get('.meter')
  const alerts = get('#alerts')
  meter.replaceChildren()
  alerts.replaceChildren()
  const arc = 240 / segments.length
  const stops = []
  const issues = {blocked:0,failed:0}
  const tips = []
  for (const [index, step] of segments.entries()) {
    const [style,label] = data.checklist ? [step.style,step.label] : styles[step.state]
    const segment = document.createElement('i')
    segment.className = style
    segment.title = data.checklist ? step.title : 'Step ' + step.id + ' · ' + step.name + ' · ' + label
    tips.push(segment.title)
    meter.append(segment)
    const shade = {done:'mint',active:'ice',planned:'steel',blocked:'amber',failed:'coral'}[style]
    const end = (index + 1) * arc
    const start = index * arc
    const edge = end - Math.min(2,arc/8)
    if (style === 'partial') {
      const split = start + (edge-start)*step.fraction
      segment.style.background = 'linear-gradient(90deg,var(--mint) ' + step.fraction*100 + '%,var(--steel) 0)'
      stops.push('var(--mint) ' + start + 'deg ' + split + 'deg','var(--steel) 0 ' + edge + 'deg')
    } else stops.push('var(--' + shade + ') ' + start + 'deg ' + edge + 'deg')
    stops.push('transparent 0 ' + end + 'deg')
    if (style === 'blocked' || style === 'failed') issues[style]++
  }
  for (const [style,count] of Object.entries(issues)) {
    if (!count) continue
    const badge = document.createElement('b')
    badge.className = style
    badge.textContent = style === 'blocked' ? '! ' + count + ' BLOCKED' : '× ' + count + ' QA FAILED'
    alerts.append(badge)
  }
  if (stats.earlier?.length) {
    const badge = document.createElement('b')
    badge.className = 'earlier'
    badge.textContent = '↶ ' + stats.earlier.length + ' EARLIER OPEN'
    badge.title = stats.earlier.slice(0,3).join('\n')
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
  get('#now').textContent = get('#now').title = stats.complete ? '✓ COMPLETE' :
    data.checklist ? (stats.observed ? 'NEXT · ' : 'FIRST OPEN · ') + stats.next[0] : 'NOW · ' + stats.current
  get('#percent').textContent = percent + '%'
  get('#percent').style.fontSize = String(percent).length > 4 ? '20px' : '28px'
  get('strong').style.fontSize = String(percent).length > 5 ? '29px' : '48px'
}
let project, timer, revision = 0
function updateAge(now = Date.now()) {
  if (!project) return
  const {data,folder,stats} = project
  const {age,stale,issues} = tracking(data,now)
  if (folder) {
    const total = data.checklist ? stats.total : data.steps.length
    const summary = data.checklist ? total + (total === 1 ? ' item in ' : ' items in ') +
      stats.phases.length + (stats.phases.length === 1 ? ' phase' : ' phases') :
      total + (total === 1 ? ' step' : ' steps')
    get('#folder').className = issues.length ? 'issue' : ''
    get('#folder').textContent = [issues.join(' · ') || 'TRACKING OK',folder,
      summary,age.charAt(0).toLowerCase()+age.slice(1)].join(' · ')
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
  clearTimeout(observedTimer)
  project = null
  get('#stale').hidden = true
  const checklist = data?.checklist
  get('#mode').hidden = !checklist
  get('#mode').textContent = checklist ? 'CHECKLIST MODE · ' + checklist : ''
  get('dl').hidden = !!checklist
  get('#upcoming').hidden = true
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
    else if (!stats.count) message = checklist ? 'No items checked yet.' : 'No steps completed yet.'
  }
  get('#message').textContent = [warning,message].filter(Boolean).join(' ')
  get('#message').hidden = !warning && !message
  if (error || setup) {
    get('#project').textContent = get('#project').title = 'Avanti Clew'
    get('#percent').textContent = '...'
    get('#now').textContent = get('#now').title = setup ? 'Choose a project to get started' : error
    get('.meter').replaceChildren()
    get('#alerts').replaceChildren()
    return
  }
  get('h1').textContent = data.projectName
  const segments = checklist ? checklistView(stats) : data.steps
  const percent = Number(stats.percent.toFixed(4))
  get('strong').textContent = percent + '%'
  get('.metric span').textContent = stats.count + ' OF ' + (checklist ? stats.total + ' ITEMS' : data.steps.length + ' COMPLETE')
  get('.gauge').setAttribute('aria-valuenow', String(percent))
  get('.gauge').setAttribute('aria-label', checklist ? 'Items checked' : 'Steps completed')
  draw(data, stats, percent, segments)
  get('.stages').replaceChildren()
  for (const [i,step] of segments.entries()) get('.stages').append(checklist ? phaseRow(step,i) : stage(step))
  if (!checklist) for (const key of ['last','current','next']) get('#' + key).textContent = stats[key]
  project = {data,folder,stats}
  updateAge()
  timer = setInterval(updateAge, 30000)
  timer.unref?.()
  const timestamp = checklist ? data.modified : data.lastUpdated
  get('time').dateTime = timestamp
  get('time').textContent = new Date(timestamp).toLocaleString('en-US', {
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
