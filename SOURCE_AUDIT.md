# Code Source Audit — California DMV Appointment Monitor

Historical snapshot reviewed November 30, 2026, before release preparation. Scope: version 1.2.1, the local legacy project snapshot, and the two visible commits on the GitHub main branch. This is an engineering provenance review, not a legal clearance or a comprehensive third-party code search.

## Findings

**No substantive direct copying from the reviewed local legacy Python files was identified in the current JavaScript extension. Original authorship of the pre-existing extension baseline is not fully documented. Upstream permission to redistribute the legacy Python project was not established.** These are separate findings: the legacy project's uncertain license does not automatically govern unrelated code merely stored in a subfolder.

## Source lineage and evidence

- The legacy local README identifies Pekdz/DMV-Appt-Bot and credits thisisandreeeee/stalk-the-DMV. The latter is now accessible as thisisandreeeee/dmv-stalker.
- A public repository with the same archive-style name, miley-wangrx/DMV-Appointment-Bot, is shown by GitHub as a fork of eloiseh/DMV-Appt-Bot, which is shown as a fork of pekdz/DMV-Appt-Bot. This is consistent with the local file names and README. The exact downloaded archive and its commit were not independently authenticated; the matching folder name is not proof of the download source.
- No LICENSE, COPYING, or NOTICE file was found in the local legacy root. The visible default-branch root listings for the accessible forks and earlier ancestor did not show a license file. The legacy README includes “Only used for personal non-commercial purpose.” This is not a verified general redistribution grant.
- Direct access to the Pekdz repository and raw-file/API retrieval could not be completed in this environment. No exhaustive audit of the upstream repositories' historical commits or nested licenses was performed. No MIT/GPL/other license is asserted for that legacy snapshot.
- The four original modern-extension files already existed when this conversation began; their pre-session creation prompts, authorship records, and source-control history are unavailable. The local ADAPTATION.md describes them as a newer browser content-script implementation, but that note alone cannot prove independent creation.
- This conversation documents the subsequent office/date selection changes, first-panel instructions, cancellation fixes, tests, manifest updates, and new README. AI assistance was used. This audit does not establish exclusive copyright ownership or a clean-room development process.

## Code comparison

Reviewed the local legacy bot.py, logger.py, main.py, scraper.py, settings.py, requirements.txt, .gitignore, and README.md against all six current project files. Manual review covered imports, identifiers, flow, endpoints, dependencies, configuration, and documentation. A longest exact lexical-token-run comparison was used as an additional screening aid, not a legal similarity test.

- The legacy implementation uses Python, Selenium/PhantomJS, virtual display, legacy /wasapp/ URLs, stored profile fields, Slack communication, and automatic appointment submission.
- The current extension uses Manifest V3 content scripts, Shadow DOM controls, browser DOM calendar labels, pure JavaScript date/office policy, Web Audio, and local alerts. It does not bundle or import the Python implementation or its dependencies.
- No substantive common code block or copied explanatory paragraph was identified in the reviewed files. Short common sequences were punctuation/common operations and the public DMV domain. Translation or nonliteral copying cannot be excluded by text matching alone.
- The general idea of monitoring DMV openings is shared. Shared purpose alone does not establish copying of protected expression.

## GitHub history and privacy scope

Browser inspection of main showed two commits:

| Commit | Contents observed |
| --- | --- |
| 2de6bd72a98ae78e34fabb3d2a2cdf1e01d01802 | Initial upload: manifest.json, monitor.js, policy.js, policy.test.js only. |
| 57b2c75df46ec9a04ffa01526bb18296af59d3cd | Updated extension plus monitor.test.js and README.md; six files total. |

The visible main history does not contain the legacy Python tree or its old upstream commit chain. Current file inventory and initial tree were checked in GitHub; local files used for those uploads were inspected. This is not a byte-for-byte download verification of every remote blob, nor an audit of hidden/unreachable objects or every GitHub account artifact.

Pattern scans of the current files and original local extension snapshot found no private keys, common GitHub/Slack tokens, email addresses, or California permit-shaped literals. No identity/profile configuration or external notification service is bundled. Pattern scanning cannot guarantee absence of all sensitive data. Commit metadata and the GitHub account identity are separate from file contents and may be visible when public; commit author email metadata was not independently audited here.

## Publication recommendation

1. Do not include the legacy Python files, old README, user configuration, or upstream repository history in a release of this extension unless applicable permission is established.
2. Record the legacy project as historical inspiration/context; do not claim that attribution grants permission or that this is a verified clean-room rewrite.
3. Preserve the documented AI assistance and the limitation that the initial extension's creation history is unavailable. If stronger provenance is needed, recover the original development conversation or seek relevant permission; a new rewrite by someone already exposed to the old source is not automatically clean-room development.
4. Do not assign a blanket license to third-party content whose ownership is unresolved. A license for independently contributed portions needs an informed owner decision; none was added by that audit. The later release preparation added a maintainer MIT grant with its scope and unresolved baseline provenance explicitly described in PROVENANCE.md.
5. This review reduces concern about direct redistribution of the reviewed legacy implementation. It does not establish zero copyright risk or resolve DMV website terms, trademarks, patents, warranties, or other publication risks. The repository was private at the time of that review.

## Current file fingerprints

These hashes identify the six files reviewed before this report was created.

| File | SHA-256 |
| --- | --- |
| `manifest.json` | `9b22a0481424726b4eb2accc574879dec10a49a9dbcf25af2fab12fd654f7f02` |
| `monitor.js` | `486f3e4ee217fd967bc45497f4a73099a58cc3633f89de5b3f0d951b72524be0` |
| `policy.js` | `b32486f06fda071ddc1a77e38faf3ec1b9792160002a2ed45395dc73eab67a02` |
| `policy.test.js` | `ff1a39be48c6adc3790ac9bfa4a27fd61a1e9f4eb9958309245a79ab24981b4f` |
| `monitor.test.js` | `0dd036b323735029b498d86cfef77eaed493b2c364a0dd70259d5e181294586f` |
| `README.md` | `b318dc1f5a612b868efa39e2ee1152f7a62840814679dcaf5bcb27fee1b1e525` |

## Sources

- https://github.com/miley-wangrx/DMV-Appointment-Bot — visible fork relationship and root listing.
- https://github.com/eloiseh/DMV-Appt-Bot — visible fork relationship and root listing.
- https://github.com/thisisandreeeee/dmv-stalker — earlier ancestor and root listing.
- https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository — GitHub's explanation of default copyright and repository licensing.
- https://www.copyright.gov/help/faq/faq-protect.html — software expression versus ideas, systems, and methods.
- Local legacy snapshot, original modern-extension snapshot, and ADAPTATION.md.
- https://github.com/joeywong-tech/daly-city-dmv-monitor/commits/main/ — observed private main history.


## Release-preparation addendum — November 30, 2026

Version 1.2.2 subsequently added conservative month-heading handling, office/service checks before refresh, normalized URL paths, and five integration regression scenarios. The final suite passed 24 policy checks and 22 offline integration scenarios. README, PROVENANCE.md, CONTRIBUTING.md, LICENSE, and package.json were prepared for publication. The original hashes above intentionally remain the fingerprints of the earlier 1.2.1 snapshot, not the changed release files. No new evidence resolved the baseline's missing creation history. The maintainer's MIT grant is offered only to the extent of rights held; no legacy Python project is relicensed.
