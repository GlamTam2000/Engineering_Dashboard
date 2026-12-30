const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = s => { const [y, m, d, h = 0, i = 0] = s.split(/[-T:]/).map(Number); return new Date(y, m - 1, d, h, i); };
const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysTo = s => Math.round((midnight(date(s)) - midnight(new Date())) / 864e5);
const dayName = s => { const n = daysTo(s); return s.startsWith('2099') ? 'no date' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : date(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
const when = s => s.length > 10 && !s.startsWith('2099') ? `${s.slice(11)} ${dayName(s)}` : dayName(s);
const passed = s => daysTo(s) < 0 || (s.length > 10 && date(s) < new Date());
const due = s => { const n = daysTo(s); return s.startsWith('2099') ? 'No due date' : n < 0 ? `${-n} day${n < -1 ? 's' : ''} late` : passed(s) ? `Was due ${when(s)}` : `Due ${when(s)}`; };
const dueLow = s => due(s).replace(/^[DWN]/, c => c.toLowerCase());
const dueHtml = s => `<span class="${passed(s) ? 'hot' : ''}">${esc(due(s))}</span>`;
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const word = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || String(n);
const LISTS = ['work', 'meetings', 'actions', 'decisions', 'messages', 'dependencies', 'incidents', 'risks', 'docs'];
const find = (d, id) => { for (const k of LISTS) { const x = d[k].find(i => i.id === id); if (x) return x; } };
const idBtn = id => `<button class="id" data-act="open" data-id="${esc(id)}">${esc(id)}</button>`;
const btn = (label, act, id = '', cls = '') => `<button class="${cls}" data-act="${act}" data-id="${esc(id)}">${esc(label)}</button>`;
const md = t => esc(t).split(/\n{2,}|\n(?=## )/).map(b => {
  const lines = b.split('\n'); let h = '', li = '';
  const flush = () => { if (li) h += `<ul>${li}</ul>`; li = ''; };
  for (const l of lines) {
    if (/^#+ /.test(l)) { flush(); h += `<h2>${l.replace(/^#+ /, '')}</h2>`; }
    else if (/^\s*([-*]|\d+\.) /.test(l)) li += `<li>${l.replace(/^\s*([-*]|\d+\.) /, '')}</li>`;
    else if (l.trim()) { flush(); h += `<p>${l}</p>`; }
  }
  flush(); return h;
}).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([A-Z][A-Z0-9]*-?\d+)\]/g, (_, i) => idBtn(i));

let raw = null, D = null, ui = { who: 'leadership', doc: '', all: false, tab: 'mine' }, drafts = {};
function merge() { // source records with your own changes on top
  D = { ...raw };
  for (const k of LISTS) D[k] = raw[k].map(x => Store.items[x.id] ? { ...x, ...Store.items[x.id] } : x);
  D.actions = [...Object.entries(Store.items).filter(([, v]) => v.added).map(([id, v]) => ({ id, ...v })), ...D.actions];
}
const sprintDays = () => { const o = []; if (!D.sprint) return o; for (let d = date(D.sprint.start), e = date(D.sprint.end); d <= e; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) o.push(iso(d)); return o; };
function sprint() {
  const s = D.work.filter(w => w.type === 'story' && w.sprint), sum = a => a.reduce((n, x) => n + x.points, 0), days = sprintDays(), today = iso(new Date());
  const total = sum(s), done = sum(s.filter(x => x.status === 'Done'));
  return { stories: s, total, done, left: total - done, days, daysLeft: days.filter(d => d >= today).length, blocked: s.filter(x => x.status === 'Blocked'),
    line: days.filter(d => d < today).map(d => total - sum(s.filter(x => x.doneOn && x.doneOn <= d))) };
}
const openDecisions = () => D.decisions.filter(x => !x.decided).sort((a, b) => a.due < b.due ? -1 : 1);
const openInc = () => D.incidents.filter(x => x.state !== 'Resolved').sort((a, b) => a.priority - b.priority);
const lateDeps = () => D.dependencies.filter(x => !x.received && daysTo(x.due) < 0);

/* ---------- views ---------- */
const hero = (h, p = '', more = '') => `<section class="hero band"><h1>${esc(h)}</h1>${p ? `<p>${esc(p)}</p>` : ''}${more}</section>`;
const head = (t, more = '') => `<div class="head"><h2>${esc(t)}</h2>${more}</div>`;
const actionRow = a => `<div class="row"><div><h3>${esc(a.title)}</h3><p class="soft small">${a.status === 'Done' ? `Done ${esc(dayName(a.doneOn || a.due))}` : dueHtml(a.due)} · ${a.owner === 'You' ? `from ${esc(a.from)}` : esc(a.owner)} · ${esc(a.source)}</p></div>
<div class="btns">${a.status === 'Done' ? btn('Reopen', 'reopen', a.id) : (a.owner === 'You' ? '' : btn('Draft follow-up', 'chase', a.id)) + btn('Done', 'done', a.id)}</div></div>`;
const decisionRow = x => `<div class="row"><div><h3>${esc(x.title)}</h3><p class="soft small">${x.decided ? `${esc(x.decided)}. Decided ${esc(dayName(x.decidedOn))}` : `${dueHtml(x.due)} · from ${esc(x.from)}`}</p></div><div class="btns">${x.decided ? btn('View', 'open', x.id) : btn('Decide', 'open', x.id, 'go')}</div></div>`;

function dayStrip() {
  const A = 8, B = 18, at = s => { const [h, m] = s.slice(11).split(':').map(Number); return Math.max(0, Math.min(100, (h + m / 60 - A) / (B - A) * 100)); };
  const ms = D.meetings.filter(m => daysTo(m.start) === 0).sort((a, b) => a.start < b.start ? -1 : 1), now = new Date(), nowPc = (now.getHours() + now.getMinutes() / 60 - A) / (B - A) * 100;
  let free = '', last = 5;
  for (const [s, e] of [...ms.map(m => [at(m.start), at(m.end)]), [95, 95]]) { if (s - last >= 10) { const h = (s - last) / 10; free += `<div class="free" style="left:${last}%;width:${s - last}%">${h % 1 ? h.toFixed(1).replace('.0', '') : h} h</div>`; } last = Math.max(last, e); }
  const dl = [...D.actions.filter(a => a.owner === 'You' && a.status !== 'Done'), ...openDecisions()].filter(x => x.due.length > 10 && daysTo(x.due) === 0).map(x => [at(x.due), x.due.slice(11), x.id.startsWith('DEC') ? 'decision' : 'pre-read'])
    .concat(openInc().filter(i => daysTo(i.target) === 0).map(i => [at(i.target), i.target.slice(11), 'incident target'])).sort((a, b) => a[0] - b[0]);
  const nowMark = nowPc > 0 && nowPc < 100 ? `<div class="now" style="left:${nowPc}%" title="Now"></div>` : '';
  return `<div class="scroll"><div class="day"><div class="lane tall"><span>Meetings</span><div class="track">${ms.map(m => `<button class="mt ${date(m.end) < now ? 'past' : ''}" data-act="open" data-id="${esc(m.id)}" title="${esc(m.start.slice(11) + ' ' + m.title)}" style="left:${at(m.start)}%;width:${Math.max(at(m.end) - at(m.start), 2.5)}%">${at(m.end) - at(m.start) < 4 ? '' : esc(m.title)}</button>`).join('')}${nowMark}</div></div>
<div class="lane"><span>Free</span><div class="track">${free}${nowMark}</div></div>
<div class="lane"><span>Deadlines</span><div class="track">${dl.map(([p, t, l], i) => `<div class="dl" style="left:${p}%"><i style="${i === dl.length - 1 && i ? 'right:auto;left:9px' : i && i < dl.length - 1 ? 'display:none' : ''}">${esc(t)} ${esc(l)}</i></div>`).join('')}${nowMark}</div></div>
<div class="lane axis"><span></span><div class="track">${[8, 10, 12, 14, 16].map(h => `<span class="hr" style="left:${(h - A) * 10}%">${pad(h)}:00</span>`).join('')}</div></div></div></div>`;
}
const AREAS = [['delivery', 'Delivery', 'delivery'], ['meetings', 'Meetings', 'meetings'], ['service', 'Service', 'service'], ['actions', 'My actions', 'actions']];
const partOfDay = (h = new Date().getHours()) => h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
const settled = ids => ids?.length && ids.every(i => { const x = find(D, i); return x && (x.status === 'Done' || x.decided || x.received || x.state === 'Resolved' || (x.transcript && x.notes)); });
let writing = false, briefNote = '';
const savedBrief = () => { const b = Store.items.brief; if (b?.day === iso(new Date())) return b; const f = window.CC_LIVE; return f?.brief && f.updated?.slice(0, 10) === iso(new Date()) ? { data: f.brief, at: f.updated.slice(11, 16) } : null; };
function briefing() {
  const mine = savedBrief(), b = mine?.data || basicBrief(D), p = partOfDay();
  return `<section class="sky ${p} band"><svg class="scene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="halo" cx="960" cy="${p === 'afternoon' ? 110 : 190}" r="150"/><circle class="sun" cx="960" cy="${p === 'afternoon' ? 110 : 190}" r="92"/><path class="h1" d="M0 290C180 210 330 250 520 285S900 190 1200 270V420H0Z"/><path class="h2" d="M0 340C220 270 420 350 640 320S1010 270 1200 335V420H0Z"/><path class="h3" d="M0 385C260 335 520 400 760 370S1080 350 1200 380V420H0Z"/></svg>
<div class="hello"><h1>Good ${p}, ${esc(ME)}.</h1><p class="lead">Here's what needs your attention today.</p><p class="one">${esc(b.first)}</p></div>
<div class="cards">${AREAS.map(([k, n, v]) => `<article class="c-${k}"><h2><a href="#${v}">${n}</a></h2><ul>${(Array.isArray(b[k]) ? b[k] : []).slice(0, 3).map(x => `<li class="${settled(x.ids) ? 'over' : ''}">${esc(x.text)}${(x.ids || []).filter(i => find(D, i)).slice(0, 3).map(i => ' ' + idBtn(i)).join('')}</li>`).join('') || '<li>Nothing to report.</li>'}</ul></article>`).join('')}</div>
<div class="by"><span role="status">${writing ? 'Claude is writing your briefing. This version comes straight from your records.' : mine ? `Written by Claude at ${esc(mine.at)}.` : esc(briefNote || 'Worked out from your records.')}</span>${window.claude ? `<button data-act="rebrief" ${writing ? 'disabled' : ''}>Write it again</button>` : ''}</div></section>`;
}
async function writeBrief(force) { // runs by itself once a day, the first time the page is opened
  if (writing || !raw || (!force && savedBrief())) return;
  const redraw = () => view() === 'day' && draw(), say = await claudeReady();
  if (!say || writing || (!force && savedBrief())) return;
  writing = true; redraw();
  try {
    const r = await say.json(`${HOUSE.replace('Name the record ids you rely on, in brackets, like [ICS-113]. ', '')}\n\n${AGENTS.brief(D, basicBrief(D))}`);
    const list = k => (Array.isArray(r?.[k]) ? r[k] : []).filter(p => p?.text).slice(0, 3).map(p => ({ text: String(p.text), ids: (Array.isArray(p.ids) ? p.ids : []).map(String) }));
    const data = { first: String(r?.first || ''), delivery: list('delivery'), meetings: list('meetings'), service: list('service'), actions: list('actions') };
    if (!data.first || !AREAS.some(([k]) => data[k].length)) throw Error('empty');
    Store.put('brief', { day: iso(new Date()), at: new Date().toTimeString().slice(0, 5), data }); briefNote = '';
  } catch (e) { briefNote = `${why(e)} This version comes straight from your records.`; }
  writing = false; redraw();
}
const QACT = { Decision: ['Decide', 'open'], Incident: ['Open', 'open'], Dependency: ['Draft follow-up', 'chase'], Meeting: ['Prepare', 'prep'], Escalation: ['Open', 'open'], Action: ['Open', 'open'] };
const VIEWS = {
  day: ['My day', () => {
    const q = rank(D), shown = ui.all ? q : q.slice(0, 6);
    const esca = D.messages.filter(m => !m.done), mine = D.actions.filter(a => a.owner === 'You' && a.status !== 'Done').sort((a, b) => a.due < b.due ? -1 : 1);
    return briefing() + `<section class="strip band"><h2>Your day</h2>${dayStrip()}</section>` +
    `<div class="work band"><div class="two"><section>${head('What needs you, in order')}
${shown.map((x, i) => `<div class="row q k-${x.kind.toLowerCase()} ${i ? '' : 'first'}"><span class="n">${i + 1}</span><div><h3>${esc(x.item.title || x.item.text)}</h3><p class="soft small">${esc(x.kind)} · ${esc(x.why.join(' · '))}</p></div><div class="btns">${btn(...QACT[x.kind].slice(0, 1), QACT[x.kind][1], x.id, i ? '' : 'go')}${btn('Snooze', 'snooze', x.id, 'text')}</div></div>`).join('') || '<p class="empty">The queue is clear.</p>'}
${q.length > 6 ? btn(ui.all ? 'Show fewer' : `Show ${q.length - 6} more`, 'all', '', 'text') : ''}</section>
<div class="stackd"><section>${head('Escalations to you')}${esca.map(m => `<div class="row"><div><h3>${esc(m.from)}</h3><p>${esc(m.text)}</p><p class="soft small">${esc(m.channel)}, ${esc(when(m.at))}</p></div><div class="btns">${btn('Handled', 'handled', m.id)}</div></div>`).join('') || '<p class="empty">None waiting.</p>'}</section>
<section>${head('Your open actions')}${mine.slice(0, 5).map(a => `<div class="row"><div><h3>${esc(a.title)}</h3><p class="soft small">${dueHtml(a.due)}</p></div><div class="btns">${btn('Done', 'done', a.id)}</div></div>`).join('') || '<p class="empty">None open.</p>'}</section></div></div></div>`;
  }],
  delivery: ['Delivery', () => {
    const s = sprint(); if (!D.sprint) return hero('Delivery') + '<p class="pad">No sprint data.</p>';
    const ideal = Math.round(s.total * (1 - s.line.length / s.days.length)), now = s.line.at(-1) ?? s.total, gap = now - ideal;
    const pts = id => { const st = D.work.filter(w => w.type === 'story' && (w.parent === id || D.work.find(e => e.id === w.parent)?.parent === id)); const t = st.reduce((n, x) => n + x.points, 0), d = st.filter(x => x.status === 'Done').reduce((n, x) => n + x.points, 0); return { t, d, pc: t ? Math.round(d / t * 100) : 0, blocked: st.filter(x => x.status === 'Blocked').length }; };
    return hero(gap > 3 ? `${D.sprint.name} is ${gap} points behind plan` : gap < -3 ? `${D.sprint.name} is ${-gap} points ahead of plan` : `${D.sprint.name} is on plan`, `Goal: ${D.sprint.goal}.`,
      `<div class="stats"><div><b>${s.done}/${s.total}</b><span>points done</span></div><div><b>${s.daysLeft}</b><span>working days left, with today</span></div><div><b>${s.blocked.length}</b><span>stories blocked</span></div><div><b>${s.stories.filter(x => x.status === 'In progress' || x.status === 'In review').length}</b><span>in progress or review</span></div></div><div class="mt2">${btn('Forecast this sprint', 'forecast', '', 'go')}</div>`) +
    `<div class="work band"><div class="two"><section>${head('Points left in the sprint')}<div class="chart" id="burn"></div><details><summary>Show as a table</summary><div class="scroll"><table><tr><th>Day</th><th>Left</th><th>Plan</th></tr>${s.days.map((d, i) => `<tr><td>${esc(date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}</td><td>${s.line[i] ?? ''}</td><td>${Math.round(s.total * (1 - (i + 1) / s.days.length))}</td></tr>`).join('')}</table></div></details></section>
<section>${head('Blocked now')}${s.blocked.map(w => { const b = find(D, w.blockedBy); return `<div class="row"><div><h3>${esc(w.title)}</h3><p class="small soft">${idBtn(w.id)} · ${esc(w.owner)} · <span class="hot">blocked since ${esc(w.blockedSince.startsWith('2099') ? 'an unknown date' : dayName(w.blockedSince))}</span></p><p class="small">${b ? `Waiting on ${esc(b.owner)}, ${esc(b.team)}.` : ''}</p></div><div class="btns">${b ? btn('Draft follow-up', 'chase', b.id) : ''}</div></div>`; }).join('') || '<p class="empty">Nothing is blocked.</p>'}</section></div>
<section>${head('Features and milestones')}${D.work.filter(w => w.type === 'feature').map((f, i) => { const p = pts(f.id); return `<details class="f" ${i ? '' : 'open'}><summary><span class="fs"><span><b>${esc(f.title)}</b><br><span class="soft small">${esc(f.milestone)}, ${esc(dueLow(f.due))}${p.blocked ? ` · <span class="hot">${count(p.blocked, 'blocked story', 'blocked stories')}</span>` : ''}</span></span><span class="small">${p.d} of ${p.t} points done<span class="bar" style="display:block;margin-top:5px"><i style="width:${p.pc}%"></i></span></span></span></summary>
${D.work.filter(e => e.parent === f.id).map(e => { const ep = pts(e.id); return `<div class="epic"><h3>${esc(e.title)}</h3><p class="soft small">${esc(e.id)} · ${esc(e.owner)} · ${ep.d} of ${ep.t} points</p>${D.work.filter(w => w.parent === e.id).map(w => `<div class="st"><span>${idBtn(w.id)}</span><span>${esc(w.title)}</span><span>${esc(w.owner)}</span><span class="${w.status === 'Blocked' ? 'hot' : ''}">${esc(w.status)}, ${w.points}</span></div>`).join('')}</div>`; }).join('')}</details>`; }).join('')}</section></div>`;
  }],
  meetings: ['Meetings', () => {
    const now = new Date(), up = D.meetings.filter(m => date(m.end) >= now).sort((a, b) => a.start < b.start ? -1 : 1), past = D.meetings.filter(m => date(m.end) < now && m.transcript).sort((a, b) => a.start < b.start ? 1 : -1), todo = past.filter(m => !m.notes).length;
    return hero(todo ? `${word(todo)} meeting${todo > 1 ? 's' : ''} still to turn into actions` : 'Every meeting has been written up', 'Claude proposes actions and decisions from the transcript. Nothing joins your tracker until you accept it.') +
    `<div class="work band"><div class="two"><section>${head('Coming up')}${up.map(m => `<div class="row"><div><h3>${esc(m.title)}</h3><p>${esc(m.agenda)}</p><p class="soft small">${esc(m.start.slice(11))} to ${esc(m.end.slice(11))} ${esc(dayName(m.start))} · ${m.attendees.length > 3 ? count(m.attendees.length, 'person', 'people') : esc(m.attendees.join(', '))}</p></div><div class="btns">${btn('Prepare', 'prep', m.id, m.prep ? 'go' : '')}</div></div>`).join('') || '<p class="empty">Nothing coming up.</p>'}</section>
<section>${head('Finished')}${past.map(m => `<div class="row" style="grid-template-columns:minmax(0,1fr)"><div><h3>${esc(m.title)}</h3><p class="soft small">${esc(when(m.start))}</p>${m.notes ? `<p>${esc(m.notes.summary)}</p>${m.notes.decisions.map(x => `<p><b>Decided:</b> ${esc(x)}</p>`).join('')}<p class="small soft">${count(m.notes.actions.length, 'action')} in your tracker</p>` : ''}</div><div class="btns" style="justify-content:flex-start">${m.notes ? '' : btn('Extract actions', 'extract', m.id, 'go')}${btn('Transcript', 'open', m.id)}</div></div>`).join('') || '<p class="empty">No transcripts yet.</p>'}</section></div></div>`;
  }],
  actions: ['Actions', () => {
    const A = D.actions, by = (a, b) => a.due < b.due ? -1 : 1, T = {
      mine: ['Mine', A.filter(a => a.owner === 'You' && a.status !== 'Done').sort(by)], delegated: ['Delegated', A.filter(a => a.owner !== 'You' && a.status !== 'Done').sort(by)],
      decisions: ['Decisions', openDecisions()], done: ['Completed', [...A.filter(a => a.status === 'Done'), ...D.decisions.filter(x => x.decided)].sort((a, b) => (a.doneOn || a.decidedOn) < (b.doneOn || b.decidedOn) ? 1 : -1)] };
    const late = [...T.mine[1], ...T.delegated[1]].filter(a => daysTo(a.due) < 0).length, people = [...new Set(D.work.map(w => w.owner))].filter(p => p !== 'You');
    return hero(late ? `${word(late)} action${late > 1 ? 's are' : ' is'} late` : 'No actions are late', `${count(T.mine[1].length, 'action')} with you, ${T.delegated[1].length} with other people, ${count(T.decisions[1].length, 'decision')} to make.`) +
    `<div class="work band"><section><form class="line add" id="add-form"><input id="add-title" aria-label="New action" placeholder="Add an action" required maxlength="200"><select id="add-owner" aria-label="Owner"><option>You</option>${people.map(p => `<option>${esc(p)}</option>`).join('')}</select><input id="add-due" type="date" aria-label="Due date" required><button class="go">Add</button></form></section>
<section><div class="head"><div class="seg">${Object.entries(T).map(([k, [n, l]]) => `<button data-act="tab" data-id="${k}" aria-pressed="${ui.tab === k}">${n} ${l.length}</button>`).join('')}</div></div>${T[ui.tab][1].map(x => x.options ? decisionRow(x) : actionRow(x)).join('') || '<p class="empty">Nothing here.</p>'}</section></div>`;
  }],
  dependencies: ['Dependencies', () => {
    const open = D.dependencies.filter(x => !x.received).sort((a, b) => a.due < b.due ? -1 : 1), late = lateDeps(), got = D.dependencies.filter(x => x.received), own = D.actions.filter(a => a.owner !== 'You' && a.status !== 'Done' && daysTo(a.due) < 0);
    return hero(late.length ? `${word(late.length)} team${late.length > 1 ? 's owe' : ' owes'} us something late` : 'No team is late', late.length ? `Together they hold up ${count(new Set(late.flatMap(x => x.blocks)).size, 'story', 'stories')}.` : '') +
    `<div class="work band"><section>${head('What we need from other teams')}${open.map(x => { const f = find(D, x.feature); return `<div class="row"><div><h3>${esc(x.title)}</h3><p class="soft small">${dueHtml(x.due)} · ${esc(x.status)} · last contact ${esc(dayName(x.lastContact))}</p><div class="chain"><span class="${daysTo(x.due) < 0 ? 'bad' : ''}">${esc(x.team)}, ${esc(x.owner)}</span>${x.blocks.length ? '<b>blocks</b>' + x.blocks.map(b => `<span>${esc(b)} ${esc(find(D, b)?.title)}</span>`).join('') : ''}${f ? `<b>needed for</b><span>${esc(f.milestone)}, ${esc(dayName(f.due))}</span>` : ''}</div></div><div class="btns">${btn('Draft follow-up', 'chase', x.id, daysTo(x.due) < 0 ? 'go' : '')}${btn('Received', 'received', x.id)}</div></div>`; }).join('') || '<p class="empty">Nothing outstanding.</p>'}</section>
<section>${head('Late follow-ups inside the team')}${own.map(actionRow).join('') || '<p class="empty">None late.</p>'}</section>
${got.length ? `<section>${head('Received')}${got.map(x => `<div class="row"><div><h3>${esc(x.title)}</h3><p class="soft small">${esc(x.team)}</p></div><div class="btns">${btn('Undo', 'unreceived', x.id)}</div></div>`).join('')}</section>` : ''}</div>`;
  }],
  service: ['Service', () => {
    const o = openInc(), un = o.filter(i => !i.assignee).length, over = o.filter(i => date(i.target) < new Date()).length, lv = { High: 3, Medium: 2, Low: 1 };
    return hero(`${word(o.length)} open incident${o.length === 1 ? '' : 's'}${o.length ? `, ${over ? word(over).toLowerCase() : 'none'} past target` : ''}`, un ? `${word(un)} ${un > 1 ? 'have' : 'has'} no owner.` : 'Every one has an owner.', `<div class="mt2">${btn('Assess our position', 'assess', '', 'go')}</div>`) +
    `<div class="work band"><section>${head('Unresolved')}${o.map(i => `<div class="row"><div><h3>${esc(i.title)}</h3><p>${esc(i.impact)} ${esc(i.next)}</p><p class="small soft">${idBtn(i.id)} · priority ${i.priority} · ${esc(i.state)} · ${i.assignee ? esc(i.assignee) : '<span class="hot">no owner</span>'} · <span class="${date(i.target) < new Date() ? 'hot' : ''}">target ${esc(when(i.target))}</span></p></div><div class="btns">${btn('Open', 'open', i.id)}</div></div>`).join('') || '<p class="empty">None open.</p>'}</section>
<div class="two"><section>${head('Operational risks')}${[...D.risks].sort((a, b) => lv[b.likelihood] * lv[b.impact] - lv[a.likelihood] * lv[a.impact]).map(r => `<div class="row"><div><h3>${esc(r.title)}</h3><p>${esc(r.mitigation)}</p><p class="small soft">${esc(r.likelihood)} likelihood, ${esc(r.impact.toLowerCase())} impact · ${esc(r.trend.toLowerCase())} · ${esc(r.owner)}</p></div></div>`).join('')}</section>
<section>${head('Who is on support')}${D.rota.map(r => `<div class="row"><div><h3>${esc(r.week)}</h3><p>First: ${esc(r.primary || 'nobody')}</p><p class="${r.secondary ? '' : 'hot'}">Second: ${esc(r.secondary || 'nobody yet')}</p></div></div>`).join('')}</section></div></div>`;
  }],
  knowledge: ['Knowledge', () => hero('Search decisions, designs and standards', '', `<form class="line" id="doc-form" style="max-width:760px"><input id="doc-q" aria-label="Search documents" placeholder="For example: where should permissions sit?" value="${esc(ui.doc)}"><button class="go">Ask Claude</button></form>`) + `<div class="work band" id="doc-list">${docList()}</div>`],
  report: ['Report', () => hero('Weekly engineering report', 'Built from this week\'s records. Edit it here, or ask Claude to write it up for the reader you choose.') +
    `<div class="work band"><section><div class="head"><div class="seg">${[['leadership', 'For leadership'], ['team', 'For the team']].map(([k, n]) => `<button data-act="who" data-id="${k}" aria-pressed="${ui.who === k}">${n}</button>`).join('')}</div><div class="btns">${btn('Write with Claude', 'write', '', 'go')}${btn('Copy', 'copyrep')}${btn('Start again from data', 'freshrep', '', 'text')}</div></div><textarea class="rep mt2" id="rep" aria-label="Report">${esc(Store.items['report-' + ui.who]?.text ?? reportDraft())}</textarea></section></div>`],
  sources: ['Sources', () => hero('Where everything comes from', `${SOURCES.filter(s => s.mode === 'live' && !s.error).length} of ${SOURCES.length} sources are live. ${window.CC_LIVE ? `Last refreshed at ${when(String(window.CC_LIVE.updated || NO_DATE).slice(0, 16))}.` : 'The rest use demo data until you connect them at work.'}`) +
    `<div class="work band"><section>${head('Sources')}${SOURCES.map(s => `<div class="row"><div><h3>${esc(s.name)}</h3><p>${esc(s.gives)}</p><p class="small soft">Connector: ${esc(s.connector)} · ${count(s.count || 0, 'record')}</p></div><b class="${s.error ? 'hot' : ''}">${s.error ? `Could not be read: ${esc(s.error)}` : s.mode === 'live' ? 'Live' : 'Demo data'}</b></div>`).join('')}</section>
<section>${head('Your changes')}<p class="mt2">${count(Object.keys(Store.items).filter(k => k !== 'brief').length, 'change')} saved in ${esc(Store.where)}.</p><div class="mt2">${btn(ui.sure ? 'Press again to clear them all' : 'Clear my changes', 'reset')}</div></section></div>`],
};
function docList() {
  const words = ui.doc.toLowerCase().split(/\W+/).filter(w => w.length > 2 && !'the and for are how what where when should does our with long can'.split(' ').includes(w)), stem = w => w.replace(/(ies|es|s|ing|ed)$/, '');
  const hits = D.docs.map(x => { const t = (x.title + ' ' + x.type).toLowerCase(), b = x.body.toLowerCase(); return { x, n: words.reduce((n, w) => n + (t.includes(stem(w)) ? 3 : 0) + (b.includes(stem(w)) ? 1 : 0), 0) }; }).filter(h => !words.length || h.n).sort((a, b) => b.n - a.n);
  return `<section>${head(words.length ? count(hits.length, 'match', 'matches') : count(hits.length, 'document'))}${hits.map(({ x }) => `<div class="row"><div><h3>${esc(x.title)}</h3><p>${esc(x.body.split('. ')[0])}.</p><p class="soft small">${esc(x.type)} · ${esc(x.status)} · ${esc(x.owner)} · updated ${esc(dayName(x.updated))}</p></div><div class="btns">${btn('Read', 'open', x.id)}</div></div>`).join('') || '<p class="empty">No document mentions that. Try fewer words, or ask Claude.</p>'}</section>`;
}
const friday = () => { const d = new Date(); d.setDate(d.getDate() + (5 - d.getDay() + 7) % 7); return d; };
function reportDraft() {
  const s = sprint(), wk = x => x && daysTo(x) >= -7 && daysTo(x) <= 0, L = a => a.length ? a.map(x => '- ' + x).join('\n') : '- None';
  const open = openInc(), lead = ui.who === 'leadership';
  return `Engineering summary, week ending ${friday().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}

Overall
${D.sprint?.name || 'This sprint'} has ${s.done} of ${s.total} points done with ${count(s.daysLeft, 'working day')} left, and ${count(s.blocked.length, 'story', 'stories')} blocked by other teams.

Achievements
${L(D.work.filter(w => w.type === 'story' && wk(w.doneOn)).map(w => w.title))}

Milestones
${L(D.work.filter(w => w.type === 'feature').map(f => `${f.milestone} (${f.title}): ${dueLow(f.due)}`))}

Risks
${L(D.risks.filter(r => lead ? r.impact === 'High' : true).map(r => `${r.title}. ${r.mitigation}`))}

Service
${L([`${count(open.length, 'incident')} open, ${open.filter(i => i.priority <= 2).length} of them major`, ...open.filter(i => i.priority <= 2).map(i => `${i.title}. ${i.next}`)])}

Decisions made
${L(D.decisions.filter(x => wk(x.decidedOn)).map(x => `${x.title}: ${x.decided}`))}

${lead ? 'Help needed' : 'Waiting on other teams'}
${L(lateDeps().map(x => `${x.title}, from ${x.team}, ${dueLow(x.due)}`))}`;
}
function burn() {
  const el = $('#burn'); if (!el || !el.clientWidth) return;
  const s = sprint(), w = el.clientWidth, h = 230, l = 30, b = 26, n = s.days.length, X = i => l + i * (w - l - 44) / n, Y = v => 8 + (1 - v / s.total) * (h - b - 8), pts = [s.total, ...s.line];
  const ticks = [0, Math.round(s.total / 2), s.total];
  el.innerHTML = `<svg role="img" aria-label="Points left: ${pts.at(-1)} of ${s.total} at the end of the last working day"><g stroke="var(--line)">${ticks.map(t => `<path d="M${l} ${Y(t)}H${w - 44}"/>`).join('')}</g><g fill="var(--soft)" font-size="13">${ticks.map(t => `<text x="0" y="${Y(t) + 4}">${t}</text>`).join('')}<text x="${l}" y="${h - 4}">Start</text><text x="${X(n)}" y="${h - 4}" text-anchor="end">${esc(date(D.sprint.end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</text><text x="${X(n * .72) + 8}" y="${Y(s.total * .28) - 8}">Plan</text></g>
<path d="M${X(0)} ${Y(s.total)}L${X(n)} ${Y(0)}" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="4 5" fill="none"/><path d="M${pts.map((v, i) => X(i) + ' ' + Y(v)).join('L')}" stroke="var(--link)" stroke-width="2.5" fill="none"/><circle cx="${X(pts.length - 1)}" cy="${Y(pts.at(-1))}" r="5" fill="var(--link)" stroke="var(--bg)" stroke-width="2"/><text x="${X(pts.length - 1) + 10}" y="${Y(pts.at(-1)) - 6}" font-weight="700" fill="var(--ink)">${pts.at(-1)} left</text><circle id="dot" r="5" fill="var(--link)" visibility="hidden"/></svg><div class="tip" hidden></div>`;
  const tip = el.querySelector('.tip'), dot = el.querySelector('#dot');
  el.onpointermove = e => { const i = Math.max(0, Math.min(pts.length - 1, Math.round((e.clientX - el.getBoundingClientRect().left - l) / (X(1) - X(0))))); tip.hidden = false; tip.textContent = `${i ? date(s.days[i - 1]).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Start'}: ${pts[i]} left`; tip.style.left = Math.max(70, X(i)) + 'px'; tip.style.top = Y(pts[i]) + 'px'; dot.setAttribute('cx', X(i)); dot.setAttribute('cy', Y(pts[i])); dot.setAttribute('visibility', 'visible'); };
  el.onpointerleave = () => { tip.hidden = true; dot.setAttribute('visibility', 'hidden'); };
}
const burnRo = new ResizeObserver(burn);

/* ---------- drawing ---------- */
const view = () => VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'day';
let waiting = false;
function draw(force) {
  if (!raw) return;
  const f = document.activeElement;
  if (!force && f?.matches('#main input,#main textarea,#main select')) { waiting = true; return; } // never redraw under someone typing
  waiting = false; merge();
  const v = view(); document.body.dataset.v = v; const n = { actions: D.actions.filter(a => a.owner === 'You' && a.status !== 'Done').length, dependencies: lateDeps().length, service: openInc().length };
  $('#nav').innerHTML = Object.entries(VIEWS).map(([k, [t]]) => `<a href="#${k}" class="v-${k}" ${k === v ? 'aria-current="page"' : ''}>${t}${n[k] ? ` <b>${n[k]}</b>` : ''}</a>`).join('');
  const bad = SOURCES.filter(s => s.error);
  $('#main').innerHTML = (bad.length ? `<p class="band warn" style="margin:0;max-width:none">${esc(bad.map(s => s.name).join(', '))} could not be read, so this page is incomplete.</p>` : '') + (window.CC_LIVE && String(window.CC_LIVE.updated).slice(0, 10) !== iso(new Date()) ? '<p class="band warn" style="margin:0;max-width:none">This is not today\'s data. Run the refresh to update it.</p>' : '') + VIEWS[v][1]();
  for (const id of ['add-title', 'add-due', 'add-owner', 'doc-q']) if (drafts[id] && $('#' + id)) $('#' + id).value = drafts[id];
  burnRo.disconnect(); if ($('#burn')) burnRo.observe($('#burn'));
}
let toastT;
function toast(t, undo) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3500); }
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast('Copying is blocked here. Select the text instead.'); } };

