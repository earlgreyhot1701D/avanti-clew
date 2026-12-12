const states = new Set(['planned', 'in_progress', 'done', 'blocked', 'failed_qa'])

function timestamp(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(0[1-9]|1[012])-(0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)$/.exec(value)
  if (!match) return false
  const [, year, month, day] = match.map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  return day <= [0,31,leap ? 29 : 28,31,30,31,30,31,31,30,31,30,31][month]
}

function fields(record, keys) {
  return record && typeof record === 'object' && !Array.isArray(record) &&
    Object.keys(record).length === keys.length && keys.every(key => Object.hasOwn(record, key))
}
const label = (s, max) => typeof s === 'string' && s.trim() && [...s].length <= max

module.exports = function validate(data) {
  if (!fields(data, ['projectName','lastUpdated','steps'])) throw Error('Check required and unknown project fields.')
  if (!label(data.projectName, 120)) throw Error('Invalid project name.')
  if (!timestamp(data.lastUpdated)) throw Error('Use a real ISO date and time with a timezone.')
  if (!Array.isArray(data.steps) || !data.steps.length) throw Error('Provide at least one step.')
  const ids = new Set()
  for (const [index, step] of data.steps.entries()) {
    if (!fields(step, ['id','name','state']) || !Number.isSafeInteger(step.id) ||
        step.id < 1 || ids.has(step.id) || !label(step.name, 160) || !states.has(step.state)) {
      throw Error('Check fields, unique positive ID, name and state of step ' + (index + 1) + '.')
    }
    ids.add(step.id)
  }
  return data
}

