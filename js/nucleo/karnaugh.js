/* Mapa de Karnaugh de 2 a 5 variables: lo usan 5.B y 5.C. */
OC.karnaugh = (function () {
  const M = OC.min, B = OC.bool, b = OC.b, P = OC.paso;
  const letras = (juego, n) => juego === 'W' ? ['V', 'W', 'X', 'Y', 'Z'].slice(5 - n) : ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  const valores = f => [...Array(1 << f.n).keys()].map(i => f.dc.includes(i) ? 'X' : f.unos.includes(i) ? '1' : '0');
  const y = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0];
  const lista = (l, p = 'm') => l.map(i => p + i).join(', ');

  function explica(c, f) {
    const n = f.n, bits = M.bitsDe(c, n);
    const cambian = f.vars.filter((_, k) => bits[k] === '–'), quedan = f.vars.map((v, k) => bits[k] === '–' ? null : `${v} = ${bits[k]}`).filter(Boolean);
    let t = cambian.length ? `${y(cambian)} ${cambian.length > 1 ? 'cambian' : 'cambia'}` : 'Ninguna variable cambia';
    t += quedan.length ? `; ${quedan.length > 1 ? 'quedan' : 'queda'} ${quedan.join(', ')}.` : ': cubre todo el mapa.';
    if (n === 5 && bits[0] === '–') t += ` Ocupa la misma posición en ambas capas, por eso se elimina ${f.vars[0]}.`;
    const dc = c.celdas.filter(i => f.dc.includes(i));
    if (dc.length) t += ` Usa la X de ${lista(dc)} para agrandarse.`;
    return t;
  }

  /* pasos para una forma: SOP agrupa unos, POS agrupa ceros */
  function forma(f, tipo) {
    const pos = tipo === 'POS', obj = pos ? f.ceros : f.unos, L = pos ? 'H' : 'G', un = pos ? 'ceros' : 'unos', u = pos ? '0' : '1';
    const F = B.fn(f.vars), r = M.minimizar(f.n, obj, f.dc);
    const expr = s => pos ? M.pos(s.map(i => r.primos[i]), f.vars) : M.sop(s.map(i => r.primos[i]), f.vars);
    const sel = r.soluciones[0], sols = r.soluciones.map(expr), cubos = sel.map(i => r.primos[i]);
    const ter = c => { const t = pos ? M.clausula(c, f.vars) : M.termino(c, f.vars); return t.includes('+') ? `(${t})` : t; };
    const res = { tipo, expr: sols[0], sols, cubos, r, literales: M.literales(cubos, f.n), epi: r.esenciales.map(i => ter(r.primos[i])), pis: r.primos.map(ter), pasos: [] };
    if (!obj.length) {
      res.pasos.push(P(`Forma mínima ${tipo}`, `Sin ${un} que agrupar, la función es constante`, '', b.destacado(`${F} = ${sols[0]}`)));
      return res;
    }
    const G = r.primos.map((c, i) => ({ id: L + (i + 1), celdas: c.celdas, color: i }));
    res.pasos.push(P(`Agrupar los ${un} (implicantes primos)`, 'Grupos de 1, 2, 4, 8 o 16, lo más grandes posible',
      'Cada grupo de 2ᵏ celdas elimina k variables: las que cambian dentro del grupo.' + (pos ? ' Al agrupar ceros, cada grupo da una suma y la variable que vale 1 va negada.' : '') + (f.dc.length ? ` Una X se toma como ${u} solo si agranda un grupo con al menos un ${u} real.` : ''),
      b.mapa({ vars: f.vars, valores: valores(f), grupos: G, pos }),
      b.grupos(r.primos.map((c, i) => ({ t: `${L}${i + 1} · ${c.celdas.length} ${c.celdas.length > 1 ? 'celdas' : 'celda'}`, v: ter(c), sub: `{${lista(c.celdas)}}`, nota: explica(c, f), color: i })))));
    const resto = obj.filter(m => !r.esenciales.some(i => r.primos[i].celdas.includes(m)));
    res.pasos.push(P(`Identificar implicantes esenciales (${tipo})`, `EPI = único que cubre algún ${u}`,
      !resto.length ? `Los esenciales entran siempre, y aquí ya cubren todos los ${un}.`
        : `${r.esenciales.length ? 'Los esenciales entran siempre. Quedan' : 'Ningún implicante es esencial. Quedan'} sin cubrir ${lista(resto)}: se elige la cobertura mínima entre los demás implicantes.`,
      b.tabla(['Grupo', 'Implicante primo', 'Cubre', 'Lo cubre solo él', '¿Esencial?'], r.primos.map((c, i) => [
        G[i].id, ter(c), lista(c.celdas.filter(x => !f.dc.includes(x))), lista(r.solo[i]) || '—',
        r.esenciales.includes(i) ? { t: 'Sí · EPI', chip: 'v' } : sel.includes(i) ? { t: 'No · elegido', chip: 'n' } : { t: 'No · se omite', chip: 'g' }]))));
    res.pasos.push(P(`Expresión mínima ${tipo}`, pos ? 'Producto de las sumas elegidas' : 'Suma de los implicantes elegidos', '',
      b.destacado(`${F} = ${sols[0]}`),
      b.nota(`${cubos.length} ${cubos.length > 1 ? 'términos' : 'término'} · ${res.literales} ${res.literales === 1 ? 'literal' : 'literales'}.`),
      sols.length > 1 && b.lineas([`Hay ${sols.length} soluciones mínimas equivalentes:`, ...sols.slice(0, 8).map(s => `${F} = ${s}`), ...(sols.length > 8 ? ['…'] : [])])));
    return res;
  }

  function resolver(f, cual) {
    const F = B.fn(f.vars), n = f.n, pasos = [];
    pasos.push(P('Llenar el mapa en orden Gray', 'Celdas vecinas difieren en 1 bit',
      f.origen === 'expr' ? `La expresión vale 1 en ${B.sigma(f.unos)}. Se coloca 1 en esas celdas y 0 en el resto.`
        : f.origen === 'pi' ? `Se coloca 0 en cada maxitérmino de la lista${f.dc.length ? ', X en los don’t care' : ''} y 1 en el resto.`
          : `Se coloca 1 en cada minitérmino de la lista${f.dc.length ? ', X en los don’t care' : ''} y 0 en el resto.`,
      b.mapa({ vars: f.vars, valores: valores(f), grupos: [] }),
      n > 2 && b.nota(n === 5 ? `Dos capas: ${f.vars[0]} = 0 (m0–m15) y ${f.vars[0]} = 1 (m16–m31). Cada celda es adyacente a su celda espejo de la otra capa.` : 'El mapa es toroidal: el borde izquierdo toca al derecho' + (n === 4 ? ' y el superior al inferior.' : '.'))));
    const s = cual !== 'POS' ? forma(f, 'SOP') : null, p = cual !== 'SOP' ? forma(f, 'POS') : null, ambas = [s, p].filter(Boolean);
    for (const x of ambas) pasos.push(...x.pasos);
    const ver = x => {
      const u = B.unos(x.tipo === 'SOP' ? M.astSop(x.cubos, f.vars) : M.astPos(x.cubos, f.vars), f.vars);
      const ok = f.unos.every(i => u.includes(i)) && f.ceros.every(i => !u.includes(i));
      return { t: `${x.tipo} vale 1 en ${B.sigma(u.filter(i => !f.dc.includes(i)))}${f.dc.length ? ' (sin contar las X)' : ''} ${ok ? '✓' : '✗'}`, ok };
    };
    pasos.push(P('Verificación', 'La expresión mínima debe reproducir la tabla', 'Se evalúa el resultado en cada combinación y se compara con la función original.',
      b.lineas([`Función: ${B.sigma(f.unos)}${f.dc.length ? ` + d(${f.dc.join(', ')})` : ''} = ${B.pi(f.ceros)}${f.dc.length ? ` · D(${f.dc.join(', ')})` : ''}`, ...ambas.map(ver)])));
    return {
      respuesta: {
        lineas: ambas.map(x => `${x.tipo} · ${F} = ${x.expr}`),
        chips: ambas.flatMap(x => [`${x.epi.length} EPI en ${x.tipo}`, `${x.literales} literales en ${x.tipo}`, ...(x.sols.length > 1 ? [`${x.sols.length} soluciones mínimas en ${x.tipo}`] : [])]),
      }, pasos, valor: { sop: s, pos: p }
    };
  }
  return { resolver, letras, valores, lista };
})();
