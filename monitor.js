(() => {
  'use strict';
  const datePath = '/portal/appointments/select-date';
  const officePath = '/portal/appointments/select-location';
  let running = false;
  let timer;
  let alertAudio;
  const panel = document.createElement('div');
  const root = panel.attachShadow({mode:'closed'});
  root.innerHTML = `<style>:host{all:initial}section{position:fixed;right:16px;bottom:30px;z-index:2147483647;background:#fff;color:#182433;border:2px solid #176b52;border-radius:12px;padding:16px;width:300px;font:14px/1.5 system-ui;box-shadow:0 4px 20px #0003}button{padding:8px;margin:5px 6px 0 0;cursor:pointer}p{margin:8px 0}</style><section><b>Daly City · Nov 16–20, 2026</b><p id="status">Ready</p><button id="start">Start monitoring</button><button id="stop">Stop</button><button id="test-sound">Test sound</button><small><br>Checks every 120 seconds. Keep this tab and computer awake. No automatic booking.</small></section>`;
  document.documentElement.appendChild(panel);
  const status = root.querySelector('#status');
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
    running = false; clearTimeout(timer);
    status.textContent = message;
  }
  function check() {
    clearTimeout(timer);
    if (!running) return;
    if (location.pathname.replace(/\/$/,'') !== datePath) {
      stop('Paused: session or page changed. Complete DMV verification yourself.'); return;
    }
    const headings = [...document.querySelectorAll('h2')].map(e=>e.textContent.trim());
    const dates = calendarButtons();
    const labels = dates.map(({label}) => label);
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const result = DMVPolicy.inspect({location:headings.includes('Daly City')?'Daly City':'',service:headings.includes('Behind-the-Wheel Drive Test')?'Behind-the-Wheel Drive Test':'',labels,today});
    if (result.status === 'found') {
      const first = result.dates[0];
      const matches = dates.filter(({button, label}) =>
        label === first + ' Open Times' && !button.disabled &&
        button.getAttribute('aria-disabled') !== 'true'
      );
      const message = 'Daly City availability: ' + result.dates.join(' → ') + '.';
      stop(message);
      document.title = 'DMV SLOT FOUND — Daly City';
      playAlertSound();
      if (matches.length === 1) {
        status.textContent = message + ' Requested times for ' + first + '.';
        matches[0].button.click();
      }
      // Let the date selection begin before showing the existing browser alert.
      setTimeout(() => alert(message + ' Check the DMV page to choose a time.'), 1500);
    } else if (result.status === 'no-slots') {
      status.textContent = 'Checked '+new Date().toLocaleTimeString()+': nearby offices only. Next check in 120 seconds.';
      timer = setTimeout(refreshCalendar, 120000);
    } else {
      stop('Paused ('+result.status+'): availability could not be verified. No automatic retry.');
    }
  }
  function visible(element) {
    return element.getClientRects().length > 0;
  }

  function calendarButtons() {
    const calendar = document.querySelector('section.appointments__date');
    if (!calendar) return [];
    const month = [...calendar.querySelectorAll('*')].find(element =>
      element.childElementCount === 0 && visible(element) &&
      element.textContent.trim().toUpperCase() === 'NOVEMBER 2026'
    );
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
    const path = location.pathname;
    if (path !== officePath && !path.startsWith(officePath + '/')) return null;
    const buttons = [...document.querySelectorAll('button.btn--select-loc')];
    const matches = buttons.filter(button => {
      if (!visible(button) || button.disabled) return false;
      for (let card = button.parentElement; card && card !== document.body; card = card.parentElement) {
        if (card.querySelectorAll('button.btn--select-loc').length !== 1) return false;
        const text = card.textContent.replace(/\s+/g, ' ');
        if (/1500\s+Sullivan\s+Avenue/i.test(text)) return true;
      }
      return false;
    });
    return matches.length === 1 ? matches[0] : null;
  }

  function refreshCalendar() {
    if (!running) return;
    const links = [...document.querySelectorAll('a')].filter(link =>
      visible(link) && link.textContent.trim() === 'Edit Location' &&
      link.origin === location.origin && link.pathname === officePath
    );
    if (location.pathname !== datePath || links.length !== 1) {
      stop('Paused: the Daly City calendar is no longer open.');
      return;
    }
    status.textContent = 'Requesting an updated calendar through DMV.';
    links[0].click();
    waitFor(findOfficeButton, button => {
      button.click();
      waitFor(() => location.pathname === datePath &&
        calendarButtons().some(({label}) => /November (16|17|18|19|20), 2026/.test(label)), check, 'Paused: DMV did not return the updated calendar.');
    }, 'Paused: could not uniquely identify the Daly City office button.');
  }

  root.querySelector('#start').onclick = () => {
    void enableAlertAudio();
    if (running) return;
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
