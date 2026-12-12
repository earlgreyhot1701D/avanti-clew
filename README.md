# Avanti Clew

Avanti Clew is a small, always-on-top Windows app that shows progress reported by your project.

> Screenshot placeholder — compact bar
>
> Screenshot placeholder — expanded view

## Run it

Tested with Node.js 24.11.1 and Electron 45.7.0. In PowerShell, run

```powershell
git clone https://github.com/earlgreyhot1701D/avanti-clew.git
cd avanti-clew
npm install
npm start
```

## Use Avanti Clew with your own project

1. Add an avanti.json file to your project folder.
2. Click Choose project and pick that folder.
3. Your agent keeps the file updated. The bar moves on its own.

Click the bar to expand it. Use **?** for setup help or **View demo** to try sample data.

## How it works

Avanti Clew watches one `avanti.json` file, counts the steps marked `done`, and redraws when the file changes.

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

Paste [AGENT-INSTRUCTIONS.md](AGENT-INSTRUCTIONS.md) into your coding agent’s rules file.

## What Avanti Clew does not do

It reports what `avanti.json` says. It does not verify that work was done, run tests, or read your code. The viewer never writes to your project and never uses the network.

## How it was built

Browse the [prompts](prompts/) and [archived build notes](docs/BUILD-NOTES.md).
