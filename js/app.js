document.addEventListener('DOMContentLoaded', () => {
  Object.entries(UI.sections).forEach(([name, label]) => {
    UI.button(label, () => UI.show(name), $('nav')).dataset.name = name;
  });
  const root = document.documentElement;
  root.dataset.theme = Store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  $('themeBtn').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    Store.set('theme', root.dataset.theme);
    Graph.draw();
  };
  [Calc, Graph, Equation, Matrix, Stats, Converter].forEach(module => module.init());
  $('mode').value = Store.get('mode', 'DEG');
  $('mode').onchange = () => Store.set('mode', $('mode').value);
  $('clearHist').onclick = () => { Store.set('history', []); UI.history(); };
  document.addEventListener('keydown', ev => {
    if (!$('basic').classList.contains('on') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.target.closest('input, select, button, a')) return;
    if (/^[\d+\-*/^!%().a-zπE]$/.test(ev.key)) Calc.press(ev.key);
    else if (ev.key === 'Enter') Calc.equals();
    else if (ev.key === 'Backspace') Calc.press('⌫');
    else if (ev.key === 'Escape') Calc.clear();
    else return;
    ev.preventDefault();
  });
  UI.show('basic');
});
