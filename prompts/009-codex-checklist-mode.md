Block 11: checklist mode. Make Avanti Clew plug and play for projects that already keep a markdown checklist.

If anything below conflicts with the existing code, or you see a better mapping, say so in one reply and stop. Otherwise build.

GOAL
I click Choose project and it works. No starter command, no pasted instructions, no new file in my project.

LOOKUP ORDER (root of the chosen folder, fixed list, no scanning)
1. avanti.json. If present it always wins and nothing below applies.
2. docs/CHECKLIST.md
3. CHECKLIST.md
4. docs/TASKS.md
5. TASKS.md
6. TODO.md
If none exist, show the existing "No avanti.json found" screen, and mention the checklist file names too.

PARSING (new file checklist-parser.js, pure function, fully tested)
- "- [x]" or "- [X]" is done. "- [ ]" is not done. Nested items count the same.
- "## " headings group items into phases. Ignore any section that has no checkboxes.
- Ignore plain bullets, text, and anything inside code fences.
- Handle CRLF line endings and a BOM.
- If the file has no "## " headings, treat it as one phase named after the file.
- Limits: skip files over 1 MB and show a plain message. Treat all text as untrusted.
- Plug it in where status-reader.js has the stub "adapt other status formats before validation".

DISPLAY IN CHECKLIST MODE
- Percent is checked items divided by all items. Show "22 OF 49 ITEMS".
- Each phase is one segment: done when every item is checked, partly filled when some are, planned when none are. More than one partly filled phase is normal here. Do not show the ambiguity warning.
- Compact bar shows "NEXT · <first unchecked item>". Do not show NOW or LAST DONE, because a checklist cannot know them.
- Expanded view lists each phase with its count, such as "Phase 0: Set up · 12/13", and the next three unchecked items.
- Long text is shortened with an ellipsis and shown in full on hover. Never reject a checklist line for length.
- Blocked and failed QA do not exist in this mode. Do not fake them.
- Show a small label: "CHECKLIST MODE · docs/CHECKLIST.md".
- A checklist has no timestamp, so use the file's modified time, labeled "file changed 2 hours ago". Same 24 hour STALE rule.
- TRACKING OK line reads: "TRACKING OK · <folder> · 49 items in 8 phases · file changed 2 hours ago".

COMMANDS AND DOCS
- npm run check works in checklist mode: say which file it found, items per phase, total and percent.
- Update the setup screen, the "?" help and the README: step one is now just "Click Choose project". Explain that Avanti reads avanti.json if it exists, otherwise your checklist.
- README, "What Avanti Clew does not do": checklist mode only knows done and not done. Use avanti.json for in progress, blocked and failed QA.
- No em dashes in copy, docs or step names. Replace the existing ones in avanti.json and README.

ACCEPTANCE CHECK
Use github.com/earlgreyhot1701D/not-quite at commit d894104 as the real-world case. Its docs/CHECKLIST.md must read as 22 of 49 items, 44.9%, 8 phases. The "Proposed lines" section has bullets but no checkboxes and must be ignored. Add a trimmed copy of that structure as a test fixture.

STUB ONLY
- .kiro spec task files and other folders
- A picker when a project has more than one checklist

NEVER
Never create, edit or delete anything in the chosen project. No network. No new dependencies.

RULES
One file, one job. textContent. try/catch on every read. Tests for new logic. Do not restyle anything else.

WHEN DONE
Run npm test. Update avanti.json. Save this prompt as prompts/009-codex-checklist-mode.md. Commit and push. Tell me what changed and what you could not check by eye.
