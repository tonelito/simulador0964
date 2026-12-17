/* 4.C De Morgan, complemento F' y dual */
OC.solvers['4C'] = function (d) {
  const B = OC.bool, b = OC.b, P = OC.paso, A = OC.alg, { ast, vars } = B.leer(d.expr, 'expr'), n = vars.length, F = B.fn(vars), que = d.que || 'todo', tabla = [...Array(1 << n).keys()];
  const NNF = [...A.INVOL, ...A.DEF, ...A.MORGAN], def = A.reducir(ast, A.DEF), base = def.ast;   // base: sin XOR, NAND, etc.
  const alg = (f, ini, ley, ls) => b.algebra([{ e: `${f} = ${ini}`, ley }, ...ls.map(x => ({ e: `${f} = ${x.e}`, ley: x.ley }))]);
  const pasos = [], lineas = [], valor = {}, negs = A.reducir(ast, NNF);
  if (que === 'negaciones' || (que === 'todo' && negs.lineas.length)) {
    pasos.push(P(`Romper las negaciones de ${F}`, 'De Morgan: se parte la barra y se cambia + por ·', negs.lineas.length ? 'De afuera hacia adentro, hasta que ninguna negación afecte a un paréntesis.' : 'Ninguna negación afecta a un paréntesis: no hay nada que romper.', alg(F, B.str(ast), 'Función original', negs.lineas)));
    valor.neg = B.str(negs.ast); lineas.push(`${F} = ${valor.neg}`);
    if (que === 'negaciones') {
      const r = A.simplificar(negs.ast, vars);
      if (r.lineas.length) { pasos.push(P('Expandir y simplificar', 'Cada línea indica la ley usada', '', alg(F, valor.neg, 'Sin negaciones compuestas', r.lineas))); valor.sop = r.minima; lineas.push(`Simplificada: ${F} = ${r.minima}`); }
    }
  }
  let comp, dual;
  const dualizar = a => a.t === 'const' ? B.K(1 - a.v) : a.t === 'not' ? B.not(dualizar(a.a)) : a.xs ? { t: a.t === 'and' ? 'or' : 'and', xs: a.xs.map(dualizar) } : a;
  if (que === 'todo' || que === 'comp') {
    const r = A.reducir(B.not(ast), NNF); comp = r.ast; valor.comp = B.str(comp); lineas.push(`${F}' = ${valor.comp}`);
    pasos.push(P(`Complemento ${F}'`, "De Morgan: (A + B)' = A'·B'  y  (A·B)' = A' + B'", 'Se niega toda la función y se rompe la barra de afuera hacia adentro.', alg(F + "'", B.str(B.not(ast)), 'Negar toda la función', r.lineas)));
  }
  if (que === 'todo' || que === 'dual') {
    dual = dualizar(base); valor.dual = B.str(dual); lineas.push(`${F}ᴰ = ${valor.dual}`);
    pasos.push(P(`Dual ${F}ᴰ`, 'Dualidad: + ↔ ·  y  0 ↔ 1; las variables NO se niegan', 'Se conservan los paréntesis de cada término y los literales quedan igual.', def.lineas.length > 0 && alg(F, B.str(ast), 'Función original', def.lineas), b.algebra([{ e: `${F} = ${B.str(base)}`, ley: 'Función' }, { e: `${F}ᴰ = ${valor.dual}`, ley: 'Intercambiar + ↔ · y 0 ↔ 1' }])));
  }
  const ver = [], ev = (a, i) => B.evaluar(a, B.env(i, vars));
  if (negs.lineas.length) ver.push({ t: `${F} sin negaciones compuestas: misma tabla ✓`, ok: tabla.every(i => ev(ast, i) === ev(negs.ast, i)) });
  if (comp) ver.push(`${F} = ${B.sigma(B.unos(ast, vars))}`, `${F}' = ${B.sigma(B.unos(comp, vars))}`, { t: `${F}·${F}' = 0 (ningún minitérmino en común) ✓`, ok: tabla.every(i => !(ev(ast, i) && ev(comp, i))) }, { t: `${F} + ${F}' = 1 (entre ambas cubren las ${1 << n} filas) ✓`, ok: tabla.every(i => ev(ast, i) || ev(comp, i)) });
  if (dual) ver.push({ t: `Si en ${F}ᴰ se niega cada literal, se obtiene ${F}' ✓`, ok: tabla.every(i => ev(dual, (1 << n) - 1 - i) === 1 - ev(ast, i)) });
  if (!ver.length) ver.push({ t: 'La expresión no cambió ✓', ok: 1 });
  pasos.push(P('Verificación', comp ? "F·F' = 0  y  F + F' = 1" : 'Comparar tablas de verdad', '', b.lineas(ver)));
  return { respuesta: { lineas, chips: [`${n} ${n === 1 ? 'variable' : 'variables'}`] }, pasos, valor };
};
