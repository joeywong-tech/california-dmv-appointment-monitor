# California DMV Appointment Monitor — Beta

Updated November 30, 2026 · Version 1.2.2

A Chrome extension that monitors drive-test openings for one selected California DMV office and an inclusive date range. Includes 7-, 14-, and 30-day shortcuts. This is an independent project, not affiliated with the California DMV.

## Why this project exists

Created by **Joey Wong with AI coding assistance** as a learning and portfolio project: turning a repetitive appointment-checking task into a configurable browser tool. Joey directed the requirements and iteration; AI assisted with coding, tests, review, and documentation. You are welcome to fork it and adapt the office/date preferences, interface, and monitoring behavior. See [CONTRIBUTING.md](CONTRIBUTING.md) for a code map and [PROVENANCE.md](PROVENANCE.md) for the earlier project context and source limitations.

## Before you start

You must be eligible to schedule a drive test. On the official DMV website, select Automobile and enter your driver's license / Permit number and date of birth. Complete any DMV verification yourself, select an office, and open its appointment date calendar. The extension cannot grant eligibility or bypass verification.

Enter identity information only in the official DMV form. The extension does not read or store your license / Permit number or date of birth. Office/date preferences are held in memory for the current page; reloading the page resets them.

## Install and use

1. Download this repository using **Code → Download ZIP** and unzip it.
2. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the folder containing `manifest.json`.
3. Open the official DMV appointment website and complete the steps above.
4. Enter the exact office name shown on the DMV calendar in the extension panel. Select the first and last acceptable dates; both dates are included.
5. On the date calendar, click **Start monitoring**. Keep the tab open and the computer awake. Use **Test sound** to check browser audio playback.
6. When a matching opening appears, the extension stops monitoring, alerts you, and can open that date's times. You must choose a time and complete the booking yourself.

## Behavior and current limits

- Monitors one office at a time; nearby-office availability is never treated as the selected office's availability.
- Checks again after 120 seconds using the site's Edit Location flow, reselecting the exact office only when it can identify it uniquely.
- Uses the English DMV appointment page structure and labels. Website changes may require updates.
- Does not automatically browse through calendar months. If the selected range is not fully visible and no selected date has an opening, monitoring pauses. Open the relevant month or narrow the range and restart.
- Stops when the session, service, office, or calendar cannot be verified. It does not automatically book an appointment.
- Date ranges are limited to 366 days. Past dates in an otherwise future range are ignored.

## Validation status

**Beta: no live appointment-calendar end-to-end validation yet.** Validation against the current DMV calendar requires an eligible volunteer using their own session. Simulated results do not guarantee real-world availability or successful booking.

- 24 date/office policy checks passed.
- 22 offline integration scenarios passed using simulated DOM objects, a simulated clock, and simulated audio/alerts. They execute the real `policy.js` and `monitor.js` without contacting DMV or using identity information.
- Chrome smoke testing verified extension loading, date shortcuts, and stopping on the pre-calendar page. Version 1.2.2 was reloaded in Chrome and its first-panel identity reminder was visually verified on the DMV service-selection page.
- Version 1.2.2 adds safeguards for ambiguous month headings, mid-interval office/service changes, and trailing-slash URLs; all automated checks passed.
- Simulations do not verify DMV's current calendar markup, actual server refresh, real slot availability, or audible speaker output. Testing by an eligible volunteer is still needed.

With Node.js 18 or later installed, run (no dependency installation required):

```sh
npm test
```

The simulations cover matching and mismatched offices/services/dates, nearby-only results, disabled buttons, short labels, refresh, notifications, cancellation, and ambiguous office selection. No network requests are made by the test harness.


## License and reuse

MIT license, subject to the rights and provenance scope described in [PROVENANCE.md](PROVENANCE.md). You may modify and redistribute the licensed work, including commercially, while retaining the copyright and permission notices. See [LICENSE](LICENSE). The initial extension's full creation history is unavailable; the source review is not a legal clearance. The MIT notice does not grant rights in third-party material or authorize automated access to DMV.

This is experimental software provided as is, without a promise of appointments, uninterrupted monitoring, or compatibility with future DMV website changes.
