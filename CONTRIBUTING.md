# Contributing and adapting

Fork this repository, create a branch for your changes, and keep the MIT notices in copies or substantial portions. Read [PROVENANCE.md](PROVENANCE.md) for the source and license scope. No installation dependencies are needed to run the tests; use Node.js 18 or later:

```sh
npm test
```

## Where to start

| File | Responsibility |
| --- | --- |
| `monitor.js` | Panel UI, calendar/office DOM matching, local sound/alerts, refresh timer. |
| `policy.js` | Date validation, date-label expansion, exact office matching, and availability rules. |
| `manifest.json` | Chrome metadata and allowed appointment-page URLs. |
| `policy.test.js` | Pure date and office policy checks. |
| `monitor.test.js` | Offline integration fixtures executing the actual monitor code. |

Office and date preferences can already be changed in the panel. The refresh delay is `REFRESH_INTERVAL_MS` in `monitor.js`; if you change it, also update the user-facing interval text and tests. Be considerate of DMV's service and comply with its applicable rules; a particular interval is not proof of permission.

For calendar changes, add representative synthetic fixtures and verify that nearby-office results, disabled dates, and ambiguous office/month names never cause false alerts. Do not bypass eligibility checks, authentication, CAPTCHAs, rate limits, or access restrictions. Keep booking confirmation under the user's control.

## Reporting problems

Open an issue describing the extension version, Chrome version, office name, selected date range, and the panel's status. Remove license/Permit numbers, dates of birth, names, cookies, session URLs, appointment confirmations, and other personal details from screenshots or logs. Use synthetic HTML where possible. Do not submit someone else's account information.

Changes should include a short explanation of the observed problem and any relevant validation. Offline simulations are valuable, but must not be described as live DMV end-to-end verification. An eligible volunteer can test the real calendar in their own session; never ask them to share credentials or identity documents.
