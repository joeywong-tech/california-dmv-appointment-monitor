(() => {
  'use strict';
  const datePath = '/portal/appointments/select-date';
  const officePath = '/portal/appointments/select-location';
  const REFRESH_INTERVAL_MS = 120000;
  let running = false;
  let timer;
  let alertAudio;
  let notificationTimer;
  const panel = document.createElement('div');
  const root = panel.attachShadow({mode:'closed'});
  root.innerHTML = `<style>:host{all:initial}section{position:fixed;right:16px;bottom:30px;z-index:2147483647;background:#fff;color:#182433;border:2px solid #176b52;border-radius:12px;padding:16px;width:320px;max-width:calc(100vw - 64px);max-height:80vh;overflow:auto;font:14px/1.5 system-ui;box-shadow:0 4px 20px #0003}button{padding:8px;margin:5px 6px 0 0;cursor:pointer}p{margin:8px 0}fieldset{border:0;padding:0;margin:12px 0}legend{font-weight:600}label{display:block;margin:8px 0}input{box-sizing:border-box;width:100%;padding:8px;border:1px solid #abb9b2;border-radius:6px;font:inherit}small{display:block;color:#52615a}.setup-note{margin:12px 0;padding:10px;background:#eef6f2;border-radius:8px}.setup-note p{margin:4px 0}#status{min-height:42px}</style><section aria-label="California DMV monitor"><b>California DMV Monitor</b><aside class="setup-note" aria-label="Before you start"><b>Before you start</b><p>On the DMV website, select Automobile and enter your driver’s license / Permit number and date of birth.</p><p>Complete DMV verification, select your office, and open its date calendar. Then click Start monitoring below.</p><small>Enter personal details only in the official DMV form. This extension does not read or store your number or date of birth. DMV must confirm you are eligible to book a drive test.</small></aside><fieldset id="preferences"><legend>1. Choose office and dates</legend><small>One California DMV office at a time. Use the exact office name shown on the DMV calendar.</small><label>DMV office<input id="office" type="text" placeholder="e.g. Daly City or San Francisco" maxlength="100" required></label><small>California dates · both dates included</small><label>From<input id="from" type="date" required></label><label>Through<input id="through" type="date" required></label><div aria-label="Quick date ranges"><button type="button" data-days="7">Next 7 days</button><button type="button" data-days="14">Next 14 days</button><button type="button" data-days="30">Next 30 days</button></div></fieldset><b>2. Start monitoring</b><p id="status" role="status" aria-live="polite">Choose an office and dates, then complete the DMV steps to open its calendar.</p><button id="start">Start monitoring</button><button id="stop">Stop</button><button id="test-sound">Test sound</button><small>Checks every 120 seconds. Keep this tab and computer awake. No automatic booking. Dates are kept only while this page stays open.</small></section>`;
  document.documentElement.appendChild(panel);
  const status = root.querySelector('#status');
  const office = root.querySelector('#office');
  const from = root.querySelector('#from');
  const through = root.querySelector('#through');
  let selectedRange;
  function californiaToday() {
    const parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }
  function setPreset(days) {
    from.value = californiaToday();
    const end = new Date(from.value + 'T00:00:00Z');
    end.setUTCDate(end.getUTCDate() + days - 1);
    through.value = end.toISOString().slice(0,10);
    updateRange();
  }
  function updateRange() {
    stop('Dates updated. Click Start monitoring when ready.');
    from.min = californiaToday();
    through.min = from.value || from.min;
    const result = DMVPolicy.rangeDates(from.value, through.value, californiaToday());
    const messages = {'invalid-range':'Choose valid dates with the end on or after the start.', 'expired':'Choose today or a future date.', 'range-too-long':'Choose a range of at most 366 days.'};
    status.textContent = messages[result.status] || (office.value.trim() ? `Selected: ${office.value.trim()} · ${from.value} through ${through.value} (inclusive).` : 'Enter the exact DMV office name, then complete the DMV steps to open its calendar.');
    root.querySelector('#start').disabled = result.status !== 'valid' || !office.value.trim();
  }
  office.oninput = updateRange;
  from.onchange = updateRange;
  through.onchange = updateRange;
  root.querySelectorAll('[data-days]').forEach(button => button.onclick = () => setPreset(Number(button.dataset.days)));
  setPreset(7);
  async function enableAlertAudio() {
    try {
      alertAudio ??= new AudioContext();
      await alertAudio.resume();
    } catch {
      // The visual alert remains available if Chrome cannot play sound.
    }
  }

  function playAlertSound() {
    if (alertAudio?.state !== 'running') return false;
    const start = alertAudio.currentTime + 0.02;
    [660, 880, 990, 880, 990].forEach((frequency, index) => {
      const time = start + index * 0.22;
      const tone = alertAudio.createOscillator();
      const volume = alertAudio.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.001, time);
      volume.gain.exponentialRampToValueAtTime(0.16, time + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.001, time + 0.17);
      tone.connect(volume).connect(alertAudio.destination);
      tone.start(time);
      tone.stop(time + 0.18);
    });
    return true;
  }

  function stop(message) {
    running = false; clearTimeout(timer); clearTimeout(notificationTimer);
    status.textContent = message;
  }
  function check() {
    clearTimeout(timer);
    if (!running) return;
    if (location.pathname.replace(/\/$/,'') !== datePath) {
      stop('Not started: enter your license / Permit number and date of birth in the official DMV form, complete verification, select your office, and open its date calendar. Then click Start monitoring again.'); return;
    }
    const headings = [...document.querySelectorAll('h2')].filter(visible).map(e=>e.textContent.trim());
    const dates = calendarButtons();
    const labels = dates.filter(({button}) => !button.disabled && button.getAttribute('aria-disabled') !== 'true').map(({label}) => label);
    const today = californiaToday();
    const result = DMVPolicy.inspect({location:headings.find(text => DMVPolicy.sameOffice(text, selectedRange.expectedLocation)) || '',service:headings.includes('Behind-the-Wheel Drive Test')?'Behind-the-Wheel Drive Test':'',labels,today,...selectedRange});
    if (result.status === 'found') {
      const first = result.dates[0];
      const matches = dates.filter(({button, label}) =>
        label === first + ' Open Times' && !button.disabled &&
        button.getAttribute('aria-disabled') !== 'true'
      );
      const message = selectedRange.expectedLocation + ' availability: ' + result.dates.join(' → ') + '.';
      stop(message);
      document.title = 'DMV SLOT FOUND — ' + selectedRange.expectedLocation;
      playAlertSound();
      if (matches.length === 1) {
        status.textContent = message + ' Requested times for ' + first + '.';
        matches[0].button.click();
      }
      // Let the date selection begin before showing the existing browser alert.
      notificationTimer = setTimeout(() => alert(message + ' Check the DMV page to choose a time.'), 1500);
    } else if (result.status === 'no-slots') {
      status.textContent = 'Checked '+new Date().toLocaleTimeString()+': nearby offices only. Next check in 120 seconds.';
      timer = setTimeout(refreshCalendar, REFRESH_INTERVAL_MS);
    } else {
      stop(result.status === 'unknown' ? 'Paused: the calendar does not show all selected dates. Open the matching month or narrow your date range, then restart.' : 'Paused ('+result.status+'): availability could not be verified.');
    }
  }
  function visible(element) {
    return element.getClientRects().length > 0;
  }

  function calendarButtons() {
    const calendar = document.querySelector('section.appointments__date');
    if (!calendar) return [];
    const months = [...calendar.querySelectorAll('*')].filter(element =>
      element.childElementCount === 0 && visible(element) &&
      /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/i.test(element.textContent.trim())
    );
    const month = months.length === 1 ? months[0] : null;
    return [...calendar.querySelectorAll('button,[role="button"]')]
      .filter(visible)
      .map(button => ({button, label: DMVPolicy.expandCalendarLabel(
        button.getAttribute('aria-label') || button.innerText || button.textContent || '',
        month?.textContent || ''
      )}));
  }

  function waitFor(find, next, failureMessage, deadline = Date.now() + 15000) {
    if (!running) return;
    const result = find();
    if (result) {
      next(result);
    } else if (Date.now() >= deadline) {
      stop(failureMessage);
    } else {
      timer = setTimeout(() => waitFor(find, next, failureMessage, deadline), 250);
    }
  }

  function findOfficeButton() {
    const path = location.pathname.replace(/\/$/, '');
    if (path !== officePath && !path.startsWith(officePath + '/')) return null;
    const buttons = [...document.querySelectorAll('button.btn--select-loc')];
    const matches = buttons.filter(button => {
      if (!visible(button) || button.disabled) return false;
      for (let card = button.parentElement; card && card !== document.body; card = card.parentElement) {
        if (card.querySelectorAll('button.btn--select-loc').length !== 1) return false;
        const names = [...card.querySelectorAll('h2,h3,h4')].filter(visible);
        if (names.some(name => DMVPolicy.sameOffice(name.textContent, selectedRange.expectedLocation))) return true;
      }
      return false;
    });
    return matches.length === 1 ? matches[0] : null;
  }

  function refreshCalendar() {
    if (!running) return;
    const links = [...document.querySelectorAll('a')].filter(link =>
      visible(link) && link.textContent.trim() === 'Edit Location' &&
      link.origin === location.origin && link.pathname.replace(/\/$/, '') === officePath
    );
    const headings = [...document.querySelectorAll('h2')].filter(visible).map(e => e.textContent.trim());
    if (location.pathname.replace(/\/$/, '') !== datePath || links.length !== 1 ||
        !headings.some(text => DMVPolicy.sameOffice(text, selectedRange.expectedLocation)) ||
        !headings.includes('Behind-the-Wheel Drive Test')) {
      stop('Paused: the selected office calendar is no longer open.');
      return;
    }
    status.textContent = 'Requesting an updated calendar through DMV.';
    links[0].click();
    waitFor(findOfficeButton, button => {
      button.click();
      waitFor(() => location.pathname.replace(/\/$/, '') === datePath &&
        calendarButtons().some(({label}) => / (Open Times|Nearby Office Times)$/.test(label)), check, 'Paused: DMV did not return the updated calendar.');
    }, 'Paused: could not uniquely identify the selected office button. Select the office yourself and restart.');
  }

  root.querySelector('#start').onclick = () => {
    if (running) return;
    updateRange();
    if (root.querySelector('#start').disabled) return;
    selectedRange = {startDate:from.value, endDate:through.value, expectedLocation:office.value.replace(/\s+/g,' ').trim()};
    void enableAlertAudio();
    running = true;
    check();
  };
  const testSound = root.querySelector('#test-sound');
  testSound.onclick = async () => {
    await enableAlertAudio();
    testSound.textContent = playAlertSound() ? 'Test sound' : 'Sound unavailable · retry';
  };
  root.querySelector('#stop').onclick = () => stop('Stopped.');
})();
