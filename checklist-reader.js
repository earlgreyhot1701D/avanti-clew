'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const {parseChecklist,limit} = require('./checklist-parser')

module.exports = async function readChecklist(root,{name,file}) {
  let handle
  const large = {error:name + ' is over 1 MB. Choose a smaller checklist.'}
  try {
    handle = await fs.open(file,'r')
    const info = await handle.stat()
    if (info.size > limit) return large
    // Cap the read even if a producer appends during the read.
    const buffer = Buffer.alloc(info.size + 1)
    let bytes = 0
    while (bytes < buffer.length) {
      const {bytesRead} = await handle.read(buffer,bytes,buffer.length-bytes)
      if (!bytesRead) break
      bytes += bytesRead
    }
    if (bytes > limit) return large
    if (bytes !== info.size) return {error:name + ' changed while reading. Refresh to retry.'}
    const stats = parseChecklist(buffer.toString('utf8',0,bytes),name)
    const data = {projectName:path.basename(root) || root, checklist:name, modified:info.mtime.toISOString()}
    return {data,stats}
  } catch (error) {
    return {error:name + ': ' + (error.code ? 'Cannot read checklist.' : error.message)}
  } finally {
    if (handle) {
      try { await handle.close() } catch { /* Nothing to write or flush. */ }
    }
  }
}
