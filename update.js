'use strict'
// Standalone updater. The Electron application never imports this module.
const path = require('node:path')
const fs = require('node:fs')
const {execFileSync,spawn} = require('node:child_process')
const {isDeepStrictEqual} = require('node:util')
const repo = 'earlgreyhot1701D/avanti-clew'
const url = 'https://github.com/' + repo + '.git'

function git(...args) {
  return execFileSync('git',args,{encoding:'utf8',timeout:120000,windowsHide:true}).trim()
}

function verifyCheckout(run,root) {
  const top = run('rev-parse','--show-toplevel')
  if (path.resolve(top) !== path.resolve(root) || ![url,url.slice(0,-4),'git@github.com:'+repo+'.git'].includes(run('remote','get-url','origin'))) {
    throw Error('Use a clone of the official Avanti Clew repository.')
  }
  if (run('branch','--show-current') !== 'main') throw Error('Switch to main before updating.')
  if (run('status','--porcelain','--untracked-files=all')) throw Error('Local changes found. Commit or move them before updating.')
  return run('rev-parse','HEAD')
}

async function latest() {
  const response = await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{
    headers:{'User-Agent':'Avanti-Clew-manual-updater'},signal:AbortSignal.timeout(20000),redirect:'error'
  })
  if (!response.ok) throw Error('GitHub release lookup failed (HTTP ' + response.status + '). Try again later.')
  const release = await response.json()
  if (release.draft || release.prerelease) throw Error('No stable release found.')
  return release.tag_name
}

function dependencies(lock) {
  const value = JSON.parse(lock)
  delete value.version
  delete value.packages[''].version
  return value
}

function checkClosed() {
  const exe = path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  const active = execFileSync(exe,['-NoProfile','-NonInteractive','-Command',
    "if (Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $env:AVANTI_EXECUTABLE }) { 'running' }"],
    {windowsHide:true,encoding:'utf8',timeout:10000,env:{...process.env,AVANTI_EXECUTABLE:require('./launch-config').config().target}})
  if (active.trim()) throw Error('Quit Avanti Clew from the tray menu first. Hiding the window is not enough.')
}

function npm(command) {
  execFileSync(process.env.ComSpec || 'cmd.exe',['/d','/c','npm.cmd',command],{stdio:'inherit'})
}

function launch() {
  const {config,prepareTemp} = require('./launch-config')
  const app = config()
  prepareTemp(app.temp)
  const child = spawn(app.target,app.argv,{detached:true,stdio:'ignore'})
  child.on('error',error=>{console.error(error.message);process.exitCode=1})
  child.unref()
}

async function update({run=git,lookup=latest,closed=checkClosed,install=npm,start=launch,root=__dirname,exists=fs.existsSync}={}) {
  const original = verifyCheckout(run,root)
  closed()
  console.log('Checking the latest published Avanti Clew release...')
  const tag = await lookup()
  if (typeof tag !== 'string' || !/^v\d+\.\d+\.\d+$/.test(tag)) throw Error('Unexpected release name. Update cancelled.')
  run('fetch','--no-tags',url,'refs/tags/'+tag+':refs/tags/'+tag,'refs/heads/main:refs/remotes/origin/main')
  const target = run('rev-parse','refs/tags/'+tag+'^{commit}')
  if (run('merge-base',target,'origin/main') !== target || run('merge-base',original,target) !== original) {
    throw Error('This update is not a fast-forward on main. No local commits were replaced.')
  }
  const manifest = JSON.parse(run('show',target+':package.json'))
  if (manifest.name !== 'avanti-clew' || 'v'+manifest.version !== tag) throw Error('Release version mismatch.')
  const before = dependencies(run('show',original+':package-lock.json'))
  const after = dependencies(run('show',target+':package-lock.json'))
  const pending = path.join(root,'.cache','update-install-pending')
  const binary = path.join(root,'node_modules','electron','dist','electron.exe')
  const needsInstall = !isDeepStrictEqual(before,after) || !exists(binary) || exists(pending)
  closed()
  if (verifyCheckout(run,root) !== original) throw Error('Checkout changed during the update. Please retry.')
  if (needsInstall) {
    fs.mkdirSync(path.dirname(pending),{recursive:true})
    fs.writeFileSync(pending,tag)
  }
  if (original !== target) {
    console.log('Updating to '+tag+'...')
    run('merge','--ff-only','--no-overwrite-ignore',target)
  } else console.log('Already at '+tag+'.')
  if (needsInstall) {
    install('ci')
    fs.unlinkSync(pending)
  }
  console.log('Checking the installation...')
  install('test')
  console.log('Starting Avanti Clew '+tag)
  start()
}

if (require.main === module) {
  process.chdir(__dirname)
  update().catch(error=>{
    console.error(error.message)
    console.error('Avanti Clew was not restarted. If files already updated, fix the reported problem and retry.')
    process.exitCode=1
  })
}
module.exports = {update,dependencies,verifyCheckout}
