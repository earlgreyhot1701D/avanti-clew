'use strict'
const path = require('node:path')
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {config} = require('./launch-config')

const labels = {startup:'Start with Windows',desktop:'Desktop shortcut',programs:'Start menu shortcut'}

// Windows PowerShell is built into Windows. No shell interpolation or user input.
function folders() {
  const exe = path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  const command = [
    '[Console]::OutputEncoding=[System.Text.Encoding]::UTF8',
    "'Startup','DesktopDirectory','Programs' | ForEach-Object { [Environment]::GetFolderPath($_,'DoNotVerify') }"
  ].join('; ')
  const output = execFileSync(exe,['-NoLogo','-NoProfile','-NonInteractive','-Command',command],
    {windowsHide:true,encoding:'utf8',timeout:5000})
  const [startup,desktop,programs] = output.replace(/^\uFEFF/,'').split(/\r?\n/)
  return {startup,desktop,programs}
}

function shortcuts(shell,dirs,launch=config()) {
  const description = 'Avanti Clew | Managed launch shortcut'
  const expected = {target:launch.target,args:launch.args,cwd:launch.root,icon:launch.icon,
    iconIndex:0,description,appUserModelId:launch.appId}

  function inspect(key) {
    const dir = dirs[key]
    if (!Object.hasOwn(labels,key) || !dir || !/^[a-z]:[\\/]/i.test(dir)) return {status:'unavailable'}
    const file = path.join(dir,'Avanti Clew.lnk')
    try {
      const info = fs.lstatSync(file,{throwIfNoEntry:false})
      if (!info) return {file,status:'absent'}
      if (!info.isFile() || info.nlink !== 1) return {status:'foreign'}
      const link = shell.readShortcutLink(file)
      if (link.description !== description || link.appUserModelId !== launch.appId) return {status:'foreign'}
      const current = Object.keys(expected).every(k=>link[k] === expected[k])
      return {file,status:current ? 'current' : 'outdated'}
    } catch { return {status:'unavailable'} }
  }

  function change(key,enabled,repairOnly=false) {
    const {status,file} = inspect(key)
    if (repairOnly && status !== 'outdated') return false
    if (!file) throw Error('Cannot safely change ' + labels[key] + '. Check the folder and any existing shortcut.')
    if (!enabled) {
      if (status === 'absent') return false
      try { fs.unlinkSync(file) } catch { throw Error('Cannot remove ' + file) }
    } else {
      if (status === 'current') return false
      // Reserve the name exclusively. Electron's create operation alone can overwrite.
      if (status === 'absent') {
        try { fs.writeFileSync(file,'',{flag:'wx'}) }
        catch { throw Error('Cannot create ' + file) }
      }
      try {
        if (!shell.writeShortcutLink(file,status === 'absent' ? 'create' : 'replace',expected) ||
            inspect(key).status !== 'current') throw Error('Failed verification')
      } catch {
        if (status === 'absent') {
          try { if (fs.lstatSync(file).size === 0) fs.unlinkSync(file) } catch { /* Leave unverified files alone. */ }
        }
        throw Error('Could not save or verify ' + file)
      }
    }
    return true
  }

  function all(repair) {
    let changed = 0
    const failures = []
    for (const key of Object.keys(labels)) {
      const {status} = inspect(key)
      if (status === 'foreign' || status === 'absent') continue
      if (status === 'unavailable') { failures.push(labels[key]); continue }
      try { if (change(key,repair,repair)) changed++ }
      catch { failures.push(labels[key]) }
    }
    return {changed,failures}
  }
  return {inspect,change,repair:()=>all(true),remove:()=>all(false)}
}
module.exports = {shortcuts,folders,labels}
