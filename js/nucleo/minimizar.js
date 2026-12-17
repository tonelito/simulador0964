/* Minimizador exacto (Quine-McCluskey + búsqueda de cobertura). Lo comparten todos los temas booleanos.
   Un "cubo" es un grupo de celdas: {val, mask, celdas}; mask marca los bits que cambian (los guiones). */
OC.min = (function () {
  const pc = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const cmp = (a, b) => b.celdas.length - a.celdas.length || comparar(a.celdas, b.celdas);
  function comparar(x, y) { for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }

  /* Devuelve los niveles de combinación (para mostrar el método) y los implicantes primos. */
  function primos(lista) {
    let actual = [...new Set(lista)].sort((a, b) => a - b).map(i => ({ val: i, mask: 0, celdas: [i], usado: false }));
    const niveles = [], pr = [];
    while (actual.length) {
      niveles.push(actual);
      const sig = new Map();
      for (let i = 0; i < actual.length; i++) for (let j = i + 1; j < actual.length; j++) {
        const a = actual[i], b = actual[j];
        if (a.mask !== b.mask || pc(a.val ^ b.val) !== 1) continue;
        a.usado = b.usado = true;
        const c = { val: a.val & b.val, mask: a.mask | (a.val ^ b.val), celdas: [...a.celdas, ...b.celdas].sort((x, y) => x - y), usado: false };
        sig.set(c.mask + '/' + c.val, c);
      }
      pr.push(...actual.filter(c => !c.usado));
      actual = [...sig.values()];
    }
    return { niveles, primos: pr.sort(cmp) };
  }

  function minimizar(n, on, dc = []) {
    if (!on.length) return { primos: [], esenciales: [], solo: [], soluciones: [[]], niveles: [] };
    const { niveles, primos: todos } = primos([...on, ...dc]);
    const pr = todos.filter(p => p.celdas.some(c => on.includes(c)));
    const lits = pr.map(p => n - pc(p.mask));
    const quien = new Map(on.map(m => [m, pr.map((p, i) => p.celdas.includes(m) ? i : -1).filter(i => i >= 0)]));
    const solo = pr.map((_, i) => on.filter(m => quien.get(m).length === 1 && quien.get(m)[0] === i));
    const esenciales = pr.map((_, i) => i).filter(i => solo[i].length);
    const cubre = (sel, m) => quien.get(m).some(i => sel.includes(i));
    /* solución voraz: da una cota inicial para podar la búsqueda exacta */
    let voraz = [...esenciales], pend = on.filter(m => !cubre(voraz, m));
    while (pend.length) {
      let mejor = 0, gan = -1;
      pr.forEach((p, i) => { const g = pend.filter(m => p.celdas.includes(m)).length * 100 - lits[i]; if (g > gan) { gan = g; mejor = i; } });
      voraz.push(mejor); pend = pend.filter(m => !pr[mejor].celdas.includes(m));
    }
    const costo = s => s.length * 1000 + s.reduce((t, i) => t + lits[i], 0);
    let best = costo(voraz), sols = new Map([[clave(voraz), voraz]]), nodos = 0;
    (function rec(sel, pend, c) {
      if (c > best || nodos++ > 60000) return;
      if (!pend.length) {
        if (c < best) { best = c; sols = new Map(); }
        sols.set(clave(sel), sel); return;
      }
      let m = pend[0]; for (const x of pend) if (quien.get(x).length < quien.get(m).length) m = x;
      for (const i of quien.get(m)) rec([...sel, i], pend.filter(x => !pr[i].celdas.includes(x)), c + 1000 + lits[i]);
    })([...esenciales], on.filter(m => !cubre(esenciales, m)), costo(esenciales));
    const soluciones = [...sols.values()].map(s => [...new Set(s)].sort((a, b) => a - b)).sort(comparar);
    return { primos: pr, esenciales, solo, soluciones, niveles, todosPrimos: todos };
  }
  const clave = s => [...s].sort((a, b) => a - b).join(',');

  const bitsDe = (c, n) => [...Array(n).keys()].map(k => { const b = 1 << (n - 1 - k); return c.mask & b ? '–' : c.val & b ? '1' : '0'; }).join('');
  const lits = (c, vars, pos) => [...bitsDe(c, vars.length)].map((b, k) => b === '–' ? null : vars[k] + ((b === '1') === !pos ? '' : "'")).filter(Boolean);
  const termino = (c, vars) => lits(c, vars).join('') || '1';
  const clausula = (c, vars) => lits(c, vars, true).join(' + ') || '0';
  const sop = (cs, vars) => cs.map(c => termino(c, vars)).join(' + ') || '0';
  function pos(cs, vars) {
    if (!cs.length) return '1';
    const t = cs.map(c => ({ t: clausula(c, vars), l: lits(c, vars).length })).sort((a, b) => a.l === 1 ? -1 : 0);
    return cs.length === 1 ? t[0].t : t.map(x => x.l > 1 ? `(${x.t})` : x.t).join('');
  }
  const literales = (cs, n) => cs.reduce((t, c) => t + n - pc(c.mask), 0);
  const lit = s => s.endsWith("'") ? OC.bool.not(OC.bool.V(s.slice(0, -1))) : OC.bool.V(s);
  const arma = (t, l, vacio) => l.length ? OC.bool.mk(t, l) : OC.bool.K(vacio);
  const astSop = (cs, vars) => arma('or', cs.map(c => arma('and', lits(c, vars).map(lit), 1)), 0);
  const astPos = (cs, vars) => arma('and', cs.map(c => arma('or', lits(c, vars, true).map(lit), 0)), 1);
  /* atajo: la SOP mínima de una lista de minitérminos */
  function mejor(n, on, dc) { const r = minimizar(n, on, dc); return r.soluciones[0].map(i => r.primos[i]); }
  return { minimizar, mejor, bitsDe, lits, termino, clausula, sop, pos, literales, astSop, astPos, lit, pc };
})();
