/* Redes de compuertas NAND o NOR. Una red es una lista de compuertas {id, ent:[señales]}. */
OC.red = (function () {
  const { env } = OC.bool;

  function nueva(U) {
    const gs = [], cache = new Map();
    const g = (...ent) => {
      const u = [...new Set(ent)], k = [...u].sort().join('|');
      if (cache.has(k)) return cache.get(k);          // reutiliza compuertas repetidas
      const id = '#' + gs.length; gs.push({ id, ent: u }); cache.set(k, id); return id;
    };
    const inv = s => { const q = gs.find(x => x.id === s); return q && q.ent.length === 1 ? q.ent[0] : g(s); };
    return { U, gs, g, inv };
  }
  /* deja solo las compuertas que llegan a la salida y las renumera g1, g2… */
  function cerrar(red, salida) {
    const usa = new Set();
    (function r(s) { const q = red.gs.find(x => x.id === s); if (q && !usa.has(s)) { usa.add(s); q.ent.forEach(r); } })(salida);
    const gs = red.gs.filter(x => usa.has(x.id)), nom = {}; gs.forEach((x, i) => nom[x.id] = 'g' + (i + 1));
    return { U: red.U, salida: nom[salida] || salida, gs: gs.map(x => ({ id: nom[x.id], ent: x.ent.map(e => nom[e] || e) })) };
  }
  const bin = (xs, t, modo) => {
    if (xs.length === 1) return xs[0];
    const k = modo === 'izq' ? xs.length - 1 : modo === 'der' ? 1 : xs.length >> 1;
    return { t, xs: [bin(xs.slice(0, k), t, modo), bin(xs.slice(k), t, modo)] };
  };
  /* red de 2 entradas a partir de un árbol */
  function deArbol(ast, U, modo) {
    const red = nueva(U), { g, inv } = red, D = U === 'NAND' ? 'and' : 'or';   // D: operación que la compuerta niega
    function val(e, pos) {
      if (e.t === 'var') return pos ? e.n : inv(e.n);
      if (e.t === 'not') return val(e.a, !pos);
      if (e.t === 'nand') return val({ t: 'and', xs: e.xs }, !pos);
      if (e.t === 'nor') return val({ t: 'or', xs: e.xs }, !pos);
      if (e.t === 'xnor') return val({ t: 'xor', xs: e.xs }, !pos);
      if (e.t === 'imp') return val({ t: 'or', xs: [OC.bool.neg(e.xs[0]), e.xs[1]] }, pos);
      if (e.xs.length > 2) e = bin(e.xs, e.t, modo);
      const [a, b] = e.xs;
      if (e.t === 'xor') {
        const x = val(a, true), y = val(b, true), n = g(x, y), s = g(g(x, n), g(y, n));
        return pos === (U === 'NAND') ? s : inv(s);    // 4 NAND dan XOR; 4 NOR dan XNOR
      }
      if (e.t === D) { const s = g(val(a, true), val(b, true)); return pos ? inv(s) : s; }
      const s = g(val(a, false), val(b, false)); return pos ? s : inv(s);
    }
    return cerrar(red, val(ast, true));
  }
  /* red de dos niveles: listas de literales (SOP para NAND, POS para NOR) */
  function dosNiveles(ters, U) {
    const red = nueva(U), { g, inv } = red;
    const s = l => l.endsWith("'") ? inv(l.slice(0, -1)) : l;
    const no = l => l.endsWith("'") ? l.slice(0, -1) : inv(l);
    if (ters.length === 1) return cerrar(red, ters[0].length === 1 ? s(ters[0][0]) : inv(g(...ters[0].map(s))));
    return cerrar(red, g(...ters.map(t => t.length === 1 ? no(t[0]) : g(...t.map(s)))));
  }
  function simular(red, vars, i) {
    const v = env(i, vars);
    for (const q of red.gs) { const e = q.ent.map(x => v[x]); v[q.id] = +(red.U === 'NAND' ? !e.every(Boolean) : !e.some(Boolean)); }
    return v;
  }
  const texto = (q, U) => { const e = q.ent.length === 1 ? [q.ent[0], q.ent[0]] : q.ent; return `(${e.join(U === 'NAND' ? ' · ' : ' + ')})'`; };
  return { deArbol, dosNiveles, simular, texto };
})();
