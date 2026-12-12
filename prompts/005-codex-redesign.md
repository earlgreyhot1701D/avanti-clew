New block: Block 7, visual redesign. Looks only. Do not change any logic.

SCOPE
You may edit index.html and styles.css, and renderer.js only where it writes text or classes to the page. Do not touch the validator, progress math, reader, watcher, window or preferences code. All existing tests must still pass. One commit, so it is easy to revert.

THE PROBLEM
The current window reads like a web form. I want it to feel like a status console on a starship bridge: bold, confident, readable from across the room.

DIRECTION (original design, do not copy any existing show or film interface, font, logo or layout)
- Make the percentage the hero. Large numerals inside a segmented ring or arc gauge with one segment per step. Segments light up by state.
- Replace the grid of identical cards with a single "flight path": steps in one connected sequence, done steps lit, the current step largest and glowing, future steps dim.
- Big flat blocks of color instead of thin outlines. Fewer borders, more solid shapes.
- Condensed uppercase labels, tabular numerals, tight spacing. System fonts only, no downloads.
- Blocked and Failed QA must jump out at a glance: solid amber and solid coral blocks with their symbols and text labels. Color is never the only signal.
- Last done, Current and Next become one strong readout strip, with Current emphasized.
- Subtle motion only: a slow pulse on the current step and a brief sweep when the file updates. Respect prefers-reduced-motion.

FIXES WHILE YOU ARE IN THERE
- The timestamp shows raw ISO text. Display it as readable local time, for example "Dec 12, 2026, 2:30 PM PST". Keep the value sourced from the file.
- Style the "Choose file" button to match the console. It currently uses the browser default.
- Remove the empty space at the bottom. Size the window to fit its content.
- Keep the close control and the drag region working.

RULES
- textContent, not innerHTML. Keep the Content Security Policy.
- No new dependencies, no images, no external fonts.
- Keep text contrast readable on the dark background.

WHEN DONE
Run npm test. Update build-status.json. Save this prompt as prompts/005-codex-redesign.md. Commit and push. Then tell me exactly what changed and what you could not check by eye. ADDITION TO BLOCK 7: COMPACT AND EXPANDED MODES

This widens the scope. You may now also edit main.js, preload.js and window-state.js, only as needed for the behavior below. Add tests for any new logic.

COMPACT MODE (default, and how the app always starts)
- A small unobtrusive bar, roughly 300 by 60 pixels.
- Shows only: project name, percent, the segmented progress bar, and the current step name.
- If any step is blocked or failed QA, the bar must show it with a symbol and color, so I see trouble without opening anything.
- Slightly transparent when idle, fully solid on hover or focus.

EXPANDED MODE
- Clicking the bar opens the full console with all project blocks, the readout strip, the timestamp, Choose file and the close control.
- Clicking the bar again, pressing Escape, or clicking away collapses it back to compact.

ANCHOR
- I drag the bar to wherever I want it. It remembers that spot and always returns there.
- Expanding must not move the anchor. Grow down from the bar, or up if there is not enough room below. Keep the whole window on screen.
- Dragging and clicking must not fight: use a small grip area for dragging, and make the rest of the bar the click target.
- Keep the existing check that a saved position is on a connected display.

STUB ONLY
- Snap to screen corners
- Remembering expanded mode between launches

Still always on top, still read only, still no network.
