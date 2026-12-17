/* Simulación de latches, flip-flops y autómatas. El tiempo se divide en intervalos: la señal '0110'
   vale 0 entre t0 y t1, 1 entre t1 y t3, etc. Valores de salida: '0', '1' o '?' (no se puede predecir). */
OC.sec = (function () {
  const N = OC.num, no = v => v === '?' ? '?' : v === '1' ? '0' : '1';

  function senales(d, ids, campo = 'ondas', max = 48) {
    const r = {}; let n = 0;
    for (const id of ids) {
      const t = String(d[id] ?? '').replace(/[\s,_]/g, ''), et = OC.sec.nombre(id);
      if (!t) N.error(`Falta la señal ${et}.`, campo);
      if (/[^01]/.test(t)) N.error(`La señal ${et} solo puede tener 0 y 1.`, campo);
      if (t.length > max) N.error(`Máximo ${max} intervalos.`, campo);
      if (n && t.length !== n) N.error(`Todas las señales deben durar lo mismo: ${et} tiene ${t.length} intervalos y la primera ${n}.`, campo);
      n = t.length; r[id] = t;
    }
    return { ...r, n };
  }

  /* Latch SR. activo: '1' (NOR, o con EN) o '0' (NAND). en: señal de habilitación opcional.
     prohibido: valor que toman Q y Q' a la vez mientras duran las dos órdenes. */
  function latch({ S, R, en, activo = '1', prohibido = '0', q0 = '0' }) {
    let q = q0, qn = no(q0), malo = false; const f = [];
    for (let i = 0; i < S.length; i++) {
      const e = !en || en[i] === '1', s = e && S[i] === activo, r = e && R[i] === activo; let k;
      if (s && r) { q = qn = prohibido; malo = true; k = 'prohibido'; }
      else if (s) { q = '1'; qn = '0'; malo = false; k = 'set'; }
      else if (r) { q = '0'; qn = '1'; malo = false; k = 'reset'; }
      else if (malo) { q = qn = '?'; malo = false; k = 'carrera'; }
      else k = q === '?' ? 'incierto' : e ? 'hold' : 'opaco';
      f.push({ q, qn, k });
    }
    return f;
  }

  const FF = {
    D: { ent: ['D'], sig: (q, e) => e.D, modo: e => e.D === '1' ? 'Set' : 'Reset', ec: 'Q(t+1) = D', tabla: [['0', '0', 'Reset'], ['1', '1', 'Set']], exc: (a, b) => ({ D: b }) },
    JK: { ent: ['J', 'K'], sig: (q, e) => ({ '00': q, '01': '0', '10': '1', '11': no(q) })[e.J + e.K], modo: e => ({ '00': 'Hold', '01': 'Reset', '10': 'Set', '11': 'Toggle' })[e.J + e.K], ec: "Q(t+1) = J·Q' + K'·Q",
      tabla: [['0', '0', 'Q(t)', 'Hold'], ['0', '1', '0', 'Reset'], ['1', '0', '1', 'Set'], ['1', '1', "Q'(t)", 'Toggle']], exc: (a, b) => a === '0' ? { J: b, K: 'X' } : { J: 'X', K: no(b) } },
    T: { ent: ['T'], sig: (q, e) => e.T === '1' ? no(q) : q, modo: e => e.T === '1' ? 'Toggle' : 'Hold', ec: 'Q(t+1) = T ⊕ Q', tabla: [['0', 'Q(t)', 'Hold'], ['1', "Q'(t)", 'Toggle']], exc: (a, b) => ({ T: a === b ? '0' : '1' }) },
    SR: { ent: ['S', 'R'], sig: (q, e) => ({ '00': q, '01': '0', '10': '1', '11': '?' })[e.S + e.R], ec: "Q(t+1) = S + R'·Q, con S·R = 0", exc: (a, b) => a === '0' ? { S: b, R: b === '1' ? '0' : 'X' } : { S: b === '1' ? 'X' : '0', R: no(b) } },
  };
  const esFlanco = (c, i, sube) => i > 0 && c[i - 1] === (sube ? '0' : '1') && c[i] === (sube ? '1' : '0');

  /* Flip-flop: en el flanco lee las entradas JUSTO ANTES (intervalo i−1). PRE' y CLR' mandan siempre. */
  function flipflop({ tipo, s, sube, q0 = '0' }) {
    let q = q0, qn = no(q0), malo = false; const f = [];
    for (let i = 0; i < s.n; i++) {
      const pre = s.PRE && s.PRE[i] === '0', clr = s.CLR && s.CLR[i] === '0', fl = esFlanco(s.CLK, i, sube), ant = q; let k = 'hold', e = null;
      if (pre && clr) { q = qn = '1'; malo = true; k = 'prohibido'; }
      else if (pre) { k = q === '1' && qn === '0' ? 'presetSigue' : 'preset'; q = '1'; qn = '0'; malo = false; }
      else if (clr) { k = q === '0' ? 'clearSigue' : 'clear'; q = '0'; qn = '1'; malo = false; }
      else {
        if (malo) { q = qn = '?'; malo = false; k = 'carrera'; }
        if (fl) { e = Object.fromEntries(FF[tipo].ent.map(x => [x, s[x][i - 1]])); q = FF[tipo].sig(q, e); qn = no(q); k = 'flanco'; }
      }
      f.push({ q, qn, k, e, ant, fl });
    }
    return f;
  }

  /* Detector de una secuencia. El estado k significa "ya vi los primeros k bits del patrón". */
  function detector(p, modelo, solapa) {
    const m = p.length, total = modelo === 'Moore' ? m + 1 : m, tr = [];
    for (let k = 0; k < total; k++) for (const x of '01') {
      const base = k === m && !solapa ? '' : p.slice(0, k), visto = base + x, halla = visto === p;
      let j = Math.min(visto.length, modelo === 'Moore' ? m : m - 1);
      while (!visto.endsWith(p.slice(0, j))) j--;
      if (modelo === 'Mealy' && halla && !solapa) j = 0;
      tr.push({ de: k, x, visto, a: j, z: modelo === 'Moore' ? +(k === m) : +halla });
    }
    return { m, total, tr, salto: (k, x) => tr[2 * k + +x] };
  }
  const ultimo = a => a[a.length - 1];
  function correr(det, X, modelo) {
    const est = [0], z = [];
    for (const x of X) { const t = det.salto(ultimo(est), x); z.push(t.z); est.push(t.a); }
    /* en Moore la salida pertenece al estado alcanzado DESPUÉS del flanco */
    return { est, z: modelo === 'Moore' ? est.slice(1).map(e => +(e === det.m)) : z };
  }
  /* búsqueda directa en la cadena, para comprobar el autómata por otro camino */
  function buscar(X, p, solapa) {
    const z = [...X].map(() => 0); let desde = 0;
    for (let i = p.length - 1; i < X.length; i++) if (i - p.length + 1 >= desde && X.slice(i - p.length + 1, i + 1) === p) { z[i] = 1; if (!solapa) desde = i + 1; }
    return z;
  }

  const bitsPara = M => Math.max(1, Math.ceil(Math.log2(M)));
  function codigos(M, tipo) {
    const n = tipo === 'onehot' ? M : bitsPara(M);
    return [...Array(M).keys()].map(i => (tipo === 'onehot' ? 1 << i : tipo === 'gray' ? i ^ (i >> 1) : i).toString(2).padStart(n, '0'));
  }
  const NOM = { PRE: "PRE'", CLR: "CLR'", Sn: "S'", Rn: "R'" };
  return { senales, latch, FF, flipflop, esFlanco, detector, correr, buscar, codigos, bitsPara, no, nombre: id => NOM[id] || id };
})();
