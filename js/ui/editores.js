/* Editores táctiles: ondas (un botón por tramo) y tabla de estados. Escriben en el objeto «datos» del ejercicio. */
(function () {
  const { el, at } = OC.ui, nom = OC.sec.nombre, MAX = 48;
  const bot = (sel, t, f, rot) => { const b = at(el(sel, t), { type: 'button', ...(rot ? { 'aria-label': rot } : {}) }); b.onclick = f; return b; };
  const reposo = id => ['PRE', 'CLR', 'Sn', 'Rn'].includes(id) ? '1' : '0';
  const limpia = s => String(s ?? '').replace(/[^01]/g, '').slice(0, MAX);

  /* alarga una señal: el reloj continúa su período; las demás repiten su último valor */
  function estirar(id, s, n) {
    if (id === 'CLK') { let p = 1; while (p < s.length && [...s].some((c, j) => j >= p && c !== s[j - p])) p++; if (s.length < 2 || p === s.length) { s = s || '0'; while (s.length < n) s += s.slice(-1) === '1' ? '0' : '1'; } else while (s.length < n) s += s[s.length - p]; }
    while (s.length < n) s += s.slice(-1) || reposo(id);
    return s.slice(0, n);
  }

  function ondas(c, datos, cambio) {
    const div = el('div.campo.ancho'), zona = el('div');
    const ids = () => c.senales(datos), largo = () => Math.max(2, ...ids().map(i => limpia(datos[i]).length));
    const fijar = n => ids().forEach(i => { datos[i] = estirar(i, limpia(datos[i]), n); });
    div.poner = () => {
      fijar(largo());
      const l = ids(), n = largo(), g = el('div.ed'), textos = {};
      g.style.setProperty('--n', n);
      g.append(el('span.ed-n'), ...[...Array(n).keys()].map(i => el('span.ed-t', c.titulo ? c.titulo(datos, i) : String(i))));
      for (const id of l) {
        g.append(el('span.ed-n', nom(id)));
        for (let i = 0; i < n; i++) {
          const b = bot('button.ed-c', datos[id][i], () => { const v = datos[id][i] === '1' ? '0' : '1'; datos[id] = datos[id].slice(0, i) + v + datos[id].slice(i + 1); pinta(b, v); textos[id].value = datos[id]; cambio(div); }, `${nom(id)}, tramo ${i}`);
          pinta(b, datos[id][i]); g.append(b);
        }
      }
      const filas = l.map(id => { const inp = at(el('input'), { inputmode: 'numeric', autocomplete: 'off', 'aria-label': nom(id) }); inp.value = datos[id]; textos[id] = inp; inp.onchange = () => { const n = Math.max(2, limpia(inp.value).length); datos[id] = limpia(inp.value); l.forEach(x => { datos[x] = estirar(x, limpia(datos[x]), n); }); const abierto = det.open; div.poner(); zona.querySelector('details').open = abierto; cambio(div); }; return el('label', el('span', nom(id)), inp); });
      const det = el('details', el('summary', 'Escribir las señales como texto'), el('div.ed-x', filas)), x = zona.querySelector('.desliza'), pos = x ? x.scrollLeft : 0;
      const tam = m => { fijar(m); div.poner(); cambio(div); }, caja = el('div.desliza', g);
      zona.replaceChildren(caja, el('div.ed-b', bot('button', '− tramo', () => n > 2 && tam(n - 1)), bot('button', '+ tramo', () => n < MAX && tam(n + 1)), bot('button', 'Poner en reposo', () => { l.forEach(id => { if (id !== 'CLK') datos[id] = reposo(id).repeat(n); }); div.poner(); cambio(div); })), det);
      caja.scrollLeft = pos;
    };
    div.limpiar = () => { ids().forEach(id => { if (id !== 'CLK') datos[id] = reposo(id).repeat(largo()); }); div.poner(); };
    const pinta = (b, v) => { b.textContent = v; b.classList.toggle('uno', v === '1'); b.setAttribute('aria-pressed', String(v === '1')); };
    div.append(el('span.rot', c.et), el('small', c.ayuda), zona);
    return div;
  }

  /* tabla de estados: se guarda como "destino0/Z destino1/Z;…" */
  function estados(c, datos, cambio) {
    const div = el('div.campo.ancho'), zona = el('div.tr');
    div.poner = () => {
      if (zona.children.length && !(parseInt(datos.M, 10) >= 2)) return;        // mientras se borra y reescribe M no se pierde la tabla
      const M = Math.min(8, Math.max(2, parseInt(datos.M, 10) || 2)), moore = datos.modelo === 'Moore', ns = String(datos.nombres ?? '').split(/[,;\n→]+/).map(x => x.trim()).filter(Boolean), nm = i => ns.length === M ? ns[i] : 'S' + i;
      const f = [...Array(M).keys()].map(i => { const m = (String(datos.tabla ?? '').split(';')[i] || '').match(/(\d+)\/([01]) (\d+)\/([01])/); return m ? [Math.min(+m[1], M - 1), +m[2], Math.min(+m[3], M - 1), +m[4]] : [0, 0, 0, 0]; });
      const guarda = () => { datos.tabla = f.map(r => `${r[0]}/${r[1]} ${r[2]}/${r[3]}`).join(';'); };
      guarda();
      const sel = (i, k) => { const s = at(el('select', [...Array(M).keys()].map(j => at(el('option', nm(j)), { value: j }))), { 'aria-label': `${nm(i)} con X = ${k / 2}` }); s.value = f[i][k]; s.onchange = () => { f[i][k] = +s.value; guarda(); cambio(div); }; return s; };
      const z = (i, k) => { const b = bot('button.ed-c', '', () => { f[i][k] = 1 - f[i][k]; guarda(); pon(); cambio(div); }, `Salida Z de ${nm(i)}`), pon = () => { b.textContent = 'Z=' + f[i][k]; b.classList.toggle('uno', !!f[i][k]); }; pon(); return b; };
      zona.className = 'tr' + (moore ? ' moore' : '');
      zona.replaceChildren(...(moore ? ['Estado', 'X = 0 →', 'X = 1 →', 'Salida'] : ['Estado', 'X = 0 →', '', 'X = 1 →', '']).map(t => el('span.tr-h', t)), ...f.flatMap((_, i) => [el('b', nm(i)), ...(moore ? [sel(i, 0), sel(i, 2), z(i, 1)] : [sel(i, 0), z(i, 1), sel(i, 2), z(i, 3)])]));
    };
    div.limpiar = () => { datos.tabla = ''; div.poner(); };
    div.append(el('span.rot', c.et), el('small', c.ayuda), zona);
    return div;
  }
  OC.ui.EDITORES = { ondas, estados };
})();
