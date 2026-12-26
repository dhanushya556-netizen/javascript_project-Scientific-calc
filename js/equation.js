const Equation = {
  solve(a, b, c) {
    const f = n => Number(n.toPrecision(10));
    if (a === 0) {
      if (b === 0) throw new Error(c === 0 ? 'Every x is a solution.' : 'There is no solution.');
      return `Linear: ${b}x + (${c}) = 0\n${b}x = ${-c}\nx = ${-c} / ${b} = ${f(-c / b)}`;
    }
    const d = b * b - 4 * a * c;
    let text = `Quadratic: ${a}x² + (${b})x + (${c}) = 0\nD = b² - 4ac = ${f(d)}\nx = (-b ± √D) / 2a\n`;
    if (d < 0) {
      const re = f(-b / (2 * a)), im = f(Math.sqrt(-d) / Math.abs(2 * a));
      return text + `D < 0, so the roots are complex.\nx₁ = ${re} + ${im}i\nx₂ = ${re} - ${im}i`;
    }
    const r = Math.sqrt(d);
    return text + `x₁ = ${f((-b + r) / (2 * a))}\nx₂ = ${f((-b - r) / (2 * a))}`;
  },
  init() {
    $('solve').onclick = () => {
      const ok = UI.run('eout', () => Equation.solve(...['ea', 'eb', 'ec'].map(id => UI.number($(id).value))));
      if (ok) Store.add('equation', ['ea', 'eb', 'ec'], $('eout').textContent);
    };
  }
};
