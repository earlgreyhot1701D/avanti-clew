'use strict'
const fs = require('node:fs')
const path = require('node:path')

module.exports = async function about(dialog,win,icon) {
  const title = 'About Avanti Clew'
  const message = 'Avanti Clew ' + require('./package.json').version
  const {response} = await dialog.showMessageBox(win,{
    title,icon,message,detail:'Clew Labs · Local project tracking',
    buttons:["What’s new",'Update instructions','Close'],cancelId:2,defaultId:2
  })
  if (response === 2) return
  let detail = 'Choose Quit Avanti Clew from the menu. In the Avanti Clew folder, double-click Update Avanti Clew.cmd. It checks GitHub, runs tests and reopens the app. Save local edits first. See README.md for manual setup.'
  if (response === 0) {
    try { detail = fs.readFileSync(path.join(__dirname,'CHANGELOG.md'),'utf8').split(/^## /m)[1].trim() }
    catch { detail = 'Could not read CHANGELOG.md.' }
  }
  await dialog.showMessageBox(win,{title,icon,message,detail,buttons:['OK']})
}
