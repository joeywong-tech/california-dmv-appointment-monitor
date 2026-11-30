/* Pure policy: never infer availability from a nearby-office result. */
const DMVPolicy = (() => {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0,10) === value ? date : null;
  }
  function dateLabel(date) {
    return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
  }
  function rangeDates(startDate, endDate, today) {
    const start = parseDate(startDate), end = parseDate(endDate);
    if (!start || !end || start > end) return {status:'invalid-range'};
    if ((end - start) / 86400000 > 365) return {status:'range-too-long'};
    if (endDate < today) return {status:'expired'};
    const dates = [];
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate()+1)) {
      if (d.toISOString().slice(0,10) >= today) dates.push(dateLabel(d));
    }
    return {status:'valid', dates};
  }
  function expandCalendarLabel(label, monthHeading) {
    const text = label.replace(/\s+/g, ' ').trim();
    const month = monthHeading.trim().match(/^([A-Za-z]+)\s+(\d{4})$/);
    const short = text.match(/^(\d{1,2}) (Nearby Office Times|Open Times)$/);
    if (!month || !short) return text;
    const index = months.findIndex(m => m.toLowerCase() === month[1].toLowerCase());
    if (index < 0) return text;
    const date = `${month[2]}-${String(index+1).padStart(2,'0')}-${short[1].padStart(2,'0')}`;
    return parseDate(date) ? `${dateLabel(parseDate(date))} ${short[2]}` : text;
  }
  function normalizeOffice(value) {
    return (value || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function sameOffice(actual, expected) {
    return !!normalizeOffice(expected) && normalizeOffice(actual) === normalizeOffice(expected);
  }
  function inspect({location, expectedLocation, service, labels, today, startDate, endDate}) {
    const range = rangeDates(startDate, endDate, today);
    if (range.status !== 'valid') return range;
    if (!sameOffice(location, expectedLocation) || service !== 'Behind-the-Wheel Drive Test') return {status:'wrong-page'};
    const normalized = labels.map(s => s.replace(/\s+/g,' ').trim());
    const found = range.dates.filter(d => normalized.includes(`${d} Open Times`));
    if (found.length) return {status:'found', dates:found};
    if (range.dates.every(d => normalized.includes(`${d} Nearby Office Times`))) return {status:'no-slots'};
    return {status:'unknown'};
  }
  return {inspect, expandCalendarLabel, rangeDates, sameOffice};
})();
if (typeof module !== 'undefined') module.exports = DMVPolicy;
