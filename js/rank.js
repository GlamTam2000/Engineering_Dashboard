/* What needs you, in what order, and why. Plain rules, so you can see and tune them. */
const WEIGHTS = {
  decisionToday: 90, decisionTomorrow: 70, decisionSoon: 45, askedByLeader: 10, holdsUpWork: 10,
  message: 80, incident: { 1: 100, 2: 75, 3: 35, 4: 10 }, incidentTarget: 20, incidentNoOwner: 15,
  actionLate: 60, actionLatePerDay: 3, actionToday: 55, actionTomorrow: 30, actionTimed: 30,
  dependencyLate: 50, dependencyLatePerDay: 5, meetingPrep: 50, meetingSoon: 20,
};
function rank(d, now = new Date()) {
  const W = WEIGHTS, q = [], add = (kind, item, score, why) => q.push({ kind, id: item.id, item, score, why: why.filter(Boolean) });
  const used = new Set(), t = daysTo;
  const asks = id => d.messages.filter(m => !m.done && m.links?.includes(id));
  for (const x of d.decisions) if (!x.decided && t(x.due) <= 3) {
    const ask = asks(x.id), held = (x.links || []).map(i => find(d, i)).filter(w => w?.type === 'story' && w.status !== 'Done');
    ask.forEach(m => used.add(m.id));
    add('Decision', x, (t(x.due) <= 0 ? W.decisionToday : t(x.due) === 1 ? W.decisionTomorrow : W.decisionSoon) + (ask.length ? W.askedByLeader : 0) + (held.length ? W.holdsUpWork : 0),
      [due(x.due), ask[0] && `${ask[0].from} asked on ${ask[0].channel}`, held[0] && `holds up ${held[0].id}`]);
  }
  for (const x of d.actions) if (x.owner === 'You' && x.status !== 'Done' && (t(x.due) <= 1)) {
    const ask = asks(x.id); ask.forEach(m => used.add(m.id));
    const n = t(x.due);
    add('Action', x, (n < 0 ? W.actionLate - n * W.actionLatePerDay : n === 0 ? W.actionToday : W.actionTomorrow) + (n === 0 && x.due.length > 10 ? W.actionTimed : 0) + (ask.length ? W.askedByLeader * 2 : 0),
      [due(x.due), ask[0] ? `${ask[0].from} asked on ${ask[0].channel}` : x.from !== 'You' && `for ${x.from}`]);
  }
  for (const x of d.messages) if (!x.done && !used.has(x.id)) add('Escalation', x, W.message, [[x.from, x.role].filter(Boolean).join(', '), x.channel && `on ${x.channel}`]);
  for (const x of d.incidents) if (x.state !== 'Resolved') {
    const n = t(x.target), s = (W.incident[x.priority] || 10) + (n <= 0 ? W.incidentTarget : 0) + (x.assignee ? 0 : W.incidentNoOwner);
    if (s >= 45) add('Incident', x, s, [`priority ${x.priority}`, n < 0 ? 'past its target' : `target ${when(x.target)}`, !x.assignee && 'no owner']);
  }
  for (const x of d.dependencies) if (!x.received && t(x.due) < 0)
    add('Dependency', x, W.dependencyLate - t(x.due) * W.dependencyLatePerDay + (x.blocks.length ? W.holdsUpWork : 0),
      [`${x.team}, ${dueLow(x.due)}`, x.blocks[0] && `blocks ${x.blocks[0]}`]);
  for (const x of d.meetings) if (x.prep && t(x.start) === 0 && date(x.start) > now)
    add('Meeting', x, W.meetingPrep + (date(x.start) - now < 72e5 ? W.meetingSoon : 0), [`starts ${x.start.slice(11)}`, 'needs preparation']);
  return q.filter(x => !(Store.items[x.id]?.snooze > iso(now))).sort((a, b) => b.score - a.score);
}

