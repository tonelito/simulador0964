/* 4.A Tabla de verdad con columnas intermedias */
OC.tablaVerdad = function (ast, vars, F) {
  const B = OC.bool, libres = [...'PQRSTUVWXYZHIJKLMN'].filter(c => !vars.includes(c) && c !== F), cols = [], vistos = new Map();
  for (let i = 1; i < 60; i++) if (!vars.includes('P' + i)) libres.push('P' + i);
  /* recorre el árbol de adentro hacia afuera y le da nombre a cada subexpresión */
  (function r(a, raiz) {
    if (a.t === 'var' || a.t === 'const') { if (raiz) cols.push({ n: F, txt: B.str(a), ast: a }); return a; }
    const k = OC.alg.key(a);
    if (!raiz && vistos.has(k)) return vistos.get(k);
    const hijo = a.a ? { ...a, a: r(a.a) } : { t: a.t, xs: a.xs.map(x => r(x)) };
    const lit = !raiz && a.t === 'not' && a.a.t === 'var', nom = raiz ? F : lit ? B.str(a) : libres.shift();
    cols.push({ n: nom, txt: B.str(hijo), ast: a, lit });
    const ref = lit ? a : B.V(nom); vistos.set(k, ref); return ref;
  })(ast, true);
  const filas = [...Array(1 << vars.length).keys()].map(i => {
    const e = B.env(i, vars);
    return { hl: B.evaluar(ast, e) === 1, celdas: [{ t: String(i), c: 'g' }, ...vars.map(v => String(e[v])), ...cols.map((c, j) => { const x = B.evaluar(c.ast, e); return j === cols.length - 1 ? { t: String(x), c: x ? 'a' : '', fuerte: 1 } : String(x); })] };
  });
  return { cols, bloque: OC.b.tabla(['#', ...vars, ...cols.map(c => c.lit ? c.n : `${c.n} = ${c.txt.replace(/ /g, '')}`)].map(t => ({ t, num: 1, tal: 1 })), filas) };
};
OC.solvers['4A'] = function (d) {
  const B = OC.bool, M = OC.min, b = OC.b, P = OC.paso, { ast, vars } = B.leer(d.expr, 'expr'), n = vars.length, F = B.fn(vars);
  const on = B.unos(ast, vars), off = B.resto(on, n), T = OC.tablaVerdad(ast, vars, F), cubos = M.mejor(n, on), min = M.sop(cubos, vars);
  const pasos = [
    P('Orden de evaluación', 'Primero paréntesis internos, luego NOT, AND, XOR, OR', 'La expresión se separa en subexpresiones. Cada una será una columna de la tabla.', b.chips(T.cols.filter(c => !c.lit).map(c => ({ n: c.n, v: c.txt })))),
    P('Tabla de verdad con columnas intermedias', 'n variables → 2ⁿ filas en orden binario', `Las filas resaltadas son las que hacen ${F} = 1.`, T.bloque),
    P('Leer formas canónicas', 'Variable en 0 → negada en el minitérmino', `Cada fila con ${F} = 1 da un minitérmino; los índices restantes son los maxitérminos.`,
      on.length > 0 && b.grupos(on.map(i => ({ t: `m${B.ind(i)} · ${OC.num.bin(i, n)}`, v: B.minitermino(i, vars, '·') }))), b.lineas([`${F} = ${B.sigma(on)}`, `${F} = ${B.pi(off)} · índices que faltan`])),
  ];
  if (on.length) {
    const L = OC.alg.canonico(on, vars);
    pasos.push(P('Simplificar la suma de minitérminos', 'Se indica la ley de cada línea', L.length === 1 ? 'Ningún par de minitérminos difiere en una sola variable: no se puede reducir.' : '', b.algebra(L.map(x => ({ e: `${F} = ${x.e}`, ley: x.ley }))),
      n >= 2 && n <= 5 && b.enlace(n === 5 ? '5C' : '5B', 'Comprobar con Mapa de Karnaugh →', { mins: d.expr, dc: '', forma: 'Ambas' })));
  }
  const u = B.unos(M.astSop(cubos, vars), vars);
  pasos.push(P('Verificación', `La mínima debe dar la misma columna ${F}`, '', b.lineas([{ t: `${min} vale 1 en ${B.sigma(u)} ✓`, ok: u.join() === on.join() }, `${on.length} unos + ${off.length} ceros = ${1 << n} filas`])));
  return { respuesta: { lineas: [`${F} = ${B.sigma(on)} = ${B.pi(off)}`, `${F}~mín~ = ${min}`], chips: [`${1 << n} filas`, `${on.length} unos`, `${off.length} ceros`] }, pasos, valor: { on, off, min } };
};
