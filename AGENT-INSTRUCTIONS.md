Track this project in avanti.json at the project root. Create it from the existing plan or status notes. Keep the steps in plan order and use exactly this structure, with no extra fields:

{"projectName":"My project","lastUpdated":"2026-12-12T22:30:00Z","steps":[{"id":1,"name":"Plan the work","state":"done"}]}

Use a nonblank projectName (up to 120 characters) and at least one step. Give each step a unique positive integer id, a nonblank name (up to 160 characters), and a state of planned, in_progress, done, blocked, or failed_qa. Mark blocked work as blocked and failed checks as failed_qa. Only mark finished work done.

After every block or unit of work, update the steps and set lastUpdated to the current ISO 8601 time with a timezone (Z or a numeric offset). Never add a percentage or other fields.
