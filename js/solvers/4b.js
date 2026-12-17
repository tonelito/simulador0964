/* 4.B Simplificación algebraica con la ley de cada línea */
OC.solvers['4B'] = function (d) {
  const B = OC.bool, b = OC.b, P = OC.paso, { ast, vars } = B.leer(d.expr, 'expr'), n = vars.length, F = B.fn(vars), A = OC.alg;
  const r = A.simplificar(ast, vars), on = r.on.join(), unos = t => /^[01]$/.test(t) ? (t === '1' ? [...Array(1 << n).keys()] : []) : B.unos(B.leer(t).ast, vars);
  /* red de seguridad: cada línea debe equivaler a la función original */
  const mal = r.lineas.find(l => (l.ast ? B.unos(l.ast, vars) : unos(l.e)).join() !== on);
  if (mal) throw new Error('Error interno: esta línea no equivale a la original: ' + mal.e);
  const L = [{ e: `${F} = ${B.str(ast)}`, ley: 'Función original' }, ...r.lineas.map(x => ({ e: `${F} = ${x.e}`, ley: x.ley }))];
  const leyes = [...new Set(r.lineas.map(x => x.ley.split(/[:(]/)[0].trim()))];
  const lit0 = A.numLits(ast), lit1 = /^[01]$/.test(r.minima) ? 0 : A.numLits(B.leer(r.minima).ast), fac = r.factorizada && r.factorizada.lits < lit1 ? r.factorizada.e : null;
  const pasos = [P('Reducir aplicando postulados y teoremas', 'Cada línea indica entre paréntesis la ley usada', r.lineas.length ? '' : 'Ninguna ley reduce más la expresión: ya es una suma de productos mínima.', b.algebra(L))];
  if (fac) pasos.push(P('Sacar factor común (opcional)', 'Distributiva: AB + AC = A(B + C)', 'Como suma de productos ya es mínima; factorizando usa todavía menos literales.', b.algebra([{ e: `${F} = ${r.minima}`, ley: 'Suma de productos mínima' }, { e: `${F} = ${fac}`, ley: 'Distributiva: factor común' }])));
  pasos.push(P('Verificación', 'Ambas expresiones deben tener la misma tabla de verdad', '', b.lineas([`Original: ${B.sigma(r.on)}`, { t: `Simplificada: ${B.sigma(unos(r.minima))} ✓`, ok: unos(r.minima).join() === on }]), b.enlace('4A', 'Ver la tabla de verdad →', { expr: d.expr })));
  return { respuesta: { lineas: [`${F} = ${r.minima}`, ...(fac ? [`Factorizada: ${F} = ${fac}`] : [])], chips: [`De ${lit0} a ${lit1} literales`, ...leyes.slice(0, 5)] }, pasos, valor: { min: r.minima, fac, lineas: r.lineas } };
};
