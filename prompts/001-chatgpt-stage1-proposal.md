# Prompt 001: Stage 1 proposal (sent to ChatGPT, 2026-12-12)

You are helping me build a small desktop progress tracker. Think pizza tracker, but styled like an original starship bridge console.

STAGE 1 ONLY: Do not write code yet. Give me a short proposal first: file list, what each file does, and any risks. I approve, then you build.

WHAT IT IS
A small always-on-top desktop window for Windows that reads one project status file and shows build progress at a glance.

STACK
Electron. Before you commit to any dependency, confirm it is currently maintained and not deprecated. Tell me the version and last release date.

MUST
- Small frameless window, always on top, draggable, remembers its position
- Reads a local status.json file and refreshes on its own when the file changes
- Shows: project name, last step done, current step, next step, percent done
- Percent = steps done divided by total steps. Counted, never guessed.
- Step states: planned, in progress, done, blocked, failed QA
- Blocked and failed QA must look clearly different from the rest
- "Last updated" time, taken from the file
- Clear error state if the file is missing or malformed. Never a blank window.
- Mock data first: ship a sample status.json with 8 steps in mixed states. Layout must work on mock data before anything else.

STUB (comment stubs with notes only, do not build)
- Project switcher for multiple status files
- Sound or flash when a step is completed
- Reading my real repo status file format

NEVER
- No editing the status file from the tracker. It is read only.
- No network calls, no accounts, no telemetry

LOOK
Original starship console feel: dark background, rounded color blocks, stages that light up as they complete, a "mission status" tone. Do NOT copy the Star Trek interface, its fonts, logos, names, or layouts. Inspired by, not a replica.

RULES
- One file, one responsibility. No god files.
- textContent, not innerHTML. No eval().
- Validate the status file contents before rendering. Treat it as untrusted input.
- try/catch around every file read
- Build block by block. After each block, stop and give me a PASS/FAIL checklist I can test myself.
- Do not refactor or add features I did not ask for.

Start with the Stage 1 proposal.
