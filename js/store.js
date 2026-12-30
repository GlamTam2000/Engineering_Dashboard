/* What you change: ticks, decisions, new actions, snoozes, the report draft.
   Kept in the page's private per-person storage, or in this browser when that is not available.
   Source systems are never written to. */
const Store = {
  items: {}, where: 'this browser', col: null, busy: {}, settled: false,
  async start(changed) {
    try { this.items = JSON.parse(localStorage.getItem('cc-items')) || {}; } catch {}
    changed();
    try {
      const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
      const id = db && user && await user.id();
      if (!id) return this.settle(changed);
      this.col = db.collection('data/users/' + id);
      this.col.onSnapshot(s => {
        this.items = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
        this.where = 'your private storage for this page';
        this.local(); this.settle(changed);
      }, () => { this.where = 'this browser'; this.col = null; this.settle(changed); });
    } catch { this.col = null; this.settle(changed); }
  },
  settle(changed) { const first = !this.settled; this.settled = true; changed(first); }, // first: what was saved is now known
  local() { try { localStorage.setItem('cc-items', JSON.stringify(this.items)); } catch {} },
  put(id, patch) {
    const next = this.items[id] = { ...this.items[id], ...patch };
    this.local();
    if (this.col) this.queue(id, () => this.col.doc(id).set(next));
  },
  drop(id) { delete this.items[id]; this.local(); if (this.col) this.queue(id, () => this.col.doc(id).delete()); },
  queue(id, job) { // one write at a time for each record
    this.busy[id] = (this.busy[id] || Promise.resolve()).then(job).catch(() => toast('That change is kept in this browser only. Saving it to your account failed.'));
  },
};
