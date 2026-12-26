const Stats = {
  compute(list) {
    const s = [...list].sort((a, b) => a - b), n = s.length;
    const mean = s.reduce((t, v) => t + v, 0) / n;
    const median = (s[Math.floor((n - 1) / 2)] + s[Math.floor(n / 2)]) / 2;
    const counts = new Map();
    s.forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
    const top = Math.max(...counts.values());
    const mode = top === 1 ? [] : [...counts].filter(([, c]) => c === top).map(([v]) => v);
    const squares = s.reduce((t, v) => t + (v - mean) ** 2, 0);
    return { n, mean, median, mode, range: s[n - 1] - s[0], sd: Math.sqrt(squares / n), sample: n > 1 ? Math.sqrt(squares / (n - 1)) : null };
  },
  init() {
    $('calcStats').onclick = () => {
      const ok = UI.run('sout', () => {
        const r = Stats.compute($('data').value.trim().split(/[\s,]+/).map(v => UI.number(v)));
        const f = v => v === null ? 'needs 2 or more values' : Number(v.toPrecision(10));
        return `Count: ${r.n}\nMean: ${f(r.mean)}\nMedian: ${f(r.median)}\nMode: ${r.mode.join(', ') || 'none'}\nRange: ${f(r.range)}\nStandard deviation (population): ${f(r.sd)}\nStandard deviation (sample): ${f(r.sample)}`;
      });
      if (ok) Store.add('statistics', ['data'], $('sout').textContent);
    };
  }
};
