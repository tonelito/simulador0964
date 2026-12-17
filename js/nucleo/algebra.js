/* Motor de álgebra de Boole: cada regla es una ley con nombre que reescribe el árbol de la expresión.
   simplificar() aplica leyes hasta llegar a una suma de productos y la compara con la mínima exacta. */
OC.alg = (function () {
  const { K, not, neg, mk, str, unos } = OC.bool, M = OC.min;
  const key = a => a.t === 'var' ? a.n : a.t === 'const' ? '#' + a.v : a.t === 'not' ? '!' + key(a.a)
    : a.t + '(' + (a.t === 'imp' ? a.xs.map(key) : a.xs.map(key).sort()).join(',') + ')';
  const nk = a => key(neg(a));
  const otro = t => t === 'and' ? 'or' : 'and';
  const partes = (x, t) => x.t === t ? x.xs : [x];           // factores de un producto o sumandos de una suma
  const arma = (t, xs) => xs.length ? mk(t, xs) : K(t === 'and' ? 1 : 0);
  const sin = (xs, ...q) => xs.filter(x => !q.includes(x));

  /* aplica f a todos los nodos: de abajo hacia arriba, o de afuera hacia adentro */
  function subir(a, f) {
    let x = a;
    if (a.a) { const y = subir(a.a, f); if (y !== a.a) x = { ...a, a: y }; }
    if (a.xs) { const y = a.xs.map(q => subir(q, f)); if (y.some((q, i) => q !== a.xs[i])) x = mk(a.t, y); }
    return f(x) || x;
  }
  function bajar(a, f) {
    const r = f(a); if (r) return r;
    if (a.a) { const y = bajar(a.a, f); return y === a.a ? a : { ...a, a: y }; }
    if (a.xs) { const y = a.xs.map(q => bajar(q, f)); return y.some((q, i) => q !== a.xs[i]) ? mk(a.t, y) : a; }
    return a;
  }
  const regla = (ley, f, modo = subir) => ({ ley, f, modo });

  const DEF = [
    regla("Definición de XNOR: (A ⊕ B)' = AB + A'B'", a => {
      const x = a.t === 'not' && a.a.t === 'xor' && a.a.xs.length === 2 ? a.a.xs : a.t === 'xnor' ? a.xs : null;
      return x && mk('or', [mk('and', [x[0], x[1]]), mk('and', [neg(x[0]), neg(x[1])])]);
    }, bajar),
    regla("Definición de XOR: A ⊕ B = A'B + AB'", a => {
      if (a.t !== 'xor') return;
      const [p, q, ...r] = a.xs, x = mk('or', [mk('and', [neg(p), q]), mk('and', [p, neg(q)])]);
      return r.length ? { t: 'xor', xs: [x, ...r] } : x;
    }, bajar),
    regla("Definición de NAND: A ↑ B = (AB)'", a => a.t === 'nand' && not(mk('and', a.xs))),
    regla("Definición de NOR: A ↓ B = (A + B)'", a => a.t === 'nor' && not(mk('or', a.xs))),
    regla("Definición de implicación: A → B = A' + B", a => a.t === 'imp' && mk('or', [neg(a.xs[0]), a.xs[1]])),
  ];
  const MORGAN = [
    regla("De Morgan: (A + B)' = A'·B'", a => a.t === 'not' && a.a.t === 'or' && mk('and', a.a.xs.map(not)), bajar),
    regla("De Morgan: (A·B)' = A' + B'", a => a.t === 'not' && a.a.t === 'and' && mk('or', a.a.xs.map(not)), bajar),
  ];
  const INVOL = [
    regla("Involución: (A')' = A", a => a.t === 'not' && a.a.t === 'not' && a.a.a),
    regla("Complemento de constantes: 0' = 1, 1' = 0", a => a.t === 'not' && a.a.t === 'const' && K(1 - a.a.v)),
  ];
  const conConst = (t, v) => a => a.t === t && a.xs.some(x => x.t === 'const' && x.v === v);
  const complemento = t => a => {
    if (a.t !== t) return;
    for (const x of a.xs) { const y = a.xs.find(q => key(q) === nk(x)); if (y) return mk(t, [...sin(a.xs, x, y), K(t === 'or' ? 1 : 0)]); }
  };
  const idem = t => a => {
    if (a.t !== t) return;
    const v = new Set(), r = a.xs.filter(x => !v.has(key(x)) && v.add(key(x)));
    if (r.length < a.xs.length) return mk(t, r);
  };
  const absorcion = t => a => {
    if (a.t !== t) return;
    const ks = a.xs.map(x => partes(x, otro(t)).map(key));
    const r = a.xs.filter((x, i) => !ks.some((k, j) => j !== i && k.length < ks[i].length && k.every(q => ks[i].includes(q))));
    if (r.length < a.xs.length) return mk(t, r);
  };
  /* A + A'B = A + B, también con factor común: RA + RA'S = RA + RS (y sus duales) */
  const absGen = t => a => {
    if (a.t !== t) return;
    const u = otro(t);
    for (const x of a.xs) for (const y of a.xs) {
      if (x === y) continue;
      const px = partes(x, u), py = partes(y, u);
      if (px.length >= py.length) continue;
      for (const p of px) {
        const c = py.find(q => key(q) === nk(p)); if (!c) continue;
        const ky = py.map(key);
        if (px.every(q => q === p || ky.includes(key(q)))) return mk(t, a.xs.map(z => z === y ? arma(u, sin(py, c)) : z));
      }
    }
  };
  /* RA + RA' = R(A + A')   y dual   (R+A)(R+A') = R + A·A' */
  const adyacentes = t => a => {
    if (a.t !== t) return;
    const u = otro(t), usado = new Set(), out = [];
    a.xs.forEach((x, i) => {
      if (usado.has(i)) return;
      const px = partes(x, u);
      for (let j = i + 1; j < a.xs.length && px.length > 1; j++) {
        if (usado.has(j)) continue;
        const py = partes(a.xs[j], u); if (py.length !== px.length) continue;
        const p = px.find(q => py.some(z => key(z) === nk(q))); if (!p) continue;
        const c = py.find(z => key(z) === nk(p)), kr = sin(py, c).map(key);
        if (sin(px, p).every(q => kr.includes(key(q)))) { usado.add(j); usado.add(i); out.push(mk(u, [...sin(px, p), mk(t, [p, c])])); return; }
      }
      out.push(x);
    });
    if (usado.size) return mk(t, out);
  };
  const consenso = a => {
    if (a.t !== 'or') return;
    const ps = a.xs.map(x => partes(x, 'and'));
    for (let k = 0; k < ps.length; k++) for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      if (i === k || j === k) continue;
      const op = ps[i].filter(p => ps[j].some(q => key(q) === nk(p)));
      if (op.length !== 1) continue;
      const req = [...ps[i].filter(p => p !== op[0]), ...ps[j].filter(q => key(q) !== nk(op[0]))].map(key), kt = ps[k].map(key);
      if (req.every(q => kt.includes(q))) return mk('or', sin(a.xs, a.xs[k]));
    }
  };
  /* (R + A)(R + B) = R + AB */
  const segundaDist = a => {
    if (a.t !== 'and') return;
    const s = a.xs.filter(x => x.t === 'or');
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const kj = s[j].xs.map(key), com = s[i].xs.filter(x => kj.includes(key(x)));
      if (!com.length) continue;
      const kc = com.map(key), r = l => arma('or', l.xs.filter(x => !kc.includes(key(x))));
      return mk('and', [...sin(a.xs, s[i], s[j]), mk('or', [...com, mk('and', [r(s[i]), r(s[j])])])]);
    }
  };
  const distribuir = a => {
    if (a.t !== 'and') return;
    const s = a.xs.filter(x => x.t === 'or');
    if (!s.length) return;
    if (s.length > 1) return mk('and', [...sin(a.xs, s[0], s[1]), mk('or', s[0].xs.flatMap(x => s[1].xs.map(y => mk('and', [x, y]))))]);
    const r = sin(a.xs, s[0]);
    return mk('or', s[0].xs.map(x => mk('and', [...r, x])));
  };
  const quita = (t, v) => a => conConst(t, v)(a) && arma(t, a.xs.filter(x => !(x.t === 'const' && x.v === v)));
  const LEYES = [
    ...INVOL,
    regla('Identidad: A·1 = A', quita('and', 1)),
    regla('Identidad: A + 0 = A', quita('or', 0)),
    regla('Dominación: A·0 = 0', a => conConst('and', 0)(a) && K(0)),
    regla('Dominación: A + 1 = 1', a => conConst('or', 1)(a) && K(1)),
    regla("Complemento: A·A' = 0", complemento('and')),
    regla("Complemento: A + A' = 1", complemento('or')),
    regla('Idempotencia: A·A = A', idem('and')),
    regla('Idempotencia: A + A = A', idem('or')),
    regla('Absorción: A + AB = A', absorcion('or')),
    regla('Absorción: A(A + B) = A', absorcion('and')),
    ...DEF, ...MORGAN,
    regla("Absorción generalizada: A + A'B = A + B", absGen('or')),
    regla("Absorción generalizada: A(A' + B) = AB", absGen('and')),
    regla('Distributiva: AB + AC = A(B + C)', adyacentes('or')),
    regla('Distributiva: (A + B)(A + C) = A + BC', adyacentes('and')),
    regla("Consenso: XY + X'Z + YZ = XY + X'Z", consenso),
    regla('Distributiva: (A + B)(A + C) = A + BC', segundaDist),
    regla('Distributiva: A(B + C) = AB + AC', distribuir),
  ];

  /* Aplica la primera ley que cambie algo, una por línea, hasta que ninguna aplique. */
  function reducir(ast, leyes, max = 90) {
    const lineas = [];
    for (let i = 0; i < max; i++) {
      let hubo = false;
      for (const r of leyes) {
        const y = r.modo(ast, a => r.f(a) || undefined);
        if (str(y) !== str(ast)) {
          ast = y; hubo = true;
          lineas.push({ e: str(y), ley: r.ley, ast: y });
          break;
        }
      }
      if (!hubo) return { ast, lineas, completo: true };
      if (str(ast).length > 600) return { ast, lineas, completo: false };
    }
    return { ast, lineas, completo: false };
  }

  const numLits = a => a.t === 'var' ? 1 : a.t === 'const' ? 0 : a.a ? numLits(a.a) : a.xs.reduce((s, x) => s + numLits(x), 0);

  /* Camino canónico: de los minitérminos a la mínima, como el ejemplo de la función mayoría visto en clase. */
  function canonico(on, vars) {
    const n = vars.length, sel = M.mejor(n, on), L = [];
    if (!on.length) return [{ e: '0', ley: 'Sin minitérminos: la función es siempre 0' }];
    L.push({ e: on.map(i => OC.bool.minitermino(i, vars)).join(' + '), ley: 'Suma de minitérminos' });
    if (sel.every(c => !c.mask)) return L;
    const rep = on.filter(m => sel.filter(c => c.celdas.includes(m)).length > 1);
    if (sel.length > 1) L.push({
      e: sel.map(c => c.celdas.length > 1 ? `(${c.celdas.map(i => OC.bool.minitermino(i, vars)).join(' + ')})` : OC.bool.minitermino(c.val, vars)).join(' + '),
      ley: rep.length ? `Idempotencia: X + X = X (se repite ${rep.map(i => 'm' + OC.num.sub(i)).join(', ')})` : 'Conmutativa y asociativa'
    });
    const fac = (c, f) => {
      const ls = M.lits(c, vars).join(''), k = vars.filter((_, i) => c.mask & (1 << (n - 1 - i)));
      return k.length ? ls + f(k, ls) : ls;
    };
    L.push({ e: sel.map(c => fac(c, k => k.map(v => `(${v}' + ${v})`).join(''))).join(' + '), ley: 'Distributiva: factor común' });
    L.push({ e: sel.map(c => fac(c, (k, ls) => ls ? '·1' : '1')).join(' + '), ley: "Complemento: A + A' = 1" });
    const fin = M.sop(sel, vars);
    if (L[L.length - 1].e !== fin) L.push({ e: fin, ley: 'Identidad: A·1 = A' });
    return L;
  }

  /* Saca factor común si así quedan menos literales. Devuelve {ast, e, lits} o null. */
  function factorizar(cubos, vars) {
    const T = cubos.map(c => M.lits(c, vars)), tot = T.flat().length;
    const sub = (t, d) => d.every(x => t.includes(x));
    const menos = (t, d) => t.filter(x => !d.includes(x));
    const cociente = d => T.filter(t => sub(t, d)).map(t => menos(t, d));
    const id = t => [...t].sort().join(' ');
    let mejor = null;
    T.forEach((t, i) => T.forEach((u, j) => {
      if (j <= i) return;
      const d = t.filter(x => u.includes(x)); if (!d.length) return;
      const k = cociente(d);
      if (k.some(x => !x.length)) return;
      let q = cociente(k[0]);
      k.forEach(x => { const c = cociente(x).map(id); q = q.filter(y => c.includes(id(y))); });
      q = q.filter(x => x.length); if (!q.length) return;
      const prod = new Set(q.flatMap(x => k.map(y => id([...x, ...y])))), r = T.filter(x => !prod.has(id(x)));
      const L = q.flat().length + k.flat().length + r.flat().length;
      if (L < tot && (!mejor || L < mejor.L)) mejor = { L, q, k, r };
    }));
    if (!mejor) return null;
    const ord = t => vars.flatMap(v => t.filter(x => x === v || x === v + "'")).map(M.lit);
    const sm = l => mk('or', l.map(t => mk('and', ord(t))));
    const ast = arma('or', [mk('and', [sm(mejor.q), sm(mejor.k)]), ...mejor.r.map(t => mk('and', ord(t)))]);
    return { ast, e: str(ast), lits: mejor.L };
  }

  function simplificar(ast, vars) {
    const on = unos(ast, vars), n = vars.length, sel = M.mejor(n, on);
    let { ast: fin, lineas, completo } = reducir(ast, LEYES);
    const ter = fin.t === 'or' ? fin.xs.length : 1;
    if (!completo || ter > Math.max(1, sel.length) || numLits(fin) > M.literales(sel, n)) {
      if (!completo) lineas = [];
      const c = canonico(on, vars);
      c[0].ley = "Expandir cada término: X = X(Y + Y') hasta tener minitérminos";
      lineas.push(...c);
    }
    return { lineas, minima: lineas.length ? lineas[lineas.length - 1].e : str(ast), factorizada: factorizar(sel, vars), sel, on };
  }
  return { simplificar, reducir, canonico, factorizar, numLits, key, DEF, MORGAN, INVOL };
})();
