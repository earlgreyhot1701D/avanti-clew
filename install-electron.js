// Electron 45 defers its binary download. Finish it at install time, never at app launch.
const path = require('node:path')
const fs = require('node:fs')
const {spawnSync} = require('node:child_process')
const cache = path.join(__dirname,'.cache')
const temp = path.join(cache,'tmp')
fs.mkdirSync(temp,{recursive:true})
const result = spawnSync(process.execPath,[path.join(__dirname,'node_modules/electron/install.js')],{
  stdio:'inherit',
  env:{...process.env,TEMP:temp,TMP:temp,electron_config_cache:path.join(cache,'electron')}
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
