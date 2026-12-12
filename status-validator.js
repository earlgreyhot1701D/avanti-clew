const states = new Set(['planned', 'in_progress', 'done', 'blocked', 'failed_qa'])

function timestamp(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(0[1-9]|1[012])-(0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)$/.exec(value)
  if (!match) return false
  const [, year, month, day] = match.map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  return day <= [0,31,leap ? 29 : 28,31,30,31,30,31,31,30,31,30,31][month]
}

function fields(record, keys, where) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) throw Error(where + ' must be an object.')
  for (const key of keys) if (!Object.hasOwn(record,key)) throw Error(where + ' is missing ' + key + '.')
  for (const key of Object.keys(record)) if (!keys.includes(key)) throw Error(where + ' has an extra field ' + JSON.stringify(key) + '.')
}
const label = (s, max) => typeof s === 'string' && s.trim() && [...s].length <= max

module.exports = function validate(data) {
  fields(data,['projectName','lastUpdated','steps'],'The project')
  if (!label(data.projectName,120)) throw Error('projectName must be nonblank text up to 120 characters.')
  if (!timestamp(data.lastUpdated)) throw Error('lastUpdated needs a real date, time and timezone, such as 2026-12-12T14:30:00-08:00.')
  if (!Array.isArray(data.steps) || !data.steps.length) throw Error('steps must be a list with at least one step.')
  const ids = new Set()
  for (const [index, step] of data.steps.entries()) {
    const where = 'Step ' + (index + 1)
    // Future: optional evidence (commit hash or test result) would change this contract.
    fields(step,['id','name','state'],where)
    if (!Number.isSafeInteger(step.id) || step.id < 1) throw Error(where + ' needs a positive integer id.')
    if (ids.has(step.id)) throw Error(where + ' repeats id ' + step.id + '. Each id must be unique.')
    if (!label(step.name,160)) throw Error(where + ' needs a nonblank name up to 160 characters.')
    if (!states.has(step.state)) throw Error(where + ' has state ' + JSON.stringify(step.state) +
      '. Allowed states are ' + [...states].join(', ') + '.')
    ids.add(step.id)
  }
  return data
}
