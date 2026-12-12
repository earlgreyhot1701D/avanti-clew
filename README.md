# Avanti Clew

A small, always-on-top Windows status viewer. Run **npm start** in this checkout. Drag the header, use **Choose file** to open a local JSON file, and close with **×**. Use Alt+F4 if needed.

The default sample is status.json. Its project name is Mission Tracker, with three of eight steps done (37.5%). Choose build-status.json to see the seven development blocks. The viewer never updates either file. A separate producer owns the status data.

## Installation on a fresh Windows checkout

Tested with Node.js 24.11.1 and npm 11.6.2. Electron is the only direct dependency. Both npm ls electron and the installed Windows executable confirmed [Electron 45.7.0](https://releases.electronjs.org/release/v45.7.0), released December 9, 2026. Major 45 was one of the [three stable lines](https://releases.electronjs.org/) on December 12, 2026.

In PowerShell from the repo root, install the locked packages and Electron binary once. The launcher uses the installed executable directly and never downloads it.

```powershell
New-Item -ItemType Directory -Force .cache/tmp | Out-Null
$env:TEMP = $env:TMP = Join-Path $PWD '.cache/tmp'
$env:electron_config_cache = Join-Path $PWD '.cache/electron'
npm ci
node node_modules/electron/install.js
npm test
npm start
```

## Contract

Required root fields: projectName (nonblank string <=120 characters), lastUpdated (valid ISO 8601 timestamp with timezone), steps (nonempty ordered array). Each step requires id (unique positive integer), name (nonblank string <=160 characters), state (planned, in_progress, done, blocked, failed_qa). Unknown fields are rejected. Last done is the last done step in array order; current is the sole in_progress step, or explicit none/ambiguity; next is the first unfinished step after current in array order, including blockers. With no unique current, next is the first unfinished step only when no step is in progress; otherwise report ambiguity. No remaining steps means mission complete. No inferred timestamps.

Use a timestamp such as 2026-12-12T14:30:00-08:00 or 2026-12-12T22:30:00Z. The validator checks calendar dates and accepts minute or second precision, optional fractional seconds and Z or numeric offsets. IDs must be safe JavaScript integers. Percentage is calculated from the count of done steps divided by the total. The display rounds to four decimal places at most.

## Operation and security

The main process watches the parent folder with a 100 ms debounce and tries up to four reads. If the folder cannot be watched it retries every two seconds. A missing or invalid file replaces the display with a message until corrected. A file change or new selection supersedes outstanding reads.

Use a local disk, outside the app's preferences directory. Avoid mapped network drives and links to remote locations. The app saves the window position and chosen path in %APPDATA%\Avanti Clew\preferences.json. The launcher directs Chromium's profile and temporary files to .local-data in the checkout. Install caches are under .cache. These directories and node_modules are ignored by Git.

The sandboxed renderer has context isolation, no Node integration, a restrictive Content Security Policy and a bridge for choosing a file, receiving status and closing. The session permits only the local interface files. The main process validates JSON before sending it to the renderer. The app has no telemetry, accounts or update service.

## Verification

Run npm test for the node:test suite. For a desktop check, confirm the sample colors, drag and reopen the window, and choose a disposable copy of status.json. Try malformed JSON, multiple active steps, zero and full completion. Restore the valid file and confirm recovery. Disconnect a secondary display after saving the window there and verify the header is reachable on restart.
