Block 13: README clarity. Docs only. Do not change any code or tests.

First run git pull and confirm the working tree is clean.

GOAL
A developer who has never seen Avanti Clew should know within 20 seconds what their project needs for tracking to work.

CHANGES
1. Right under the one-line description, add a short "What your project needs" box:
  "One file. Either a Markdown checklist with checkboxes, or an avanti.json. If your project already has a CHECKLIST.md, TASKS.md or TODO.md, you are done."

2. Add a checklist example, since most people will use this mode:
  # My project
  ## Phase 1: Setup
  - [x] Create the repo
  - [x] Write the plan
  ## Phase 2: Build
  - [ ] First feature
  - [ ] Tests
  Then one line on what Avanti shows for it: 2 of 4 items, 50%, two phases, NEXT · First feature.

3. Add "No checklist yet?": create CHECKLIST.md in your project root, paste the example, edit the lines. Thirty seconds.

4. Reorder the sections: What it is, What your project needs, Run it, Use it with your project, Launch it every day, How it works, avanti.json format (labeled as the advanced option), Keeping it updated, What it does not do, How it was built.

5. Add a small table: checklist mode versus avanti.json. Rows: setup needed, shows NEXT, shows NOW, blocked and failed QA, who updates it.

6. Add a short "If it does not work" list: no file found, file found but 0 items, STALE label, wrong project showing. One line each on what to do.

7. Break up the dense paragraphs in "Use Avanti Clew with your own project" into short steps. Move the init and check commands under an "Optional commands" heading.

8. Leave the screenshot placeholders in place. I will add real screenshots myself.

RULES
No em dashes. Plain words. Short sentences. Do not change what the app does to match the docs. If the docs and the app disagree anywhere, tell me instead of guessing.

WHEN DONE
Save this prompt as prompts/011-codex-readme-clarity.md. Update avanti.json. Commit and push to main. End with git branch -a and git status.

Approved follow-up

Option 3, and fix it properly: change the test so it no longer requires an exact number of entries. It should check that every entry is valid and that the count matches the number of blocks listed, not a hardcoded 13. That is the only code change allowed in this block.
