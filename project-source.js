'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')

// Future: .kiro spec tasks, other folders and a checklist picker.
const sources = ['avanti.json','docs/CHECKLIST.md','CHECKLIST.md','docs/TASKS.md','TASKS.md','TODO.md']

async function inspect(file) {
  try { return await fs.lstat(file) }
  catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null
    throw Error('Cannot access ' + path.basename(file) + '. Check permissions.')
  }
}

async function locate(root) {
  let docs
  for (const name of sources) {
    if (name.startsWith('docs/')) {
      if (docs === undefined) docs = await inspect(path.join(root,'docs'))
      if (!docs?.isDirectory()) continue
    }
    const file = path.join(root,name)
    const info = await inspect(file)
    if (!info) continue
    if (!info.isFile()) throw Error(name + ' must be a regular local file.')
    return {name,file,docs:!!docs?.isDirectory()}
  }
  return {docs:!!docs?.isDirectory()}
}
module.exports = {locate,sources}
