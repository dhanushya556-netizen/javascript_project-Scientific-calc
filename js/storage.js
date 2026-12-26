const Store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked or full */ }
  },
  history() { const h = this.get('history', []); return Array.isArray(h) ? h : []; },
  add(section, ids, text) {
    const inputs = Object.fromEntries(ids.map(id => [id, document.getElementById(id).value]));
    this.set('history', [{ section, inputs, text, time: Date.now() }, ...this.history()].slice(0, 100));
  },
  remove(index) { this.set('history', this.history().filter((_, i) => i !== index)); }
};
