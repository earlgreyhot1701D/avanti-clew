Approved: Block 12, all ten of your suggestions, with these changes.

FIRST: SYNC AND REPORT (before any code)
1. Run git checkout main, then git pull.
2. Confirm your HEAD is commit 6ddacdc, "Add Avanti Clew app icon". If it is not, stop and tell me.
3. Confirm the working tree is clean.
4. Run git branch -a and show me the output. Only main should exist. If you find any other local branch that is already merged into main, delete it. If you find one that is not merged, do not delete it. Tell me and stop.
5. Run git fetch --prune.
6. Read the new files so you know what you are working with: assets/avanti-clew.ico (16 to 256 px) and assets/avanti-clew-icon.png (1024 px). Use these as they are. Do not generate, redraw or edit an icon.
7. Run npm test and confirm everything passes before you change anything.

CHANGES TO YOUR PROPOSAL
1. Icon everywhere. Use assets/avanti-clew.ico for the desktop shortcut, the Start menu shortcut, the Startup shortcut, the tray icon and the window icon. Replace the in-memory tray artwork. Set the app user model ID so the taskbar shows Avanti Clew and its icon, not Electron.
2. One submenu. Put the launch items under a single "Launch options" submenu in both menus: Start with Windows, Desktop shortcut, Start menu shortcut, Remove launch shortcuts. The top-level menu stays short.
3. Repair automatically. On every launch, check any shortcuts Avanti owns. If they point to an old location, fix them quietly and show a brief notice. No separate Repair menu item.
4. Find folders through Windows. Get the Desktop, Start menu and Startup locations from Electron or Windows at runtime. Never hardcode my paths. My Desktop is on OneDrive, other people's is not.

KEEP FROM YOUR PROPOSAL
- Everything off by default. Nothing is created until I choose it.
- Single-instance lock: a second launch brings the existing tracker forward.
- Starts compact with the last project and position.
- Ownership check before changing or removing any shortcut.
- No registry, no Task Scheduler, no admin rights, no new dependencies, no runtime network.
- The app still never touches a tracked project.

README
Add a short "Launch it every day" section: turn on Start with Windows, add a shortcut, how to remove them, and what to do if you move or delete the folder. Add the icon at the top of the README.

WHEN DONE
Run npm test. Update avanti.json. Save this prompt as prompts/010-codex-everyday-launch.md. Commit and push to main. End your report with the output of git branch -a and git status, so I can see only main exists and the tree is clean. Then give me a manual checklist for the things you cannot test: sign out and back in, double-click the shortcut twice, move the folder and relaunch, remove everything.
