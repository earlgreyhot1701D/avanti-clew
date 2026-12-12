module.exports = function progress(steps) {
  const done = steps.filter(step => step.state === 'done')
  const active = steps.filter(step => step.state === 'in_progress')
  const ambiguous = active.length > 1
  const current = active.length === 1 ? active[0] : null
  const start = steps.indexOf(current)
  const next = steps.find((step, i) => i > start && step.state !== 'done')
  return {
    count: done.length, percent: done.length / steps.length * 100,
    last: done.at(-1)?.name ?? 'None',
    current: ambiguous ? 'Ambiguous' : current?.name ?? 'None',
    next: ambiguous ? 'Ambiguous' : next?.name ?? 'None',
    ambiguous, complete: done.length === steps.length
  }
}

