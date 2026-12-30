/* Where the data comes from.
   Every source returns the same plain records whether it is on demo data or live, so the views and agents never change.
   To take a source live at work: write its live(mcp) function so that it returns {feedName: [records]} in the shape of
   data/demo.js, then change mode to 'live'. Or keep it on your own computer: see README.md. Dates are local 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:MM'.
   A live source that fails is reported as unreadable. It never falls back to demo data. */
const SOURCES = [
  { key: 'jira', name: 'Jira', connector: 'Atlassian', feeds: ['work', 'sprint'], gives: 'Features, epics, stories, sprint and blockers', mode: 'demo', live: null },
  { key: 'outlook', name: 'Outlook calendar', connector: 'Microsoft 365', feeds: ['meetings'], gives: 'Meetings, attendees, agendas and transcripts', mode: 'demo', live: null },
  { key: 'teams', name: 'Teams and Outlook mail', connector: 'Microsoft 365', feeds: ['messages'], gives: 'Escalations sent to you', mode: 'demo', live: null },
  { key: 'servicenow', name: 'ServiceNow', connector: 'ServiceNow', feeds: ['incidents', 'rota'], gives: 'Incidents, targets and support rota', mode: 'demo', live: null },
  { key: 'confluence', name: 'Confluence', connector: 'Atlassian', feeds: ['docs'], gives: 'Decision records, designs, standards and runbooks', mode: 'demo', live: null },
  { key: 'register', name: 'Your own register', connector: 'None needed', feeds: ['actions', 'decisions', 'dependencies', 'risks'], gives: 'Actions, decisions, dependencies and risks', mode: 'demo', live: null },
];
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function workday(offset) { // demo dates count in working days from today, so the demo is always current
  const d = new Date(); d.setHours(0, 0, 0, 0);
  for (let left = Math.abs(offset), step = Math.sign(offset); left > 0;) { d.setDate(d.getDate() + step); if (d.getDay() % 6) left--; }
  return d;
}
const undemo = v => Array.isArray(v) ? v.map(undemo)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, undemo(x)]))
  : typeof v === 'string' && /^@-?\d+(T\d\d:\d\d)?$/.test(v) ? v.replace(/^@(-?\d+)/, (_, n) => iso(workday(+n))) : v;

/* Fill gaps in real data, so one untidy record cannot break a page. */
const NO_DATE = '2099-12-31';
const NEEDS = { meetings: ['start', 'end'] };
const DATES = { actions: ['due'], decisions: ['due'], dependencies: ['due', 'lastContact'], incidents: ['opened', 'target'], messages: ['at'], docs: ['updated'] };
const TEXTS = { decisions: ['context', 'waiting', 'from'], docs: ['body', 'status', 'type'], messages: ['from', 'role', 'channel', 'text'], actions: ['from', 'owner', 'source'], dependencies: ['team', 'owner', 'status'], risks: ['likelihood', 'impact', 'trend', 'mitigation'], meetings: ['agenda'], incidents: ['assignee', 'impact', 'next', 'state'] };
const isDate = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?/.test(v);
function tidy(feed, v) {
  if (!Array.isArray(v)) return feed === 'sprint' && v && !(isDate(v.start) && isDate(v.end)) ? null : v;
  return v.filter(x => x && (feed === 'rota' || x.id) && (NEEDS[feed] || []).every(k => isDate(x[k]))).map(x => {
    const y = { ...x };
    for (const k of ['start', 'end', 'due', 'at', 'opened', 'target']) if (isDate(y[k])) y[k] = y[k].slice(0, 16);
    for (const k of DATES[feed] || []) if (!isDate(y[k])) y[k] = NO_DATE;
    for (const k of TEXTS[feed] || []) y[k] = String(y[k] ?? '');
    if (feed === 'meetings') y.attendees = y.attendees || [];
    if (feed === 'dependencies') y.blocks = y.blocks || [];
    if (feed === 'decisions') { y.options = y.options || []; if (y.decided && !isDate(y.decidedOn)) y.decidedOn = NO_DATE; }
    if (feed === 'work') { if (y.type === 'story') y.points = Number(y.points) || 0; if (y.type === 'feature') { y.milestone = y.milestone || 'Target date'; if (!isDate(y.due)) y.due = NO_DATE; } if (y.status === 'Blocked' && !isDate(y.blockedSince)) y.blockedSince = NO_DATE; }
    return y;
  });
}
/* Three ways in, checked in this order:
   1. data/live.js, written on your own computer by the refresh-dashboard skill. Once it exists, no demo data is shown.
   2. a live() function, when the page runs inside Claude with your connectors.
   3. data/demo.js. */
async function loadSources() {
  const out = { sprint: null, work: [], meetings: [], messages: [], incidents: [], rota: [], docs: [], actions: [], decisions: [], dependencies: [], risks: [] };
  const file = window.CC_LIVE; let demo, mcp;
  await Promise.all(SOURCES.map(async s => {
    try {
      let got;
      if (file) {
        got = file.sources?.[s.key]; s.mode = 'live';
        if (!got) throw Error('not connected');
        if (got.error) throw Error(got.error);
      } else if (s.mode === 'live') {
        mcp ??= window.claude?.use('mcp');
        const m = await mcp;
        if (!m || !s.live) throw Error('not connected');
        got = await s.live(m);
      } else got = demo ??= undemo(window.CC_DEMO);
      for (const f of s.feeds) if (got[f] !== undefined) out[f] = tidy(f, got[f]);
      s.count = s.feeds.reduce((n, f) => n + (Array.isArray(out[f]) ? out[f].length : 0), 0);
      s.error = '';
    } catch (e) { s.error = e.message || 'failed'; s.count = 0; }
  }));
  return out;
}
