'use strict'

// Shared by the renderer and the command line. Input has already passed validation.
function tracking(data, now = Date.now()) {
  const counts = {planned:0,in_progress:0,done:0,blocked:0,failed_qa:0}
  let placeholders = 0
  for (const step of data.steps || []) {
    counts[step.state]++
    if (tracking.starters.includes(step.name)) placeholders++
  }
  const ms = now - Date.parse(data.checklist ? data.modified : data.lastUpdated)
  const future = ms < 0
  const stale = ms > 86400000
  const minutes = Math.floor(Math.abs(ms)/60000)
  const hours = Math.floor(minutes/60)
  const days = Math.floor(hours/24)
  const amount = days || hours || minutes
  const unit = days ? 'day' : hours ? 'hour' : 'minute'
  const duration = amount ? amount + ' ' + unit + (amount === 1 ? '' : 's') : 'less than a minute'
  let age = future ? 'Timestamp is ' + duration + ' ahead' :
    minutes ? 'Updated ' + duration + ' ago' : 'Updated just now'
  if (data.checklist) age = age.replace(/^Updated/,'File changed').replace(/^Timestamp/,'File time')
  const issues = []
  if (counts.in_progress > 1) issues.push(counts.in_progress + ' steps in progress')
  if (placeholders) issues.push('Replace starter placeholders')
  if (stale) issues.push('STALE')
  if (future) issues.push(data.checklist ? 'Future file time' : 'Future lastUpdated')
  return {counts, placeholders, future, stale, age, issues}
}
tracking.starters = ['Placeholder step 1','Placeholder step 2','Placeholder step 3']
if (typeof module !== 'undefined') module.exports = tracking
