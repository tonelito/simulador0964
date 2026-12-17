/* 4.D Implementación solo NAND / solo NOR */
OC.solvers['4D'] = function (d) {
  const B = OC.bool, M = OC.min, b = OC.b, P = OC.paso, R = OC.red, { ast, vars } = B.leer(d.expr, 'expr'), n = vars.length, F = B.fn(vars), U = d.U === 'NOR' ? 'NOR' : 'NAND', nand = U === 'NAND', todas = [...Array(1 << n).keys()];
  if (vars.some(v => /^g\d+$/.test(v))) OC.num.error('Los nombres g1, g2… se reservan para las compuertas; usa otras variables.', 'expr');
  const on = B.unos(ast, vars), off = B.resto(on, n);
  if (!on.length || !off.length) OC.num.error(`La función es constante (${on.length ? 1 : 0}): no necesita compuertas.`, 'expr');
  const sop = M.mejor(n, on), pos = M.mejor(n, off), sS = M.sop(sop, vars), sP = M.pos(pos, vars), pasos = [];
  let red;
  if (d.ent === '2') {
    /* se prueban varias expresiones equivalentes y se conserva la red con menos compuertas */
    const tiene = (a, f) => f(a) || (a.a ? tiene(a.a, f) : a.xs ? a.xs.some(x => tiene(x, f)) : false);
    const c = [{ a: ast, e: B.str(ast), de: 'la expresión original' }, { a: M.astSop(sop, vars), e: sS, de: 'la SOP mínima' }, { a: M.astPos(pos, vars), e: sP, de: 'la POS mínima' }].filter(x => !tiene(x.a, q => q.t === 'const'));
    const fac = OC.alg.factorizar(sop, vars); if (fac) c.push({ a: fac.ast, e: fac.e, de: 'la SOP factorizada' });
    if (n > 1) for (const neg of [0, 1]) if (todas.every(i => M.pc(i) % 2 === (neg ^ +on.includes(i)))) { const x = { t: 'xor', xs: vars.map(B.V) }, a = neg ? B.not(x) : x; c.push({ a, e: B.str(a), de: neg ? 'su forma XNOR' : 'su forma XOR' }); }
    const k = c.flatMap(x => ['izq', 'der', 'mitad'].map(m => ({ ...x, r: R.deArbol(x.a, U, m) }))).sort((x, y) => x.r.gs.length - y.r.gs.length)[0];
    red = k.r;
    pasos.push(P('Elegir la expresión de partida', 'Menos operaciones → menos compuertas', `Se parte de ${k.de}: de las formas comparadas, es la que usa menos compuertas.`, b.lineas([`SOP mínima: ${F} = ${sS}`, `POS mínima: ${F} = ${sP}`, { t: `Se implementa: ${F} = ${k.e}`, fuerte: 1 }])));
    pasos.push(P(`Equivalencias con ${U} de 2 entradas`, `${U} es universal`, 'Cada operación se sustituye por su equivalente; dos inversores seguidos se cancelan (involución).',
      b.tabla(['Operación', `Con ${U}`, 'Compuertas'], nand ? [["A'", "(A·A)'", '1'], ['A·B', "((A·B)')'", '2'], ['A + B', "(A'·B')'", '3'], ['A ⊕ B', "n = (A·B)'; ((A·n)'·(B·n)')'", '4']] : [["A'", "(A + A)'", '1'], ['A + B', "((A + B)')'", '2'], ['A·B', "(A' + B')'", '3'], ["(A ⊕ B)'", "n = (A + B)'; ((A + n)' + (B + n)')'", '4']])));
  } else {
    const L = (nand ? sop : pos).map(c => M.lits(c, vars, !nand)), e = nand ? sS : sP; red = R.dosNiveles(L, U);
    pasos.push(P(nand ? 'Obtener la SOP mínima' : 'Obtener la POS mínima', nand ? 'AND–OR equivale a NAND–NAND' : 'OR–AND equivale a NOR–NOR', nand ? 'Para NAND se parte de una suma de productos.' : 'Para NOR se parte de un producto de sumas.', b.destacado(`${F} = ${e}`),
      n >= 2 && n <= 4 && b.enlace('5B', 'Ver el Mapa de Karnaugh →', { mins: d.expr, dc: '', forma: nand ? 'SOP' : 'POS' })));
    const neg = l => l.length === 1 ? (l[0].endsWith("'") ? l[0].slice(0, -1) : l[0] + "'") : `(${l.join(nand ? '·' : ' + ')})'`;
    pasos.push(P('Doble negación y De Morgan', nand ? "De Morgan: (P + Q)' = P'·Q'" : "De Morgan: (P·Q)' = P' + Q'", 'Negar dos veces no cambia la función; la negación interna se parte con De Morgan.',
      b.algebra([{ e: `${F} = ${e}`, ley: 'Forma mínima' }, { e: `${F} = ((${e})')'`, ley: "Involución: (A')' = A" }, ...(L.length > 1 ? [{ e: `${F} = (${L.map(neg).join(nand ? ' · ' : ' + ')})'`, ley: nand ? "De Morgan: (P + Q)' = P'·Q'" : "De Morgan: (P·Q)' = P' + Q'" }] : [])])));
  }
  const tot = red.gs.length, sim = todas.map(i => R.simular(red, vars, i)), vis = red.gs.map(g => g.id);
  const eq = id => M.sop(M.mejor(n, todas.filter(i => sim[i][id])), vars);
  pasos.push(P('Listar las compuertas', `Cada g es una compuerta ${U}`, tot ? 'Una compuerta con la misma señal en ambas entradas funciona como inversor.' : `${F} es directamente una variable: no hace falta ninguna compuerta.`,
    tot > 0 && b.tabla(['Compuerta', `Entradas (${U})`, 'Equivale a', 'Papel'], red.gs.map(g => [g.id, R.texto(g, U), eq(g.id), g.id === red.salida ? { t: 'Salida ' + F, chip: 'v' } : g.ent.length === 1 ? { t: 'Inversor', chip: 'n' } : { t: U, chip: 'a' }]))));
  const ok = sim.every((v, i) => v[red.salida] === +on.includes(i));
  pasos.push(P('Verificación con tabla de verdad', 'La salida debe coincidir con la función', '', b.tabla(['#', ...vars, ...vis, F].map(t => ({ t, num: 1, tal: 1 })), sim.map((v, i) => ({ hl: on.includes(i), celdas: [{ t: String(i), c: 'g' }, ...[...vars, ...vis].map(x => String(v[x])), { t: String(+on.includes(i)), c: 'a', fuerte: 1 }] }))), b.lineas([{ t: `${red.salida} = ${F} en las ${1 << n} filas ✓`, ok }])));
  return { respuesta: { lineas: [`${F} = ${nand ? sS : sP}`, ...(tot ? [`${F} = ${red.salida} = ${R.texto(red.gs[tot - 1], U)}`] : [])], chips: [`${tot} ${tot === 1 ? 'compuerta' : 'compuertas'} ${U}`, d.ent === '2' ? 'De 2 entradas' : `Dos niveles${red.gs.some(g => g.ent.length === 1) ? ' + inversores' : ''}`] }, pasos, valor: { total: tot, ok, red } };
};
