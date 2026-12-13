'use strict'
const fs = require('node:fs')
const path = require('node:path')
const validate = require('./status-validator')
const tracking = require('./tracking')

function init(root,file) {
  const data = validate({
    projectName:path.basename(root),
    lastUpdated:new Date().toISOString(),
    steps:tracking.starters.map((name,i)=>({id:i+1,name,state:'planned'}))
  })
  try {
    fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
  } catch (error) {
    if (error.code === 'EEXIST') throw Error('avanti.json already exists. Nothing changed.')
    throw Error('Cannot create ' + file + '. Check the folder and write permissions.')
  }
  console.log('Created ' + file + ' with three planned placeholder steps.')
  console.log('Next, paste AGENT-INSTRUCTIONS.md into your agent’s rules so it replaces the placeholders with the real plan.')
}

async function check(root) {
  const {data,stats,error,missing} = await require('./status-reader').readProject(root)
  if (missing) throw Error(error + ' No supported checklist found.')
  if (error) throw Error(error)
  if (data.checklist) {
    console.log('PASS  Found ' + data.checklist)
    for (const phase of stats.phases) {
      const label = phase.name.replace(/[\x00-\x1f\x7f-\x9f]/g,' ')
      console.log('  ' + label + ' · ' + phase.checked + '/' + phase.total)
    }
    console.log('PASS  ' + stats.count + ' of ' + stats.total + ' items · ' +
      stats.percent + '% · ' + stats.phases.length + ' phases')
    const {issues,age} = tracking(data)
    console.log((issues.length ? 'FAIL  ' + issues.join(', ') + ' · ' : 'PASS  ') + age)
    if (issues.length) process.exitCode = 1
    return
  }
  console.log('PASS  avanti.json found')
  console.log('PASS  Format valid')
  const {counts,placeholders,age,stale,future} = tracking(data)
  console.log('PASS  ' + data.steps.length + ' steps · ' +
    Object.entries(counts).map(([key,n])=>key + ' ' + n).join(', '))
  const multiple = counts.in_progress > 1
  console.log(multiple ? 'FAIL  More than one step in progress.' : 'PASS  At most one step in progress.')
  console.log((future || stale ? 'FAIL' : 'PASS') + '  lastUpdated · ' + age +
    (future ? ' (in the future)' : stale ? ' (STALE, over 24 hours old)' : ''))
  if (placeholders) console.log('WARNING  Replace remaining starter placeholders (' + placeholders + ') with the real plan.')
  if (multiple || future || stale) process.exitCode = 1
}

async function main() {
  const [command,arg,...extra] = process.argv.slice(2)
  if (!['init','check'].includes(command) || !arg || extra.length) {
    throw Error('Use npm run init or npm run check followed by -- and one project folder path.')
  }
  const root = path.resolve(arg)
  if (/^[\\/]{2}/.test(root)) throw Error('Choose a local folder.')
  const file = path.join(root,'avanti.json')
  if (command === 'init') init(root,file)
  else await check(root)
}
main().catch(error => {
  console.error('FAIL  ' + error.message)
  process.exitCode = 1
})
