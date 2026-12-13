const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const {config} = require('./launch-config')

test('npm and Windows launch the same checkout, profile and offline switches',()=>{
  const root = path.resolve('Example folder','Avanti Clew')
  const launch = config(root)
  assert.equal(launch.target,path.join(root,'node_modules','electron','dist','electron.exe'))
  assert.deepEqual(launch.argv,['--user-data-dir='+path.join(root,'.local-data'),
    '--disable-background-networking','--disable-component-update',root])
  assert.equal(launch.args,launch.argv.map(value=>'"'+value+'"').join(' '))
  assert.equal(launch.details.relaunchCommand,'"'+launch.target+'" '+launch.args)
  assert.equal(launch.details.appIconPath,path.join(root,'assets','avanti-clew.ico'))
  assert.equal(launch.details.appId,launch.appId)
  assert.equal(launch.temp,path.join(root,'.local-data','temp'))
})

test('relocation regenerates all paths but keeps the app identity',()=>{
  const before = config(path.resolve('Old location'))
  const after = config(path.resolve('New location'))
  assert.equal(before.appId,after.appId)
  for (const value of [after.target,after.icon,after.args,after.details.relaunchCommand]) {
    assert.ok(value.includes(after.root))
    assert.ok(!value.includes(before.root))
  }
})
