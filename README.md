<img src="assets/avanti-clew-icon.png" alt="Avanti Clew" width="96">

# Avanti Clew

Avanti Clew is a small, always-on-top Windows app that shows progress reported by your project.

> Screenshot placeholder · compact bar
>
> Screenshot placeholder · expanded view

## Run it

Tested with Node.js 24.11.1 and Electron 45.7.0. In PowerShell, run

```powershell
git clone https://github.com/earlgreyhot1701D/avanti-clew.git
cd avanti-clew
npm install
npm start
```

## Launch it every day

After the first launch, right-click the bar or tray icon and open **Launch options**. Turn on **Start with Windows** to launch when you sign in, or select **Desktop shortcut** or **Start menu shortcut**. All three are off by default. Launching again brings your existing window forward.

Uncheck an option to remove it, or choose **Remove launch shortcuts** to remove all three. These shortcuts use the installed Electron executable in this checkout. Only enable startup for a checkout you trust.

Before moving the folder, quit Avanti Clew. Run `npm start` once in its new location to repair existing shortcuts. Run `npm install` first if dependencies are missing. Before deleting the folder, remove the shortcuts and quit. If you already deleted it, remove only the Avanti Clew shortcuts from your Desktop and the folders opened by typing `shell:programs` and `shell:startup` in Win+R. For a full reset, remove `%APPDATA%\Avanti Clew\preferences.json` after quitting.

## Use Avanti Clew with your own project

1. Click Choose project.
2. Pick your project folder.
3. Avanti reads avanti.json if it exists. Otherwise it watches your Markdown checklist.

No setup is needed for an existing checklist. Avanti uses the first file present in this order, without scanning other folders.

1. `avanti.json`
2. `docs/CHECKLIST.md`
3. `CHECKLIST.md`
4. `docs/TASKS.md`
5. `TASKS.md`
6. `TODO.md`

An invalid higher-priority file shows an error. Correct it to resume tracking. In checklist mode, **check** reports the selected path, checked items per phase, total and percent.

From the Avanti Clew checkout, substitute your project folder below. Skip **init** if you already have a checklist or JSON file.

```powershell
npm run init -- "C:\projects\my project"
npm run check -- "C:\projects\my project"
```

**init** creates three planned placeholders and refuses to overwrite an existing file. For JSON, **check** counts each state and flags multiple active steps, future timestamps and updates older than 24 hours. Leftover placeholders produce a warning.

Right-click anywhere for refresh, project selection, demo, help, hide or quit. The × collapses the console. Click the tray icon to restore it or right-click the icon to quit.

Click the bar to expand it. Use **?** for setup help or **View demo** to try sample data.

## How it works

Avanti redraws when the file changes. For JSON it counts steps marked `done`. For Markdown it divides checked items (`- [x]` or `- [X]`) by all checkboxes, including unchecked `- [ ]` and nested items. Each `## ` heading with items gets one segment. Checkboxes before the first heading or without headings use the filename. Plain bullets and fenced code are ignored.

Checklists up to 1 MB are supported. The next three unchecked items follow file order. File modification time supplies the age, with **STALE** after 24 hours.

## The avanti.json format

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

For JSON projects, paste [AGENT-INSTRUCTIONS.md](AGENT-INSTRUCTIONS.md) into your coding agent’s rules file.

## What Avanti Clew does not do

Checklist mode only knows done and not done. Use `avanti.json` for in progress, blocked and failed QA.

The check confirms that the file is valid and fresh. It cannot confirm that the work is truly done. Only the separate init command creates a starter file.

The viewer reports what `avanti.json` says. It does not verify that work was done, run tests, or read your code. The viewer never writes to your project and never uses the network.

## How it was built

Browse the [prompts](prompts/) and [archived build notes](docs/BUILD-NOTES.md).
