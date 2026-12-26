const Matrix = {
  parse(text) {
    const m = text.trim().split('\n').map(r => r.trim().split(/[\s,]+/).map(v => UI.number(v)));
    if (m.some(r => r.length !== m[0].length)) throw new Error('Every row needs the same number of values.');
    if (m.length > 10 || m[0].length > 10) throw new Error('The maximum size is 10 × 10.');
    return m;
  },
  add(a, b, sign = 1) {
    if (a.length !== b.length || a[0].length !== b[0].length) throw new Error('A and B must be the same size.');
    return a.map((r, i) => r.map((v, j) => v + sign * b[i][j]));
  },
  multiply(a, b) {
    if (a[0].length !== b.length) throw new Error('Columns of A must equal rows of B.');
    return a.map(r => b[0].map((_, j) => r.reduce((s, v, k) => s + v * b[k][j], 0)));
  },
  transpose: a => a[0].map((_, j) => a.map(r => r[j])),
  reduce(a) {
    if (a.length !== a[0].length) throw new Error('This needs a square matrix.');
    const n = a.length, m = a.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
    const limit = 1e-12 * Math.max(...a.flat().map(Math.abs));
    let det = 1;
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      if (Math.abs(m[p][c]) <= limit) return { det: 0, inverse: null };
      if (p !== c) { [m[p], m[c]] = [m[c], m[p]]; det = -det; }
      const pivot = m[c][c];
      det *= pivot;
      m[c] = m[c].map(v => v / pivot);
      for (let r = 0; r < n; r++) if (r !== c) {
        const k = m[r][c];
        m[r] = m[r].map((v, j) => v - k * m[c][j]);
      }
    }
    return { det, inverse: m.map(r => r.slice(n)) };
  },
  format: m => m.map(r => r.map(v => Number(v.toPrecision(8))).join('   ')).join('\n'),
  init() {
    const ops = {
      'A + B': (a, b) => Matrix.add(a, b()), 'A − B': (a, b) => Matrix.add(a, b(), -1),
      'A × B': (a, b) => Matrix.multiply(a, b()), 'Determinant A': a => [[Matrix.reduce(a).det]],
      'Transpose A': a => Matrix.transpose(a),
      'Inverse A': a => {
        const inv = Matrix.reduce(a).inverse;
        if (!inv) throw new Error('This matrix is singular, so it has no inverse.');
        return inv;
      }
    };
    Object.entries(ops).forEach(([name, op]) => UI.button(name, () => {
      const ok = UI.run('mout', () => Matrix.format(op(Matrix.parse($('ma').value), () => Matrix.parse($('mb').value))));
      if (ok) Store.add('matrix', ['ma', 'mb'], `${name}\n${$('mout').textContent}`);
    }, $('mops')));
  }
};
