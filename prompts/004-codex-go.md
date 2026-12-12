go.

All of your recommendations are approved. Build them in:

1. Block 0: add a node --test script and a real smoke test against the sample status.json. Add .gitignore before installing anything.
2. Outside-repo rule: build artifacts and caches stay inside the repo. The running app may store its own preferences (window position, chosen file path) in Windows app data. Nothing else outside the repo.
3. Network rule: the ban applies to the app at runtime. You may use the network for npm install electron and for git pushes to origin main. Nothing else.
4. File watching: watch the parent folder, debounce, bounded retries.
5. Frameless window: add a small close control and a dedicated drag region.
6. Saved position: require enough overlap with a connected display, recenter if not.
7. Timestamps: validate structure, timezone and real calendar dates explicitly.
8. Replace the hardcoded percentage in HTML and CSS with calculated values. Keep the styling.

Your additional implementation decisions are also approved as written, including that the kickoff prompt supersedes the old pause-after-every-block rule.

Save this message as prompts/004-codex-go.md in Block 0.

Run Blocks 0 to 6. Stop only on a stop condition. End with the final report and my manual checklist.
