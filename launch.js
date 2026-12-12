const path = require('node:path')
const fs = require('node:fs')
const {spawnSync} = require('node:child_process')
const profile = path.join(__dirname,'.local-data')
const temp = path.join(profile,'temp')
fs.mkdirSync(temp,{recursive:true})
const result = spawnSync(path.join(__dirname,'node_modules/electron/dist/electron.exe'),
  ['--user-data-dir=' + profile,'--disable-background-networking','--disable-component-update',__dirname],
  {stdio:'inherit',env:{...process.env,TMP:temp,TEMP:temp}})
if (result.error) console.error('Cannot start Electron. Complete the installation in README.md.')
process.exitCode = result.status ?? 1
