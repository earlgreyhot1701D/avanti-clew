Approved: all five of your recommendations. Build them as Block 8.

One addition, top priority: the tracker is too hard to move.

DRAG ANYWHERE
- Right now the only drag area is the small dotted grip. Make the whole compact bar draggable, and the header of the expanded console too.
- Tell a click from a drag by movement. If the pointer moves more than about 5 pixels while held down, it is a drag and must not toggle expand or collapse. If it does not move, it is a click.
- If the native drag region blocks clicks, handle dragging yourself with pointer events and move the window from the main process. Keep it smooth, no jitter.
- Keep the grip dots as a visual hint that it moves, and show a move cursor on hover.
- Buttons (Choose file, close) stay normal click targets and never start a drag.
- The new spot is saved as the anchor as soon as I let go. Keep the on-screen check.

FROM YOUR LIST
1. "NOW · step name" in the compact bar.
2. Labeled indicators with counts: "! 1 BLOCKED", "× 1 QA FAILED". The bar may grow taller only when these exist.
3. Project name unmistakable in the compact bar.
4. Watch build-status.json by default for our development. Keep the sample available, and show a clear "SAMPLE DATA" tag whenever the sample is what is loaded.
5. Hover on any segment shows step number, name and status.

RULES
Same as before: read only, no network, no new dependencies, textContent, tests for new logic, do not restyle anything else.

WHEN DONE
Run npm test. Update build-status.json. Save this prompt as prompts/006-codex-usability.md. Commit and push. Tell me what changed and what you could not check by eye.