/* ---------- side panel ---------- */
let abort, output = '', ask = '', run = 0;
const offline = '<p>Claude cannot be reached from a page opened on your own computer. Copy this request and paste it into Claude to get the answer.</p>';
function panel(title, body) { abort?.abort(); run++; $('#panel-in').innerHTML = `<div class="head"><h2 id="panel-title">${esc(title)}</h2>${btn('Close', 'close')}</div><div id="body">${body}</div>`; if (!$('#panel').open) $('#panel').showModal(); $('#panel').scrollTop = 0; }
async function agent({ title, prompt }, then) {
  panel(title, `<div class="md" id="out" aria-live="polite"><p class="soft">Reading your records.</p></div><div class="btns mt2" id="out-b">${btn('Stop', 'stop')}</div>`);
  const mine = run, ok = () => mine === run, say = await claudeReady();
  if (!ok()) return;
  if (!say) { ask = `${HOUSE}\n\n${prompt}`; $('#out').innerHTML = offline; $('#out-b').innerHTML = btn('Copy the request', 'copyask', '', 'go'); return; }
  abort = new AbortController(); output = '';
  try {
    const r = await say(`${HOUSE}\n\n${prompt}`, { signal: abort.signal, onText: ({ text }) => { if (ok() && text) { output = text; $('#out').innerHTML = md(text); } } });
    if (!ok()) return;
    output = r.text; $('#out').innerHTML = md(output) + (r.truncated ? '<p class="soft">The answer was cut short.</p>' : '');
    $('#out-b').innerHTML = btn('Copy', 'copyout', '', 'go') + (then ? btn(then[0], then[1]) : '');
  } catch (e) { if (!ok()) return; $('#out').insertAdjacentHTML('beforeend', `<p class="hot">${esc(abort.signal.aborted ? 'Stopped.' : why(e))}</p>`); $('#out-b').innerHTML = output ? btn('Copy', 'copyout') : ''; }
}
let proposed;
async function extract(m) {
  if (m.proposed) { panel(m.title, '<div id="out"></div>'); return propose(m, m.proposed); } // already read by the refresh on your computer
  panel(m.title, `<div id="out"><p class="soft">Reading the transcript.</p></div>`);
  const mine = run, say = await claudeReady(); if (mine !== run) return;
  if (!say) { ask = `${HOUSE}\n\n${AGENTS.extract(m).prompt}`; $('#out').innerHTML = offline + btn('Copy the request', 'copyask', '', 'go'); return; }
  abort = new AbortController();
  try {
    const r = await say.json(`${HOUSE}\n\n${AGENTS.extract(m).prompt}`, { signal: abort.signal }); if (mine !== run) return;
    propose(m, r);
  } catch (e) { if (mine === run) $('#out').innerHTML = `<p class="hot">${esc(why(e))}</p>${btn('Try again', 'extract', m.id)}`; }
}
function propose(m, r) {
    proposed = { m, summary: String(r?.summary || ''), decisions: (r?.decisions || []).map(String), actions: (r?.actions || []).filter(a => a?.title).map(a => {
      const d = date(m.start), k = Number.isInteger(a.days) && a.days >= 0 ? Math.min(a.days, 60) : 5; for (let i = 0; i < k;) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) i++; }
      return { title: String(a.title), owner: ['You', ...m.attendees].includes(a.owner) ? a.owner : 'You', due: iso(d), guess: !Number.isInteger(a.days), who: a.owner && !['You', ...m.attendees].includes(a.owner) ? String(a.owner) : '', quote: String(a.quote || ''), sure: !a.quote || !m.transcript || m.transcript.includes(String(a.quote).trim()) }; }) };
    $('#out').innerHTML = `<p>${esc(proposed.summary)}</p>${proposed.decisions.map(x => `<p><b>Decided:</b> ${esc(x)}</p>`).join('')}<h3 class="mt2">Proposed actions</h3>${proposed.actions.map((a, i) => `<label class="opt"><input type="checkbox" id="p${i}" checked><span><b>${esc(a.title)}</b><br><span class="small">${esc(a.owner)}, due ${esc(dayName(a.due))}${a.guess ? ' (no date was said, so this is a guess)' : ''}${a.who ? ` (Claude named ${esc(a.who)}, who was not in the meeting, so check the owner)` : ''}</span><br><span class="small soft">“${esc(a.quote)}”${a.sure ? '' : ' (not an exact quote, check it)'}</span></span></label>`).join('') || '<p class="soft">None found.</p>'}<div class="btns mt2">${btn('Add ticked to my tracker', 'accept', '', 'go')}</div>`;
}
function open(id) {
  const x = find(D, id); if (!x) return toast(`${id} is not in the current records`);
  const links = (x.links || []).length ? `<h3 class="mt2">Linked</h3>${x.links.map(i => { const l = find(D, i); return l ? `<p>${idBtn(i)} ${esc(l.title || l.text)}</p>` : ''; }).join('')}` : '';
  if (x.options) return panel(x.title, `<p>${esc(x.context)}</p>${x.decided ? `<p class="quote mt2"><b>${esc(x.decided)}</b>\n${esc(x.note || '')}</p>${raw.decisions.find(r => r.id === id)?.decided ? '' : `<div class="mt2">${btn('Reopen', 'undecide', id)}</div>`}` : `<p class="soft">${dueHtml(x.due)}, asked by ${esc(x.from)}. If it waits: ${esc(x.waiting)}</p>
<form id="dec-form" data-id="${esc(id)}">${x.options.map((o, i) => `<label class="opt"><input type="radio" name="o" id="o${i}" value="${i}" required><span><b>${esc(o.name)}</b><br>${esc(o.trade)}</span></label>`).join('')}<label class="fld">Why (kept with the decision)<textarea id="dec-note" rows="3"></textarea></label><div class="btns mt2"><button class="go">Record decision</button><button type="button" data-act="advise" data-id="${esc(id)}">Ask Claude for advice</button></div></form>`}${links}`);
  if (x.body) return panel(x.title, `<p class="soft">${esc(x.type)}, ${esc(x.status.toLowerCase())}. ${esc(x.owner)}, updated ${esc(dayName(x.updated))}.</p><p>${esc(x.body)}</p>`);
  if (x.start) return panel(x.title, `<p class="soft">${esc(when(x.start))} to ${esc(x.end.slice(11))}. ${esc(x.attendees.join(', '))}.</p><p>${esc(x.agenda)}</p>${x.transcript ? `<p class="quote">${esc(x.transcript)}</p>` : `<div class="mt2">${btn('Prepare', 'prep', id, 'go')}</div>`}${links}`);
  const facts = [['Owner', x.owner ?? x.assignee], ['Team', x.team], ['From', x.from], ['Status', x.status ?? x.state], ['Priority', x.priority], ['Points', x.points], ['Due', x.due && due(x.due)], ['Target', x.target && when(x.target)], ['Opened', x.opened && when(x.opened)], ['Service', x.service], ['Impact', x.impact], ['Next step', x.next], ['Mitigation', x.mitigation], ['Blocked by', x.blockedBy]].filter(f => f[1] !== undefined && f[1] !== '');
  panel(x.title || x.from, `<p class="soft">${esc(id)}</p>${x.text ? `<p class="quote">${esc(x.text)}</p>` : ''}<table>${facts.map(([k, v]) => `<tr><th>${k}</th><td>${LISTS.some(l => D[l].some(i => i.id === v)) ? idBtn(v) : esc(v)}</td></tr>`).join('')}</table>${id.startsWith('ACT') || x.added ? `<div class="btns mt2">${x.status === 'Done' ? '' : btn('Done', 'done', id, 'go')}</div>` : ''}${links}`);
}
const ACT = {
  open: id => open(id), close: () => { abort?.abort(); run++; $('#panel').close(); }, stop: () => abort?.abort(), copyout: () => copy(output),
  all: () => { ui.all = !ui.all; draw(true); }, tab: id => { ui.tab = id; draw(true); }, who: id => { ui.who = id; draw(true); },
  done: id => { Store.put(id, { status: 'Done', doneOn: iso(new Date()) }); $('#panel').close(); toast('Done. You can reopen it under Completed.'); draw(true); },
  reopen: id => { Store.put(id, { status: 'Open' }); draw(true); }, handled: id => { Store.put(id, { done: true }); toast('Marked as handled'); draw(true); },
  received: id => { Store.put(id, { received: iso(new Date()) }); draw(true); }, unreceived: id => { Store.put(id, { received: '' }); draw(true); },
  undecide: id => { Store.put(id, { decided: '', decidedOn: '', note: '' }); $('#panel').close(); draw(true); },
  snooze: id => { Store.put(id, { snooze: iso(workday(1)) }); toast('Back in your queue on the next working day'); draw(true); },
  rebrief: () => writeBrief(true), copyask: () => copy(ask), forecast: () => agent(AGENTS.delivery(D)), assess: () => agent(AGENTS.incidents(D)),
  prep: id => agent(AGENTS.prep(D, find(D, id))), chase: id => agent(AGENTS.chase(D, find(D, id))), advise: id => agent(AGENTS.decide(D, find(D, id)), ['Back to the decision', 'back', id]) && (ui.back = id), back: () => open(ui.back),
  extract: id => extract(find(D, id)),
  accept: () => {
    const { m, summary, decisions, actions } = proposed, ids = [];
    actions.forEach((a, i) => { if (!$('#p' + i).checked) return; const id = `ACT-${Date.now()}${i}`; ids.push(id); Store.put(id, { added: true, title: a.title, owner: a.owner, due: a.due, from: 'You', source: 'Meeting', links: [m.id] }); });
    Store.put(m.id, { notes: { summary, decisions, actions: ids } }); $('#panel').close(); toast(`${count(ids.length, 'action')} added`); draw(true);
  },
  ask: () => { panel('Ask Claude', `<p class="soft">Ask about anything on these pages.</p><form class="line" id="ask-form"><input id="ask-q" aria-label="Question" placeholder="Your question" value="${esc(drafts['ask-q'] || '')}" required><button class="go">Ask</button></form><div class="btns mt2">${['What have I missed?', 'Who is overloaded this week?', 'What could stop the pilot?'].map(q => `<button data-act="quick" data-id="${esc(q)}">${esc(q)}</button>`).join('')}</div>`); $('#ask-q').focus(); },
  quick: q => agent(AGENTS.ask(D, q)),
  write: () => agent(AGENTS.report(D, $('#rep').value, ui.who === 'leadership' ? 'senior leaders who do not know the technical detail' : 'the engineering team'), ['Use as my report', 'userep']),
  userep: () => { Store.put('report-' + ui.who, { text: output.replace(/^## /gm, '').replace(/\*\*/g, '') }); $('#panel').close(); draw(true); },
  copyrep: () => copy($('#rep').value), freshrep: () => { Store.drop('report-' + ui.who); draw(true); },
  reset: () => { if (!ui.sure) { ui.sure = true; setTimeout(() => { ui.sure = false; if (view() === 'sources') draw(); }, 5000); } else { ui.sure = false; Object.keys(Store.items).forEach(i => Store.drop(i)); toast('Your changes are cleared'); } draw(true); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b.dataset.id); });
$('#panel').addEventListener('close', () => { abort?.abort(); run++; });
$('#panel').addEventListener('click', e => { if (e.target === $('#panel')) $('#panel').close(); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'add-form') { Store.put(`ACT-${Date.now()}`, { added: true, title: $('#add-title').value.trim(), owner: $('#add-owner').value, due: $('#add-due').value, from: 'You', source: 'Added by hand' }); ui.tab = $('#add-owner').value === 'You' ? 'mine' : 'delegated'; drafts = {}; draw(true); toast('Action added'); $('#add-title').focus(); }
  if (f.id === 'doc-form' && $('#doc-q').value.trim()) agent(AGENTS.docs(D, $('#doc-q').value.trim()));
  if (f.id === 'ask-form') { const q = $('#ask-q').value.trim(); drafts['ask-q'] = ''; if (q) agent(AGENTS.ask(D, q)); }
  if (f.id === 'dec-form') { const x = find(D, f.dataset.id); Store.put(x.id, { decided: x.options[+f.elements.o.value].name, decidedOn: iso(new Date()), note: $('#dec-note').value.trim() }); D.messages.filter(m => m.links?.length === 1 && m.links[0] === x.id).forEach(m => Store.put(m.id, { done: true })); $('#panel').close(); toast('Decision recorded. Tell the people waiting for it.'); draw(true); }
});
let repT;
document.addEventListener('input', e => {
  const t = e.target; if (t.id) drafts[t.id] = t.type === 'checkbox' || t.type === 'radio' ? undefined : t.value;
  if (t.id === 'doc-q') { ui.doc = t.value; $('#doc-list').innerHTML = docList(); }
  if (t.id === 'rep') { clearTimeout(repT); const key = 'report-' + ui.who, text = t.value; repT = setTimeout(() => Store.put(key, { text }), 600); }
});
document.addEventListener('focusout', () => setTimeout(() => waiting && draw(), 150));
addEventListener('hashchange', () => { draw(true); scrollTo(0, 0); $('#nav [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); });
setInterval(() => { if (!document.hidden && !$('#panel').open && view() === 'day') draw(); }, 6e4);

async function start(saved) {
  if (saved?.ui) ui = { ...ui, ...saved.ui, sure: false }; if (saved?.drafts) drafts = saved.drafts;
  await load();
  Store.start(first => { draw(); if (first) writeBrief(); });
}
let loaded = '';
async function load() { loaded = iso(new Date()); raw = await loadSources(); if (window.CC_LIVE) $('footer').textContent = 'Nothing on this page is sent to or changed in another system.'; draw(); }
document.addEventListener('visibilitychange', async () => { if (!document.hidden && loaded && loaded !== iso(new Date())) { if (window.CC_LIVE) return location.reload(); await load(); writeBrief(); } }); // left open overnight
window.claude?.hot?.snapshot(() => ({ ui, drafts }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
