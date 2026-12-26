const Converter = {
  // Offline copy of data/seed.json, used when fetch is unavailable (file://)
  units: {"Length":{"m":1,"km":1000,"cm":0.01,"mm":0.001,"mile":1609.344,"yard":0.9144,"foot":0.3048,"inch":0.0254},"Weight":{"kg":1,"g":0.001,"mg":1e-06,"tonne":1000,"lb":0.45359237,"oz":0.028349523125},"Time":{"second":1,"minute":60,"hour":3600,"day":86400,"week":604800},"Temperature":{"C":1,"F":1,"K":1}},
  convert(category, value, from, to) {
    if (category === 'Temperature') {
      const c = from === 'F' ? (value - 32) * 5 / 9 : from === 'K' ? value - 273.15 : value;
      if (c < -273.15 - 1e-9) throw new Error('That is below absolute zero.');
      return to === 'F' ? c * 9 / 5 + 32 : to === 'K' ? c + 273.15 : c;
    }
    if (value < 0) throw new Error(`${category} cannot be negative.`);
    return value * Converter.units[category][from] / Converter.units[category][to];
  },
  fill() {
    const names = Object.keys(Converter.units[$('cat').value]);
    ['from', 'to'].forEach((id, i) => {
      $(id).replaceChildren(...names.map(n => new Option(n)));
      $(id).selectedIndex = i;
    });
  },
  async init() {
    $('cat').onchange = Converter.fill;
    $('convert').onclick = () => {
      const ok = UI.run('cout', () => {
        const v = UI.number($('cval').value);
        const r = Converter.convert($('cat').value, v, $('from').value, $('to').value);
        return `${v} ${$('from').value} = ${Number(r.toPrecision(10))} ${$('to').value}`;
      });
      if (ok) Store.add('converter', ['cat', 'cval', 'from', 'to'], $('cout').textContent);
    };
    try {
      const response = await fetch('data/seed.json');
      if (response.ok) Converter.units = await response.json();
    } catch { /* keep the offline copy */ }
    $('cat').replaceChildren(...Object.keys(Converter.units).map(n => new Option(n)));
    Converter.fill();
  }
};
