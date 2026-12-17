/* Componentes: dibujan la estructura que devuelve un solver. No hacen ningún cálculo.
   Todo el texto entra con textContent, así lo que escriba el usuario nunca se interpreta como HTML. */
OC.ui = (function () {
  const COL = ['#1D4ED8', '#8A3B07', '#5B21B6', '#15803D', '#B91C1C', '#0F766E', '#9D174D', '#3F4249'];
  /* el('div.clase', hijos…): crea un elemento. "~x~" dentro de un texto se vuelve subíndice. */
  function el(sel, ...hijos) {
    const [tag, ...cl] = sel.split('.'), e = document.createElement(tag || 'div');
    if (cl.length) e.className = cl.join(' ');
    for (const h of hijos.flat()) {
      if (h === null || h === undefined || h === false) continue;
      if (h.nodeType) { e.append(h); continue; }
      String(h).split('~').forEach((t, i) => { if (i % 2) { const s = document.createElement('sub'); s.textContent = t; e.append(s); } else if (t) e.append(t); });
    }
    return e;
  }
  const at = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); return e; };
  const estilo = (e, o) => { Object.assign(e.style, o); return e; };

  function registro(celdas, corrido) {
    const n = celdas.length;
    return el('span.reg', celdas.map((c, i) => c.punto ? el('span.pto', '.') : el('span.bit' + (c.c ? '.' + c.c : '') + (!corrido && i && (n - i) % 4 === 0 ? '.sep' : ''), c.v)));
  }
  const leyenda = l => el('div.ley', l.map(x => el('span', el('i.' + x.c), x.t)));

  const BLOQUES = {
    tarjetas: b => el('div.tarjetas', b.items.map(x => el('div', el('span', x.et), el('b', x.v)))),
    tabla: b => {
      const cols = b.cols.map(c => typeof c === 'string' ? { t: c } : c);
      const celda = (c, k) => {
        const o = c !== null && typeof c === 'object' ? c : { t: c }, td = el('td' + (k.num ? '.num' : '') + (k.txt ? '.txt' : ''));
        if (o.chip) td.append(el('span.chip.' + o.chip, o.t)); else td.append(el('span' + (o.c ? '.c-' + o.c : '') + (o.fuerte ? '.fuerte' : ''), o.t));
        if (o.nota) td.append(' ', el('small', o.nota));
        return td;
      };
      return el('div.tabla', el('table.t', el('thead', el('tr', cols.map(c => el('th' + (c.num ? '.num' : '') + (c.tal ? '.tal' : ''), c.t)))),
        el('tbody', b.filas.map(f => el('tr' + (f.hl ? '.hl' : ''), (f.celdas || f).map((c, i) => celda(c, cols[i])))))));
    },
    bits: b => el('div.bits', b.filas.map(f => el('div.bf', f.et && el('span.et', f.et), registro(f.celdas, f.corrido), f.nota && el('span.no', f.nota))), b.leyenda && leyenda(b.leyenda)),
    nibbles: b => el('div.nibbles', b.items.map(x => x.punto ? el('span.pto', '.') : el('div', registro(x.celdas, true), el('span', x.et)))),
    lineas: b => el('div.lineas', b.items.map(x => typeof x === 'string' ? el('span', x) : el('span' + (x.ok ? '.ok' : '') + (x.mal || x.ok === false ? '.mal' : '') + (x.fuerte ? '.fuerte' : ''), x.t))),
    analisis: b => el('div.analisis', b.items.map(x => el('div', el('b', x.n), el('i', x.v), el('span', x.t)))),
    algebra: b => el('div.algebra', b.items.map(x => el('div', el('b', x.e), el('span', `(${x.ley})`)))),
    chips: b => el('div.chips', b.items.map(x => el('div', el('b', x.n), el('span', x.v)))),
    grupos: b => el('div.grupos', b.items.map(x => {
      const c = x.color === undefined ? null : COL[x.color % COL.length], d = el('div', el('span.t', x.t), el('span.v', x.v), x.sub && el('span.s', x.sub), x.nota && el('span.n', x.nota));
      if (c) { d.style.borderLeft = '4px solid ' + c; d.firstChild.style.color = c; }
      return d;
    })),
    destacado: b => el('div.destacado', b.t),
    nota: b => el('p.nota', b.t),
    enlace: b => { const a = at(el('a.enlace', b.t), { href: '#/' + b.id }); a.onclick = () => OC.app && OC.app.precargar(b.id, b.datos); return a; },
    suma: b => {
      const g = el('div'); g.style.setProperty('--n', b.n);
      g.append(el('span'), el('span.cab-b', 'C~out~'), ...[...Array(b.n).keys()].map(i => el('span.cab-b', 'b' + (b.n - 1 - i))));
      for (const f of b.filas) {
        if (f.k === 'res') g.append(el('hr'));
        if (f.k === 'ac') { g.append(el('span.et', f.et), ...[...f.bits].map((x, i) => el(i ? 'span.ac' : 'span.ac0', x))); continue; }
        g.append(el('span.et', f.et), el('span.c-g', f.signo || ''), ...[...f.bits].map(x => el('span' + (f.k === 'res' ? '.res' : ''), x)));
      }
      return el('div.suma', g);
    },
    mapa: b => {
      const n = b.vars.length, G2 = ['00', '01', '11', '10'], G1 = ['0', '1'], vs = n === 5 ? b.vars.slice(1) : b.vars, k = vs.length;
      const nf = k === 4 ? 2 : 1, filas = nf === 2 ? G2 : G1, colsG = k - nf === 2 ? G2 : G1;
      const capa = off => {
        const g = el('div.mapa'); g.style.setProperty('--n', colsG.length);
        g.append(el('span.ej.esq', `${vs.slice(0, nf).join('')} \\ ${vs.slice(nf).join('')}`), ...colsG.map(c => el('span.ej', c)));
        for (const f of filas) {
          g.append(el('span.ej', f));
          for (const c of colsG) {
            const i = off + parseInt(f + c, 2), v = b.valores[i], gr = b.grupos.filter(x => x.celdas.includes(i)), obj = b.pos ? '0' : '1';
            const cl = gr.length ? (b.pos ? '.ap' : '.ag') : b.valores[i] !== obj ? '.x' : '';
            g.append(el('div.celda' + cl + (v === 'X' ? '.dc' : ''), el('small', 'm' + i), el('b', v), b.grupos.length ? el('div', gr.map(x => estilo(el('i', x.id), { color: COL[x.color % COL.length] }))) : null));
          }
        }
        return g;
      };
      return el('div.mapas', n === 5 ? [0, 16].map(o => el('div', el('div.capa', `Capa ${b.vars[0]} = ${o ? 1 : 0}`), capa(o))) : capa(0));
    },
  };
  const bloque = b => BLOQUES[b.tipo](b);

  const paso = (p, i) => el('li.paso', el('div.num', el('b', String(i + 1).padStart(2, '0'))),
    el('div.cu', el('div.paso-t', el('h3', p.titulo), el('span.regla', 'Regla · ' + p.regla)), p.explicacion && el('p', p.explicacion), p.datos.map(bloque)));

  function respuesta(r, alCopiar) {
    const largo = r.lineas.some(l => l.length > 60) || r.lineas.length > 2, btn = el('button', 'Copiar procedimiento');
    btn.type = 'button'; btn.onclick = () => alCopiar(btn);
    return at(el('section.resp' + (r.alerta ? '.alerta' : ''), el('div', el('h2', 'Respuesta'), el('div.r' + (largo ? '.largo' : ''), r.lineas.map(l => el('div', l))), el('div.chs', r.chips.map(c => el('span', c)))), btn), { 'aria-live': 'polite' });
  }
  const procedimiento = pasos => el('section.proc', el('div.proc-t', el('h2', 'Procedimiento'), el('span', `${pasos.length} pasos`)), el('ol.pasos', pasos.map(paso)));

  /* Versión en texto plano para «Copiar procedimiento» */
  const limpio = t => String(t ?? '').replace(/~/g, '');
  const reg = c => c.map(x => x.v).join('');
  const T = {
    tarjetas: b => b.items.map(x => `${x.et}: ${x.v}`),
    tabla: b => [b.cols.map(c => c.t ?? c), ...b.filas.map(f => (f.celdas || f).map(c => c !== null && typeof c === 'object' ? c.t + (c.nota ? ` ${c.nota}` : '') : c))].map(f => f.join(' | ')),
    bits: b => b.filas.map(f => `${f.et ? f.et + ': ' : ''}${reg(f.celdas)}${f.nota ? '  ' + f.nota : ''}`),
    nibbles: b => [b.items.map(x => x.punto ? '.' : `${reg(x.celdas)} (${x.et})`).join('  ')],
    lineas: b => b.items.map(x => x.t || x), analisis: b => b.items.map(x => `${x.n}: ${x.v}. ${x.t}`),
    algebra: b => b.items.map(x => `${x.e}    (${x.ley})`), chips: b => b.items.map(x => `${x.n} = ${x.v}`),
    grupos: b => b.items.map(x => [x.t, x.v, x.sub, x.nota].filter(Boolean).join(' → ')),
    destacado: b => [b.t], nota: b => [b.t], enlace: () => [],
    suma: b => b.filas.map(f => `${f.et.padEnd(18)}${f.k === 'ac' ? f.bits[0] + ' ' + f.bits.slice(1) : (f.signo || ' ') + ' ' + f.bits}`),
    mapa: b => b.grupos.map(g => `${g.id}: ${g.celdas.map(c => 'm' + c).join(', ')}`),
  };
  const aTexto = (titulo, s) => limpio([titulo, 'Respuesta: ' + s.respuesta.lineas.join(' ; '), '', ...s.pasos.flatMap((p, i) => [`${i + 1}. ${p.titulo}  [Regla: ${p.regla}]`, ...(p.explicacion ? [p.explicacion] : []), ...p.datos.flatMap(b => T[b.tipo](b)).map(l => '   ' + l), ''])].join('\n'));
  return { el, at, bloque, paso, respuesta, procedimiento, aTexto, BLOQUES, T };
})();
