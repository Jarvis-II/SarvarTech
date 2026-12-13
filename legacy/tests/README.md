# Lab 6 tests
Run `npm run test:api` with the local server running. The Postman collection in `postman/` contains 11 ordered requests. Old lab screenshots and test reports are retained for reference only and are not Lab 6 evidence.

Optional mock UI smoke: `npm run test:bundle`, install Python playwright and Chromium (`pip install playwright`, `python -m playwright install chromium`), then `python tests/ui-mock.py`. This does not use PostgreSQL or verify the SQL implementation. In the preparation environment, equivalent mock test with system Chromium passed. No real emails are sent.
