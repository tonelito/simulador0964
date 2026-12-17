/* Dibujos en SVG: ondas, diagramas de estado, display de 7 segmentos y bloques. Se suman a los de componentes.js */
(function () {
  const { el, at, BLOQUES, T } = OC.ui, NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, o, ...h) => { const e = at(document.createElementNS(NS, tag), o); h.flat().forEach(x => x !== null && x !== undefined && e.append(x)); return e; };
  const COL = { a: '#1D4ED8', n: '#B45309', v: '#15803D', r: '#B91C1C', g: '#575A62', '': '#16171B' };
  const varios = (e, o) => { for (const k in o) e.style.setProperty(k, o[k]); return e; };

  /* Cada señal es una fila: nombre fijo a la izquierda y trazo que se estira al ancho disponible. */
  function trazo(s, n, b) {
    const Y = { 1: 5, 0: 29, '?': 17 }, c = COL[s.c || ''], hijos = [], W = 10;
    (b.zonas || []).forEach(z => hijos.push(sv('rect', { x: z.de * W, y: 0, width: (z.a - z.de) * W, height: 34, fill: z.c === 'r' ? '#FEE2E2' : '#FCEFDF' })));
    (b.lineas || []).forEach(i => hijos.push(sv('line', { x1: i * W, x2: i * W, y1: 0, y2: 34, class: 'guia' })));
    let d = '', ant = null, area = '';
    [...s.v].forEach((v, i) => { if (v === '-') { ant = null; return; } const x = i * W, y = Y[v]; d += ant === null ? `M${x} ${y}` : `V${y}`; d += `H${x + W}`; if (v !== '0') area += `M${x} 29V${y}H${x + W}V29Z`; ant = y; });
    hijos.push(sv('path', { d: area, fill: c, 'fill-opacity': .1 }), sv('path', { d, class: 'traza', stroke: c }));
    return sv('svg', { viewBox: `0 0 ${n * W} 34`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, hijos);
  }
  const enCol = (e, de, a) => varios(e, { 'grid-column': `${de + 1} / ${a + 1}` });
  BLOQUES.onda = b => {
    const n = Math.max(...b.senales.filter(s => s.v).map(s => s.v.length)), g = varios(el('div.onda'), { '--n': n });
    for (const s of b.senales) {
      const fila = el('div.on-f', el('span.on-n', s.n, s.fl ? ` ${s.fl}` : ''));
      if (s.est) fila.append(el('div.on-e', s.est.map((x, i) => enCol(el('span', x), 2 * i, 2 * i + 2))));
      else { const t = el('div.on-t'); t.append(trazo(s, n, b)); fila.append(t); }
      g.append(fila);
      if (s.n === 'Q' && b.etiquetas && b.etiquetas.length) g.append(el('div.on-f', el('span.on-n'), el('div.on-e.on-m', b.etiquetas.map((x, i) => enCol(el('b', x.t), x.de, (b.etiquetas[i + 1] || { de: n }).de)))));
    }
    const paso = n > 24 ? 4 : n > 12 ? 2 : 1, ms = b.marcas || [...Array(n + 1).keys()].filter(i => i % paso === 0).map(i => [i, 't' + i]);
    g.append(el('div.on-f', el('span.on-n'), el('div.on-x', ms.map(([i, t]) => varios(el('span', t), { left: `${i / n * 100}%` })))));
    return el('div.onda-caja', at(el('div.desliza', g), { tabindex: '0', role: 'img', 'aria-label': 'Cronograma. ' + T.onda(b).join('. ') }), n > 12 && el('small.pista', 'Desliza para ver todo el cronograma →'));
  };
  T.onda = b => b.senales.map(s => `${s.n.padEnd(10)} ${s.est ? s.est.join(' ') : [...s.v].join(' ')}`);

  /* Diagrama de estados: los nodos van en círculo y cada flecha se curva hacia su derecha,
     así la ida y la vuelta entre dos estados nunca se enciman. */
  BLOQUES.estados = b => {
    const n = b.nodos.length, C = 200, r = n > 6 ? 27 : n > 4 ? 31 : 36, R = n === 2 ? 100 : n > 4 ? 132 : 118, id = 'f' + Math.random().toString(36).slice(2, 8), TL = n > 4 ? 14 : 16, caja = [1e3, 1e3, -1e3, -1e3];
    const cabe = (x, y, m) => { caja[0] = Math.min(caja[0], x - m); caja[1] = Math.min(caja[1], y - m); caja[2] = Math.max(caja[2], x + m); caja[3] = Math.max(caja[3], y + m); };
    const pos = b.nodos.map((_, i) => { const a = n === 2 ? Math.PI * (1 - i) : -Math.PI / 2 - Math.PI / n + 2 * Math.PI * i / n; return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), a }; });
    const marca = (nom, c) => sv('marker', { id: id + nom, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: c }));
    const g = [sv('defs', {}, marca('a', '#3F4249'), marca('v', COL.v), marca('r', COL.r))], rot = [];
    const texto = (x, y, t, c, tam = TL) => { cabe(x, y, 4 + t.length * tam * .3); return sv('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: c, 'font-size': tam, class: 'lbl' }, t); };
    const hacia = (p, a, d) => [p.x + d * Math.cos(a), p.y + d * Math.sin(a)];
    for (const k of b.arcos) {
      const p = pos[k.de], q = pos[k.a], c = k.fin ? COL.v : '#3F4249', o = { fill: 'none', stroke: c, 'stroke-width': k.fin ? 2.6 : 1.9, 'marker-end': `url(#${id}${k.fin ? 'v' : 'a'})` };
      if (k.de === k.a) {
        const [x1, y1] = hacia(p, p.a - .42, r), [x2, y2] = hacia(p, p.a + .42, r + 2), [a1, b1] = hacia(p, p.a - .5, r + 44), [a2, b2] = hacia(p, p.a + .5, r + 44);
        g.push(sv('path', { ...o, d: `M${x1} ${y1}C${a1} ${b1} ${a2} ${b2} ${x2} ${y2}` }));
        rot.push(texto(...hacia(p, p.a, r + 34 + (Math.abs(Math.cos(p.a)) > .7 ? k.t.length * 3 : 4)), k.t, c)); continue;
      }
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L, h = Math.min(50, L * .26), cx = (p.x + q.x) / 2 + nx * h, cy = (p.y + q.y) / 2 + ny * h;
      const borde = (o, d) => { const l = Math.hypot(cx - o.x, cy - o.y); return [o.x + (cx - o.x) / l * d, o.y + (cy - o.y) / l * d]; }, [x1, y1] = borde(p, r), [x2, y2] = borde(q, r + 2), t = .4, f = (u, v, w) => (1 - t) ** 2 * u + 2 * t * (1 - t) * v + t * t * w;
      g.push(sv('path', { ...o, d: `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}` }));
      rot.push(texto(f(x1, cx, x2) + nx * 3, f(y1, cy, y2) + ny * 3, k.t, c));
    }
    b.nodos.forEach((o, i) => {
      const { x, y } = pos[i], on = o.z === 1, c = on ? COL.v : COL.a, tam = o.n.length > 5 ? r * .33 : r * .5; cabe(x, y, r + 6);
      g.push(sv('circle', { cx: x, cy: y, r, fill: on ? '#DCFCE7' : '#E7EDFB', stroke: c, 'stroke-width': 2 }));
      if (on) g.push(sv('circle', { cx: x, cy: y, r: r - 4, fill: 'none', stroke: c, 'stroke-width': 1 }));
      const pon = (dy, s, w, col, t) => g.push(sv('text', { x, y: y + dy, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': s, 'font-weight': w, fill: col }, t));
      pon(o.z === null ? 0 : -r * .23, tam, 600, '#16171B', o.n); if (o.z !== null) pon(r * .36, r * .4, 500, c, 'Z=' + o.z);
    });
    /* Reset entra por un costado, lejos del auto-lazo */
    const ar = pos[0].a - 1.1, [hx, hy] = hacia(pos[0], ar, r + 3), [gx, gy] = hacia(pos[0], ar, r + 36);
    g.push(sv('path', { d: `M${gx} ${gy}L${hx} ${hy}`, stroke: COL.r, 'stroke-width': 2, fill: 'none', 'marker-end': `url(#${id}r)` }), texto(...hacia(pos[0], ar, r + 47), 'RST', COL.r, TL - 1));
    return el('div.diagrama', sv('svg', { viewBox: `${caja[0]} ${caja[1]} ${caja[2] - caja[0]} ${caja[3] - caja[1]}`, role: 'img', 'aria-label': 'Diagrama de estados. ' + T.estados(b).join('. ') }, g, rot));
  };
  T.estados = b => b.arcos.map(a => `${b.nodos[a.de].n} → ${b.nodos[a.a].n} con ${a.t}`);

  const SEG = { a: [8, 4, 24, 5], b: [33, 9, 5, 21], c: [33, 35, 5, 21], d: [8, 57, 24, 5], e: [3, 35, 5, 21], f: [3, 9, 5, 21], g: [8, 30, 24, 5] };
  BLOQUES.siete = b => el('div.siete', b.items.map(x => el('div', sv('svg', { viewBox: '0 0 41 66', 'aria-hidden': 'true' }, [...'abcdefg'].map((k, i) => { const [X, Y, W, H] = SEG[k], on = x.seg[i] === '1'; return sv('rect', { x: X, y: Y, width: W, height: H, rx: 2, fill: on ? (x.marca && x.marca !== k ? '#8E8E87' : '#FF8A3D') : '#33353D', stroke: x.marca === k && !on ? '#FF8A3D' : 'none', 'stroke-width': 1 }); })), el('span', x.et))));
  T.siete = b => b.items.map(x => `${x.et}: ${x.seg}`);

  BLOQUES.mux = b => el('div.mux', el('div.mux-e', b.entradas.map(e => el('div', el('b.chip.' + (e.c || 'g'), e.v), el('i'), el('span', e.n)))), el('div.mux-c', el('b', b.t), el('span', '→ ' + b.salida)), el('div.mux-s', 'Selectores: ' + b.sel.join(' · ')));
  T.mux = b => [b.t, ...b.entradas.map(e => `${e.n} ← ${e.v}`), `Selectores: ${b.sel.join(', ')}`];
  BLOQUES.flujo = b => el('div.flujo', b.items.flatMap((x, i) => [el('div.fl' + (x.c ? '.' + x.c : ''), el('b', x.t), x.l.map(l => el('span', l))), i < b.items.length - 1 && !x.sinFlecha && el('i', '→')]));
  T.flujo = b => [b.items.map(x => `[${x.t}: ${x.l.join(', ')}]`).join(' → ')];
})();
