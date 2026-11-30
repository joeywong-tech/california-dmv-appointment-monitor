# California DMV Appointment Monitor — Beta

Updated November 30, 2026 · Version 1.2.1

A Chrome extension that monitors drive-test openings for one selected California DMV office and an inclusive date range. Includes 7-, 14-, and 30-day shortcuts. This is an independent project, not affiliated with the California DMV.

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

**Beta: no live appointment-calendar end-to-end validation yet.** The author's account could not enter the calendar because DMV reported that it was not eligible to schedule a drive test.

- 24 date/office policy checks passed.
- 17 offline integration scenarios passed using simulated DOM objects, a simulated clock, and simulated audio/alerts. They execute the real `policy.js` and `monitor.js` without contacting DMV or using identity information.
- Chrome smoke testing verified extension loading, date shortcuts, and stopping on the pre-calendar page. Version 1.2.1 was reloaded in Chrome and its first-panel identity reminder was visually verified on the DMV service-selection page.
- Simulations do not verify DMV's current calendar markup, actual server refresh, real slot availability, or audible speaker output. Testing by an eligible volunteer is still needed.

With Node.js installed, run:

```sh
node policy.test.js
node monitor.test.js
```

The simulations cover matching and mismatched offices/services/dates, nearby-only results, disabled buttons, short labels, refresh, notifications, cancellation, and ambiguous office selection. No network requests are made by the test harness.
