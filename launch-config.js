'use strict'
const path = require('node:path')
const fs = require('node:fs')

function config(root = __dirname) {
  const profile = path.join(root,'.local-data')
  const target = path.join(root,'node_modules','electron','dist','electron.exe')
  const icon = path.join(root,'assets','avanti-clew.ico')
  const appId = 'ClewLabs.AvantiClew'
  const argv = ['--user-data-dir=' + profile,'--disable-background-networking','--disable-component-update',root]
  // These arguments contain only fixed switches and absolute Windows paths.
  const args = argv.map(arg => '"' + arg + '"').join(' ')
  return {root,profile,temp:path.join(profile,'temp'),target,icon,appId,argv,args,
    details:{appId,appIconPath:icon,appIconIndex:0,relaunchDisplayName:'Avanti Clew',
      relaunchCommand:'"' + target + '" ' + args}}
}

function prepareTemp(temp) {
  try {
    fs.mkdirSync(temp,{recursive:true})
    process.env.TEMP = process.env.TMP = temp
  } catch (error) { throw Error('Cannot prepare local temporary storage. ' + error.message) }
}

module.exports = {config,prepareTemp}
