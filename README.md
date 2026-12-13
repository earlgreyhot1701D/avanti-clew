<img src="https://raw.githubusercontent.com/earlgreyhot1701D/avanti-clew/main/assets/avanti-clew-icon.png" alt="Avanti Clew" width="96">

# Avanti Clew

**Version 1.1.0** · [What changed](CHANGELOG.md) · [How to update](#update-avanti-clew)

Avanti Clew is a small, always-on-top Windows app that shows your project’s progress.

> **What your project needs**
>
> One file. Either a Markdown checklist with checkboxes, or an `avanti.json`. If your project already has a `CHECKLIST.md`, `TASKS.md` or `TODO.md`, you are done.
>
> Put any of these files in the project root. Avanti also accepts `docs/CHECKLIST.md` and `docs/TASKS.md`. A root `avanti.json` always wins.

![Avanti Clew tracking a project. A small bar shows the project name, 44.9 percent and the next unchecked item. A click opens the full view with a ring gauge, the next three items and eight phases with counts. Two checkboxes get ticked and the percent climbs to 49. A second click collapses it back to the small bar.](https://raw.githubusercontent.com/earlgreyhot1701D/avanti-clew/main/assets/article/avanti-clew-demo.gif)

*Earlier version showing the small bar, then the expanded view. Rendered from the app's own interface files with a real project checklist, not a screen recording.*

### No checklist yet?

It takes about 30 seconds. Create `CHECKLIST.md` in your project root. Paste this example and edit the lines to match your plan.

```markdown
# My project
## Phase 1: Setup
- [x] Create the repo
- [x] Write the plan
## Phase 2: Build
- [ ] First feature
- [ ] Tests
```

Avanti shows **2 of 4 items, 50%, two phases, FIRST OPEN · First feature**.

| Feature | Markdown checklist | `avanti.json` |
| --- | --- | --- |
| Setup needed | None if you already have a supported checklist | Add one JSON file in the project root |
| Shows NEXT | Yes, after an observed completion | Yes, in the expanded view |
| Shows NOW | No | Yes, when one step is in progress |
| Blocked and failed QA | No | Yes, with labels and counts |
| Who updates it | You or your agent check off items | You or your agent update states and time |

## Run it

Install Node.js and Git on Windows. Open PowerShell and run these commands.

```powershell
git clone https://github.com/earlgreyhot1701D/avanti-clew.git
cd avanti-clew
npm ci
npm start
```

Tested with Node.js 24.11.1 and Electron 45.7.0. The install command uses the locked dependencies and downloads Electron.

## Update Avanti Clew

Check your version under **About Avanti Clew** in the tray or right-click menu. Read the [release notes](CHANGELOG.md).

1. Choose **Quit Avanti Clew**. The × button only collapses the bar.
2. Open the **Avanti Clew** folder in File Explorer, separate from the project you track.
3. Double-click **Update Avanti Clew.cmd**. Keep the window open while it checks GitHub and runs the tests.
4. After Avanti reopens, check **About Avanti Clew** for the new version.

The standalone updater needs Git, Node.js and internet access. It uses the latest stable GitHub release. It stops on local changes, a different branch or a history conflict. It installs dependencies only when needed. If a test fails after the files change, the app stays closed. Read the error, fix the problem and retry. The tracker never checks for updates in the background.

**No updater yet?** Quit the app. In PowerShell, open your original Avanti Clew Git clone. Check that you are on a clean `main` branch with `git status`. Then run this once.

```powershell
git pull --ff-only
npm ci
npm start
```

For a ZIP download, follow **Run it** in a new folder to get a Git clone. Keep your original folder until the new copy works. Your preferences stay in Windows AppData.

## Use it with your project

1. Click **Choose project**. If you see only the bar, click it to expand.
2. Pick the folder that contains your project. If your checklist is in `docs`, pick the folder above `docs`.
3. Check the folder name in the expanded view. In checklist mode, Avanti also shows the file path.
4. Check off an item and save the file. The bar updates on its own.

Click **?** for setup help or **View demo** to see sample data. Right-click the bar to refresh, switch projects, hide or quit. The × collapses the console. Click the tray icon to restore a hidden window.

### Optional commands

Run these from the Avanti Clew folder. Replace the example path with your project folder.

**Check tracking** without changing any files.

```powershell
npm run check -- "C:\projects\my project"
```

For a checklist, you’ll see the file path, counts by phase, total and percent. For JSON, you’ll see the count in each state and warnings about leftover placeholders. The check flags stale or future dates and multiple steps in progress.

**Create a starter JSON file** only if you want the advanced option. Skip this for checklist mode.

```powershell
npm run init -- "C:\projects\my project"
```

This creates three planned steps. Replace them with your own. The command never overwrites an existing `avanti.json`.

### If it does not work

- **No file found:** Check the filename and folder against the [lookup order](#how-it-works).
- **File found but no items:** Add a line like `- [ ] First feature` outside a code block and save.
- **STALE:** Check that the plan is current. Save checklist changes or update `lastUpdated` when you update JSON.
- **Wrong project showing:** Click **Choose project** and select the correct project root.

## Launch it every day

Right-click the bar or tray icon and open **Launch options**. Turn on **Start with Windows** to launch when you sign in. You can also add a **Desktop shortcut** or **Start menu shortcut**. All three are off by default. Launching again brings the existing window forward.

- **Remove shortcuts:** Uncheck one option or choose **Remove launch shortcuts**.
- **Move Avanti Clew:** Quit first. Run `npm start` once in the new folder to repair shortcuts. Run `npm ci` first if dependencies are missing.
- **Delete Avanti Clew:** Remove the shortcuts and quit before deleting the folder. If you already deleted it, remove only Avanti Clew shortcuts from your Desktop, `shell:programs` and `shell:startup`. Open the last two locations with **Win+R**.
- **Reset preferences:** After quitting, remove `%APPDATA%\Avanti Clew\preferences.json`.

Shortcuts run the copy of Avanti Clew in your local folder. Enable startup only for a copy you trust.

## How it works

Avanti watches the first file it finds in this order. It checks only these paths. If that file is invalid, Avanti shows the error.

1. `avanti.json`
2. `docs/CHECKLIST.md`
3. `CHECKLIST.md`
4. `docs/TASKS.md`
5. `TASKS.md`
6. `TODO.md`

**Checklist mode** counts checked items (`- [x]` or `- [X]`) and divides by all items, including `- [ ]`. Nested items count too. Each `##` heading with checkboxes gets one segment. Items before the first heading use the filename as their phase. Plain bullets and fenced code are ignored.

### Why the next item changes

- **FIRST OPEN** shows the first unchecked line when Avanti has no history.
- **JUST DONE** shows an item Avanti saw you check off. After a minute, or on restart, it reads **LAST OBSERVED**.
- **NEXT** starts after that item and wraps around at the end. The expanded view shows up to three suggestions.
- **EARLIER OPEN** counts skipped items. Expand this list to review them.

If you check several items in one save, Avanti uses the last one in file order. It cannot tell the order you clicked them in. It remembers a fingerprint of your place in preferences for each checklist on this PC. If the remembered item disappears or is unchecked, Avanti falls back to **FIRST OPEN**.

**Try it:** Leave an early item open. Check a later item with another unchecked item below it. Save. The bar should point to the item below and count the earlier one.

 Checklists can be up to 1 MB.

**JSON mode** divides steps marked `done` by all steps. **STALE** appears after 24 hours. Avanti uses the checklist’s last change time or the JSON file’s `lastUpdated` value.

## avanti.json format (advanced option)

Use only these fields. Save [the example](avanti.example.json) as `avanti.json` at the top of your project folder.

| Field | What to enter |
| --- | --- |
| `projectName` | Nonblank text, up to 120 characters |
| `lastUpdated` | ISO 8601 date and time with a timezone. Updates older than 24 hours show **STALE**. |
| `steps` | An ordered list with at least one step |
| `steps[].id` | A unique positive safe integer |
| `steps[].name` | Nonblank text, up to 160 characters |
| `steps[].state` | `planned`, `in_progress`, `done`, `blocked`, or `failed_qa` |

```json
{
  "projectName": "My project",
  "lastUpdated": "2026-12-12T14:30:00-08:00",
  "steps": [
    {
      "id": 1,
      "name": "Plan the work",
      "state": "done"
    },
    {
      "id": 2,
      "name": "Build the first feature",
      "state": "in_progress"
    },
    {
      "id": 3,
      "name": "Test the feature",
      "state": "planned"
    }
  ]
}
```

## Keeping it updated

For a checklist, change `- [ ]` to `- [x]` as you finish each item. Save the file.

For JSON, update the step states and `lastUpdated` after each unit of work. To have your coding agent do this, paste [AGENT-INSTRUCTIONS.md](AGENT-INSTRUCTIONS.md) into its rules file.

## What it does not do

Checklist mode only knows done and not done. Use `avanti.json` for in progress, blocked and failed QA.

Avanti reports what the file says. It does not read your code, run tests or verify that the work is done. The check only confirms that the file is valid and fresh.

The viewer never writes to your project or uses the network. Only the separate `init` command creates a starter file.

## How it was built

Browse the [prompts](prompts/) and [archived build notes](docs/BUILD-NOTES.md).
