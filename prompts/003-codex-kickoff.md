You are working in the avanti-clew repo. Read everything before you do anything.

PHASE 1: READ-ONLY PRE-CHECK. Change nothing.
1. Read every file in the repo, including prompts/.
2. Give me a short summary of what exists and what is missing.
3. Check the official Electron releases page yourself for the latest stable version and release date. Do not trust the number in README.md.
4. List your own suggestions and anything in the plan you think is wrong or risky.
5. STOP and wait for me to say "go".

PHASE 2: BUILD. Only after I say "go". Run Blocks 0 to 6 in order without stopping, unless a stop condition below is hit.

WHAT THIS IS
Avanti Clew: a small always-on-top Windows desktop window that reads one status file and shows build progress. Read only. It observes, it never orchestrates.

BLOCKS
0. Housekeeping. Rename "Mission Tracker" to "Avanti Clew" in package.json (name: avanti-clew), index.html and README.md. Save this prompt as prompts/003-codex-kickoff.md. Create build-status.json in the same format as status.json, listing Blocks 0 to 6 as steps. Update it after every block.
1. Already done: static mock in index.html and styles.css. Keep the layout and colors.
2. status-validator.js, progress.js, renderer.js, plus tests. Follow the contract in README.md exactly. Percent is done steps divided by total steps, counted, never stored.
3. Electron window: main.js, preload.js, window-state.js. Frameless, always on top, draggable, about 400px wide, remembers position, and checks the saved position is on a visible screen.
4. status-reader.js and a native "choose file" option. Remember the chosen path in app preferences only. Watch the folder, debounce changes, retry a half-written file.
5. Error states: missing file, malformed JSON, failed validation, more than one step in progress, no steps done, all steps done. Never a blank window.
6. Security review, full test run, README update with the Electron version actually installed.

GATE AFTER EVERY BLOCK
Run npm test. If it passes: update build-status.json, commit with a clear message, push to origin main, move on. If it fails: fix and rerun once. If it fails again, STOP.

STUB ONLY (comment stubs with notes, do not build)
- Project switcher for multiple status files
- Sound or flash when a step completes
- Reading other status file formats

NEVER
- Never write to the status file being watched
- No network calls, telemetry, accounts or auto-update
- No dependencies besides Electron. Tests use node:test.

RULES
- One file, one responsibility. No god files.
- textContent, not innerHTML. No eval().
- contextIsolation on, nodeIntegration off, sandbox on. Keep the Content Security Policy. Preload exposes only the few functions the page needs.
- Treat the status file as untrusted input. Validate before rendering.
- try/catch on every file read, with a real error state shown.
- Do not refactor or restyle anything I did not ask for.

STOP CONDITIONS
- A block fails its tests twice
- You need a new dependency
- Two requirements conflict
- You would need to touch anything outside this repo

FINAL REPORT
A table of Blocks 0 to 6 with PASS or FAIL. A plain list of what you could not test yourself, such as how the window looks and whether it stays on top. Then a short manual checklist I can run on my desktop.
