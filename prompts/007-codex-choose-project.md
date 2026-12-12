Block 9: make Avanti Clew work with any project, and make it clear and trustworthy for a developer seeing it for the first time.

THE STANDARD
Every project that wants tracking has one file in its root folder named avanti.json. Same format and validation as today. Rename this repo's build-status.json to avanti.json so we use our own standard.

CHOOSE PROJECT
- Replace "Choose file" with "Choose project". It opens a folder picker.
- Avanti looks for avanti.json in the root of that folder, watches it, and remembers the folder.
- Show the chosen folder name somewhere small in the expanded view so I always know what I am watching.

FIRST LAUNCH (nothing chosen yet)
- Do not show sample data. Show a short setup screen in plain words:
  1. Add an avanti.json file to your project folder.
  2. Click Choose project and pick that folder.
  3. Your agent keeps the file updated. The bar moves on its own.
- Include a "View demo" option that loads the sample with the SAMPLE DATA tag.

FOLDER HAS NO avanti.json
- Say so plainly and name the folder: "No avanti.json found in <folder>."
- Show a starter template with a Copy button.
- Show a second Copy button for the agent instruction below.
- Offer "Choose a different project".

FILE IS THERE BUT INVALID
- Say which field is wrong in plain words, for example: step 3 has state "complete", allowed states are planned, in_progress, done, blocked, failed_qa.

HELP IN THE APP
- Add a small "?" control in the expanded view that shows the three connect steps again, so help is always one click away.

TRUST
- Staleness: show how long ago the file was last updated in plain words ("updated 2 hours ago"). If it is older than 24 hours, show it in amber with the label STALE. Use the lastUpdated value from the file, not the file system time.

AGENT INSTRUCTION (write this as AGENT-INSTRUCTIONS.md and use it for the Copy button)
A short block I can paste into any coding agent's rules file. It must tell the agent to:
- Create avanti.json in the project root from the project's existing plan or status notes.
- Use the exact format and the five allowed states. No extra fields.
- Update the file after every block or unit of work, and set lastUpdated to the current time in ISO 8601 with timezone.
- Mark a step blocked or failed_qa when that is true, not just done or not done.

README REWRITE
Rewrite README.md for a developer seeing this repo for the first time. Keep it short. In this order:
1. One sentence on what Avanti Clew is, then a screenshot placeholder for the compact bar and the expanded view.
2. Run it: clone, npm install, npm start. State the Node and Electron versions actually used.
3. Use Avanti Clew with your own project: three steps, no jargon, same wording as the first-launch screen.
4. How it works, in one short paragraph: it watches one avanti.json file, counts the steps marked done, and redraws when the file changes. Nothing else.
5. The avanti.json format: a small table of fields and the five states, plus the example.
6. Keeping it updated: point to AGENT-INSTRUCTIONS.md.
7. What Avanti Clew does not do: it reports what avanti.json says. It does not verify that work was done, run tests, or read your code. It never writes to your project and never uses the network.
8. How it was built: link to the prompts folder.

Move the old build notes and block history into docs/BUILD-NOTES.md. Do not delete them.

OTHER DOCS
- Add avanti.example.json.

STUB ONLY
- Recent projects list and project switcher
- Reading other status file formats
- Finding avanti.json in subfolders
- An optional per-step evidence field (commit hash or test result)

NEVER
- Avanti never creates, edits or deletes any file in the user's project. Copy buttons write to the clipboard only.
- No network, no new dependencies.

RULES
textContent, try/catch on every read, tests for new logic, do not restyle anything else.

WHEN DONE
Run npm test. Update avanti.json. Save this prompt as prompts/007-codex-choose-project.md. Commit and push. Tell me what changed and what you could not check by eye.
