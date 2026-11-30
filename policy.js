/* Pure policy: never infer availability from a nearby-office result. */
const DMVPolicy = (() => {
  const dates = [20, 19, 18, 17, 16].map(d => `November ${d}, 2026`);
  function expandCalendarLabel(label, monthHeading) {
    const text = label.replace(/\s+/g, ' ').trim();
    if (monthHeading.trim().toUpperCase() !== 'NOVEMBER 2026') return text;
    const short = text.match(/^(1[6-9]|20) (Nearby Office Times|Open Times)$/);
    return short ? `November ${short[1]}, 2026 ${short[2]}` : text;
  }
  function inspect({location, service, labels, today}) {
    if (today > '2026-11-20') return {status:'expired'};
    if (location !== 'Daly City' || service !== 'Behind-the-Wheel Drive Test') return {status:'wrong-page'};
    const normalized = labels.map(s => s.replace(/\s+/g,' ').trim());
    const found = dates.filter(d => normalized.includes(`${d} Open Times`));
    if (found.length) return {status:'found', dates:found};
    if (dates.every(d => normalized.includes(`${d} Nearby Office Times`))) return {status:'no-slots'};
    return {status:'unknown'};
  }
  return {inspect, expandCalendarLabel};
})();
if (typeof module !== 'undefined') module.exports = DMVPolicy;
