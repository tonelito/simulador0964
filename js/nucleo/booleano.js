/* Expresiones booleanas: texto -> árbol (AST), evaluación e impresión.
   Nodos: {t:'var',n} {t:'const',v} {t:'not',a} y {t:'and'|'or'|'xor'|'xnor'|'nand'|'nor'|'imp', xs:[…]} */
OC.bool = (function () {
  const error = OC.num.error;
  const V = n => ({ t: 'var', n }), K = v => ({ t: 'const', v });
  const not = a => ({ t: 'not', a });
  /* mk: arma un and/or aplanando los anidados del mismo tipo (ley asociativa) */
  function mk(t, xs) {
    if (t === 'and' || t === 'or') xs = xs.flatMap(x => x.t === t ? x.xs : [x]);
    return xs.length === 1 ? xs[0] : { t, xs };
  }
  const neg = a => a.t === 'not' ? a.a : a.t === 'const' ? K(1 - a.v) : not(a);

  const OPS = { '+': 'or', '|': 'or', '∨': 'or', '·': 'and', '*': 'and', '.': 'and', '&': 'and', '∧': 'and', '•': 'and', '⊕': 'xor', '^': 'xor', '⊙': 'xnor', '↑': 'nand', '↓': 'nor', '→': 'imp' };
  const PALABRAS = { AND: '·', OR: '+', XOR: '⊕', XNOR: '⊙', NAND: '↑', NOR: '↓', NOT: '!' };

  function leer(texto, campo = 'expr') {
    let s = String(texto ?? '').trim(), orden = null;
    if (!s) error('Escribe una expresión booleana.', campo);
    s = s.replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
    const cab = s.match(/^[A-Za-z]\w*'?\s*(?:\(([A-Za-z0-9,\s]+)\))?\s*=(.+)$/);
    if (cab) { s = cab[2]; if (cab[1] && cab[1].includes(',')) orden = cab[1].split(',').map(x => x.trim()); }
    s = s.replace(/->/g, '→').replace(/\b(XNOR|NAND|XOR|AND|NOR|NOT|OR)\b/g, m => PALABRAS[m])
      .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/[’′`´]/g, "'").replace(/[~¬]/g, '!');
    const tk = [];
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const m = s.slice(i).match(/^[A-Za-z]\d*/);
      if (m) { tk.push({ k: 'var', v: m[0] }); i += m[0].length; continue; }
      if (c === '0' || c === '1') tk.push({ k: 'const', v: +c });
      else if ("()'!".includes(c)) tk.push({ k: c });
      else if (OPS[c]) tk.push({ k: 'op', v: OPS[c], s: c });
      else error(`No reconozco el símbolo «${c}» en la expresión.`, campo);
      i++;
    }
    let p = 0;
    const ver = () => tk[p], esOp = (...l) => tk[p] && tk[p].k === 'op' && l.includes(tk[p].v);
    const nombre = t => t ? `«${t.v !== undefined && t.k !== 'op' ? t.v : t.s || t.k}»` : 'el final';
    function nivel(sig, ops) {
      return function () {
        let xs = [sig()], usado = null;
        while (esOp(...ops) || (ops.includes('and') && ver() && ['var', 'const', '(', '!'].includes(ver().k))) {
          const op = ver().k === 'op' ? tk[p++].v : 'and';
          if (usado && (usado !== op || ['nand', 'nor', 'imp', 'xnor'].includes(op))) {
            if (['nand', 'nor', 'imp'].includes(op) || ['nand', 'nor', 'imp'].includes(usado))
              error(`${(['nand', 'nor', 'imp'].includes(op) ? op : usado).replace('imp', '→').toUpperCase()} no es asociativa: agrega paréntesis para indicar el orden.`, campo);
            xs = [{ t: usado, xs }];
          }
          usado = op;
          xs.push(sig());
        }
        return usado ? mk(usado, xs) : xs[0];
      };
    }
    function atomo() {
      const t = tk[p++];
      let a;
      if (!t) error('La expresión termina y falta un operando.', campo);
      if (t.k === 'var') a = V(t.v);
      else if (t.k === 'const') a = K(t.v);
      else if (t.k === '!') return not(atomo());
      else if (t.k === '(') {
        if (ver() && ver().k === ')') error('Hay un paréntesis vacío «()».', campo);
        a = raiz();
        if (!ver() || ver().k !== ')') error('Falta cerrar un paréntesis «)».', campo);
        p++;
      } else error(`Falta un operando antes de ${nombre(t)}.`, campo);
      while (ver() && ver().k === "'") { p++; a = not(a); }
      return a;
    }
    const raiz = nivel(nivel(nivel(nivel(atomo, ['and', 'nand']), ['xor', 'xnor']), ['or', 'nor']), ['imp']);
    const ast = raiz();
    if (p < tk.length) error(ver().k === ')' ? 'Sobra un paréntesis «)».' : `No entiendo ${nombre(ver())} en esa posición.`, campo);
    let vars = variables(ast);
    if (orden) {
      const falta = vars.find(v => !orden.includes(v));
      if (falta) error(`La variable ${falta} no está en la lista F(${orden.join(', ')}).`, campo);
      if (new Set(orden).size < orden.length) error('Hay variables repetidas en la lista de F.', campo);
      vars = orden;
    }
    if (!vars.length) error('La expresión no tiene variables.', campo);
    if (vars.length > 6) error(`Hay ${vars.length} variables; el máximo es 6.`, campo);
    return { ast, vars };
  }

  function variables(a) {
    const s = new Set();
    (function r(x) { x.t === 'var' ? s.add(x.n) : x.a ? r(x.a) : x.xs && x.xs.forEach(r); })(a);
    return [...s].sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
  }
  function evaluar(a, env) {
    switch (a.t) {
      case 'var': return env[a.n];
      case 'const': return a.v;
      case 'not': return 1 - evaluar(a.a, env);
    }
    const v = a.xs.map(x => evaluar(x, env)), y = v.every(Boolean), o = v.some(Boolean), x = v.reduce((s, q) => s ^ q, 0);
    return { and: +y, or: +o, xor: x, xnor: 1 - x, nand: +!y, nor: +!o, imp: +(!v[0] || !!v[1]) }[a.t];
  }
  const env = (i, vars) => Object.fromEntries(vars.map((v, k) => [v, (i >> (vars.length - 1 - k)) & 1]));
  const unos = (a, vars) => [...Array(1 << vars.length).keys()].filter(i => evaluar(a, env(i, vars)));

  const PREC = { imp: 0, or: 1, nor: 1, xor: 2, xnor: 2, and: 3, nand: 3, not: 5, var: 5, const: 5 };
  const SIM = { or: ' + ', xor: ' ⊕ ', xnor: ' ⊙ ', nand: ' ↑ ', nor: ' ↓ ', imp: ' → ' };
  function str(a) {
    if (a.t === 'var') return a.n;
    if (a.t === 'const') return String(a.v);
    if (a.t === 'not') return (['var', 'const'].includes(a.a.t) ? str(a.a) : `(${str(a.a)})`) + "'";
    const pz = a.xs.map(x => {
      const par = x.t === a.t ? !['and', 'or'].includes(a.t) : PREC[x.t] <= PREC[a.t] || (a.t === 'xor' && x.t === 'and' && false);
      return par ? `(${str(x)})` : str(x);
    });
    if (a.t === 'and') return pz.reduce((s, q) => s + (/^\d/.test(q) || /(^|·)\d$/.test(s) ? '·' : '') + q);
    return pz.join(SIM[a.t]);
  }
  /* nombre de la función: F, salvo que F ya sea una variable */
  const fn = vars => ['F', 'G', 'H', 'Y'].find(f => !vars.includes(f)) || 'Fn';
  const ind = i => OC.num.sub(i);
  const minitermino = (i, vars, sep = '') => vars.map((v, k) => v + ((i >> (vars.length - 1 - k)) & 1 ? '' : "'")).join(sep);
  const maxitermino = (i, vars) => vars.map((v, k) => v + ((i >> (vars.length - 1 - k)) & 1 ? "'" : '')).join(' + ');
  const sigma = l => l.length ? `Σm(${l.join(', ')})` : '0 (sin minitérminos)';
  const pi = l => l.length ? `ΠM(${l.join(', ')})` : '1 (sin maxitérminos)';
  const resto = (l, n) => [...Array(1 << n).keys()].filter(i => !l.includes(i));

  /* Lee "Σm(…) + d(…)", "ΠM(…)", una lista de números o una expresión. */
  function leerFuncion(texto, vars, dcTexto, campo, campoDc) {
    let s = String(texto ?? '').replace(/(\d)\s+(?=\d)/g, '$1,').replace(/\s/g, '');
    if (!s) error('Escribe los minitérminos o una expresión.', campo);
    const cab = s.match(/^[A-Za-z]\w*'?(?:\(([A-Za-z0-9,]+)\))?=(.+)$/);
    let cuerpo = s;
    if (cab) { cuerpo = cab[2]; }
    const lista = cuerpo.match(/^(Σm?|∑m?|SUM|m|ΠM?|∏M?|M)?\(?(\d[\d,;]*)\)?(?:[+·*]?d\(([\d,;]*)\))?$/i);
    if (!lista) {
      if (dcTexto && dcTexto.trim()) error('Los don’t care solo se usan con Σm o ΠM, no con una expresión.', campoDc);
      const e = leer(texto, campo), n = e.vars.length, u = unos(e.ast, e.vars);
      return { ...e, n, unos: u, ceros: resto(u, n), dc: [], origen: 'expr' };
    }
    if (cab && cab[1] && cab[1].includes(',')) vars = cab[1].split(',');
    const n = vars.length, max = (1 << n) - 1;
    const nums = (t, c) => {
      const l = (t || '').split(/[,;\s]+/).filter(Boolean).map(x => { if (!/^\d+$/.test(x)) error(`«${x}» no es un índice válido.`, c); return +x; });
      const mal = l.find(x => x > max);
      if (mal !== undefined) error(`El índice ${mal} no existe con ${n} variables: van de 0 a ${max}.`, c);
      return [...new Set(l)].sort((a, b) => a - b);
    };
    const l = nums(lista[2], campo);
    const dc = [...new Set([...nums(lista[3], campo), ...nums((dcTexto || '').replace(/^\s*d\s*\(|\)\s*$/g, ''), campoDc)])].sort((a, b) => a - b);
    const choca = dc.find(x => l.includes(x));
    if (choca !== undefined) error(`El índice ${choca} está en la lista y también como don’t care.`, dcTexto ? campoDc : campo);
    const esPi = /^(Π|∏)|^M$/.test(lista[1] || '');
    const otros = resto([...l, ...dc], n);
    return { vars, n, unos: esPi ? otros : l, ceros: esPi ? l : otros, dc, origen: esPi ? 'pi' : 'sigma' };
  }
  return { V, K, not, neg, mk, leer, variables, evaluar, env, unos, str, fn, ind, minitermino, maxitermino, sigma, pi, resto, leerFuncion };
})();
