const Calc = {
  compile(source, deg = false) {
    const text = source.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
    const pattern = /\s*((?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?|asin|acos|atan|sin|cos|tan|sqrt|cbrt|log|ln|pi|[πex√+\-*/^!%()])/y;
    const tokens = [];
    while (pattern.lastIndex < text.length) {
      const at = pattern.lastIndex, match = pattern.exec(text);
      if (!match) throw new Error(`Unknown input near "${text.slice(at)}".`);
      tokens.push(match[1]);
    }
    let i = 0;
    const k = deg ? Math.PI / 180 : 1;
    const trig = fn => v => { const r = fn(v * k); return Math.abs(r) < 1e-12 ? 0 : r; };
    const funcs = {
      sin: trig(Math.sin), cos: trig(Math.cos),
      tan: v => Math.abs(Math.cos(v * k)) < 1e-12 ? NaN : trig(Math.tan)(v),
      asin: v => Math.asin(v) / k, acos: v => Math.acos(v) / k, atan: v => Math.atan(v) / k,
      log: Math.log10, ln: Math.log, sqrt: Math.sqrt, '√': Math.sqrt, cbrt: Math.cbrt
    };
    const factorial = n => {
      if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
      let r = 1; for (let j = 2; j <= n; j++) r *= j; return r;
    };
    const expression = () => {
      let left = term();
      while (tokens[i] === '+' || tokens[i] === '-') {
        const op = tokens[i++], a = left, b = term();
        left = op === '+' ? x => a(x) + b(x) : x => a(x) - b(x);
      }
      return left;
    };
    const term = () => {
      let left = unary();
      for (;;) {
        const t = tokens[i];
        const implied = t && (t === '(' || t === 'x' || t === 'e' || t === 'pi' || t === 'π' || t in funcs);
        if (t !== '*' && t !== '/' && !implied) return left;
        if (!implied) i++;
        const a = left, b = unary();
        left = t === '/' ? x => a(x) / b(x) : x => a(x) * b(x);
      }
    };
    const unary = () => {
      if (tokens[i] === '-') { i++; const a = unary(); return x => -a(x); }
      if (tokens[i] === '+') { i++; return unary(); }
      return power();
    };
    const power = () => {
      let base = primary();
      while (tokens[i] === '!' || tokens[i] === '%') {
        const op = tokens[i++], a = base;
        base = op === '!' ? x => factorial(a(x)) : x => a(x) / 100;
      }
      if (tokens[i] !== '^') return base;
      i++; const exp = unary(), a = base;
      return x => a(x) ** exp(x);
    };
    const primary = () => {
      const t = tokens[i++];
      if (t === undefined) throw new Error('The expression is incomplete.');
      if (/^[\d.]/.test(t)) return () => Number(t);
      if (t === 'x') return x => x;
      if (t === 'pi' || t === 'π') return () => Math.PI;
      if (t === 'e') return () => Math.E;
      if (t in funcs) { const a = primary(); return x => funcs[t](a(x)); }
      if (t === '(') {
        const inner = expression();
        if (tokens[i] === ')') i++; else if (i < tokens.length) throw new Error('Check the brackets.');
        return inner;
      }
      throw new Error(`Unexpected "${t}".`);
    };
    const result = expression();
    if (i < tokens.length) throw new Error(`Unexpected "${tokens[i]}".`);
    return result;
  },
  evaluate(source, deg) {
    if (/x/.test(source)) throw new Error('Use x only in the graph plotter.');
    const v = Calc.compile(source, deg)();
    if (!Number.isFinite(v)) throw new Error('Math error: result is undefined or too large.');
    return Number(v.toPrecision(12));
  },
  equals() {
    let value;
    const ok = UI.run('result', () => (value = Calc.evaluate($('expr').value, $('mode').value === 'DEG')));
    if (ok) Store.add('scientific', ['expr', 'mode'], `${$('expr').value} = ${value}`);
  },
  clear() { $('expr').value = ''; $('result').textContent = '0'; $('result').classList.remove('error'); },
  press(key) {
    const input = $('expr');
    if (key === '=') return Calc.equals();
    if (key === 'C') return Calc.clear();
    if (key === '⌫') input.value = input.value.slice(0, -1);
    else input.value += key;
  },
  init() {
    const add = (id, keys) => keys.split(' ').forEach(label => {
      const [text, value = text] = label.split(':');
      const b = UI.button(text, () => Calc.press(value), $(id));
      if (text === '=') b.className = 'primary';
    });
    add('keys', 'C ⌫ ( ) 7 8 9 ÷ 4 5 6 × 1 2 3 - 0 . % + =');
    add('sciKeys', 'sin:sin( cos:cos( tan:tan( sin⁻¹:asin( cos⁻¹:acos( tan⁻¹:atan( log:log( ln:ln( √:sqrt( ∛:cbrt( x²:^2 xʸ:^ n!:! π e EXP:E 10ˣ:10^ 1/x:^(-1)');
    $('expr').onkeydown = ev => {
      if (ev.key === 'Enter') Calc.equals();
      if (ev.key === 'Escape') Calc.clear();
    };
  }
};