/* The briefing the page can always write by itself. Claude's version replaces it when Claude is available. */
function basicBrief(d) {
  const now = new Date(), P = (text, ...ids) => ({ text, ids }), names = a => a.map(x => x.title).join('; '), t = daysTo, is = n => n === 1 ? 'is' : 'are';
  const late = lateDeps(), s = sprint(), ideal = s.days.length ? Math.round(s.total * (1 - s.line.length / s.days.length)) : 0, gap = (s.line.at(-1) ?? s.total) - ideal;
  const near = d.work.filter(w => w.type === 'feature' && w.status !== 'Done' && w.due && t(w.due) <= TARGET_WARNING_DAYS);
  const today = d.meetings.filter(m => t(m.start) === 0 && date(m.end) > now).sort((a, b) => a.start < b.start ? -1 : 1), prep = today.filter(m => m.prep && date(m.start) > now), write = d.meetings.filter(m => m.transcript && !m.notes && date(m.end) < now);
  const inc = openInc(), big = inc.filter(i => i.priority <= 2), loose = inc.filter(i => !i.assignee), gapRota = d.rota.filter(r => !r.primary || !r.secondary);
  const mine = d.actions.filter(a => a.owner === 'You' && a.status !== 'Done'), hot = mine.filter(a => t(a.due) <= 0), dec = openDecisions(), decNow = dec.filter(x => t(x.due) <= 1);
  const top = rank(d)[0];
  return {
    first: top ? `Start with “${top.item.title || top.item.text}”: ${top.why.join(', ').replace(/^[DW](?=ue|as)/, c => c.toLowerCase())}.` : 'Nothing is urgent. A good day for the work that matters.',
    delivery: [late.length && P(`${count(late.length, 'engineering dependency', 'engineering dependencies')} ${late.length === 1 ? 'requires' : 'require'} follow-up: ${names(late)}.`, ...late.map(x => x.id)),
      near.length && P(`${count(near.length, 'Jira feature')} ${is(near.length)} approaching ${near.length === 1 ? 'its' : 'their'} target date: ${near.map(f => `${f.title}, ${dueLow(f.due)}`).join('; ')}.`, ...near.map(x => x.id)),
      d.sprint && gap > 3 && P(`${d.sprint.name} is ${gap} points behind plan, with ${count(s.daysLeft, 'working day')} left.`)].filter(Boolean),
    meetings: [today.length ? P(`${count(today.length, 'meeting')} left today. ${date(today[0].start) > now ? 'Next' : 'Now'}: ${today[0].title} at ${today[0].start.slice(11)}.`, today[0].id) : P('No more meetings today.'),
      prep.length && P(`${count(prep.length, 'meeting')} ${prep.length === 1 ? 'needs' : 'need'} preparation: ${names(prep)}.`, ...prep.map(x => x.id)),
      write.length && P(`${count(write.length, 'transcript')} ${is(write.length)} ready to turn into actions: ${names(write)}.`, ...write.map(x => x.id))].filter(Boolean),
    service: [big.length ? P(`${count(big.length, 'major incident')} open: ${names(big)}.`, ...big.map(x => x.id)) : P(`No major incidents, ${inc.length} open in all.`),
      loose.length && P(`${count(loose.length, 'incident')} ${loose.length === 1 ? 'has' : 'have'} no owner: ${names(loose)}.`, ...loose.map(x => x.id)),
      gapRota[0] && P(`${gapRota[0].week} has a gap in support cover.`)].filter(Boolean),
    actions: [decNow.length && P(`${count(decNow.length, 'decision')} due by tomorrow: ${names(decNow)}.`, ...decNow.map(x => x.id)),
      hot.length && P(`${count(hot.length, 'action')} of yours ${is(hot.length)} due or late: ${names(hot)}.`, ...hot.map(x => x.id)),
      !decNow.length && !hot.length && P(`Nothing is due today. You have ${count(mine.length, 'open action')}.`)].filter(Boolean),
  };
}
