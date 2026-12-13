const {spawnSync} = require('node:child_process')
const {config,prepareTemp} = require('./launch-config')
const launch = config()
prepareTemp(launch.temp)
const result = spawnSync(launch.target,launch.argv,{stdio:'inherit'})
if (result.error) console.error('Cannot start Electron. Complete the installation in README.md.')
process.exitCode = result.status ?? 1
