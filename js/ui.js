const $ = id => document.getElementById(id);
const UI = {
  sections: { basic: 'Basic', scientific: 'Scientific', graph: 'Graph', equation: 'Equations', matrix: 'Matrix', statistics: 'Statistics', converter: 'Converter', history: 'History' },
  button(label, onClick, parent) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.onclick = onClick;
    parent.append(b); return b;
  },
  show(name) {
    const id = name === 'scientific' ? 'basic' : name;
    document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));
    [...$('nav').children].forEach(b => b.classList.toggle('on', b.dataset.name === name));
    $('sciKeys').hidden = name !== 'scientific';
    if (name === 'graph') Graph.draw();
    if (name === 'history') UI.history();
  },
  run(outputId, task) {
    const out = $(outputId);
    out.classList.remove('error');
    try { out.textContent = task(); return true; }
    catch (err) { out.textContent = err.message; out.classList.add('error'); return false; }
  },
  number(text) {
    const n = Number(text);
    if (String(text).trim() === '' || !Number.isFinite(n)) throw new Error(`"${text}" is not a valid number.`);
    return n;
  },
  history() {
    const list = $('list'), items = Store.history();
    list.textContent = items.length ? '' : 'No calculations yet.';
    items.forEach((item, i) => {
      const li = document.createElement('li'), time = document.createElement('small');
      li.textContent = item.text;
      time.textContent = new Date(item.time).toLocaleString();
      li.append(time);
      UI.button('Reuse', () => {
        Object.entries(item.inputs).forEach(([id, v]) => {
          $(id).value = v;
          if (id === 'cat') { Converter.fill(); }
        });
        UI.show(item.section);
      }, li);
      UI.button('Delete', () => { Store.remove(i); UI.history(); }, li);
      list.append(li);
    });
  }
};
