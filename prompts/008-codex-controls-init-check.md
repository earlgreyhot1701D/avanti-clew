Block 10: controls, starter script, and tracking check.

RIGHT-CLICK MENU (on the compact bar and the expanded console)
- Refresh now: re-read avanti.json immediately
- Choose project
- View demo
- Help: the three connect steps
- Hide: tuck the tracker away without quitting
- Quit Avanti Clew

SYSTEM TRAY
- Add a tray icon so I can bring the tracker back after Hide, and quit from there too.
- Tray menu: Show or Hide, Refresh now, Quit.
- You may add one small icon file to the repo for this. Original artwork only, simple shape.

BEHAVIOR
- The existing close control in the expanded view now collapses to the compact bar instead of closing the app. Quit is only in the menus, so I never close it by accident.
- Refresh shows a brief visual confirmation so I know it worked.
- Use a native menu. Right-click must not start a drag or toggle expand.

STARTER SCRIPT (separate from the app)
- Add a command: npm run init -- <path to project folder>
- It creates a starter avanti.json in that folder with the folder name as projectName, the current time, and three placeholder steps marked planned.
- If avanti.json already exists, it stops and changes nothing. It never overwrites.
- It prints what it created and the next step: paste AGENT-INSTRUCTIONS.md into your agent so it replaces the placeholders with the real plan.
- The tracker app itself still never creates, edits or deletes anything in a project. Only this command does, and only when I run it.

TRACKING CHECK
- Add a command: npm run check -- <path to project folder>
- It uses the same validator as the app and prints PASS or FAIL in plain words:
  - avanti.json found
  - format valid
  - number of steps, and how many in each state
  - no more than one step in progress
  - lastUpdated is not in the future, and how long ago it was
  - a warning if placeholder steps from the starter are still there
- In the app, when a project connects and validates, show a small confirmation in the expanded view: "TRACKING OK · <folder> · 8 steps · updated 2 minutes ago". If something is off, show what in the same spot.
- README: add both commands to the "Use Avanti Clew with your own project" section. In "What Avanti Clew does not do", say plainly that the check confirms the file is valid and fresh, not that the work is truly done.

RULES
Read only app, no network, no new dependencies, textContent, try/catch on every read and write, tests for new logic including the two commands, do not restyle anything else.

WHEN DONE
Run npm test. Update avanti.json. Save this prompt as prompts/008-codex-controls-init-check.md. Commit and push. Tell me what changed and what you could not check by eye.
