/* Piezas comunes de los bloques MSI (temas 6 y 7) y mapas K compactos que también usan los temas 9 y 10. */
OC.msi = (function () {
  const N = OC.num, B = OC.bool, M = OC.min;
  const nm = v => String(v).replace('-', '−'), sg = v => (v < 0 ? '−' : '+') + Math.abs(v);

  /* Lee un registro de n bits. Si escribes exactamente n bits se toma como patrón; si no, como decimal. */
  function registro(texto, n, campo, conSigno) {
    const t = String(texto ?? '').replace(/[\s_₂()]/g, '').replace('−', '-').replace(/^\+/, '');
    if (!t) N.error('Escribe un valor.', campo);
    if (new RegExp(`^[01]{${n}}$`).test(t)) return t;
    const min = conSigno ? -(2 ** (n - 1)) : 0, max = conSigno ? 2 ** (n - 1) - 1 : 2 ** n - 1;
    if (!/^-?\d{1,12}$/.test(t)) N.error(`Escribe ${n} bits o un decimal de ${nm(min)} a ${max}.`, campo);
    if (+t < min || +t > max) N.error(/^[01]+$/.test(t) && t.length > 2 ? `Escribe exactamente ${n} bits (pusiste ${t.length}) o un decimal de ${nm(min)} a ${max}.` : `${nm(+t)} no cabe: con ${n} bits el rango es ${nm(min)} a ${max}.`, campo);
    return N.bin(+t, n);
  }
  const conSigno = s => s[0] === '1' ? parseInt(s, 2) - 2 ** s.length : parseInt(s, 2);

  /* Suma en cascada. c[i] es el acarreo que ENTRA a la etapa i; c[n] es el acarreo final. */
  function sumar(a, b, c0) {
    const n = a.length, c = [c0]; let s = '';
    for (let i = 0; i < n; i++) { const t = +a[n - 1 - i] + +b[n - 1 - i] + c[i]; s = (t & 1) + s; c.push(t >> 1); }
    return { s, c };
  }
  const acarreos = r => [...r.c].reverse().join('');
  const xorM = (b, m) => m ? N.invertir(b) : b;

  /* 74LS85 en cascada: del nibble bajo al alto */
  function comparar(a, b) {
    const et = []; let sal = '=';
    for (let i = a.length; i > 0; i -= 4) {
      const x = a.slice(i - 4, i), y = b.slice(i - 4, i), ent = sal;
      sal = x > y ? '>' : x < y ? '<' : ent;
      et.push({ a: x, b: y, ent, sal, alto: a.length - i + 3, bajo: a.length - i });
    }
    return { sal, etapas: et };
  }

  /* Mapa K compacto: dibuja solo los grupos elegidos y devuelve la expresión mínima. */
  function mapa(nombre, vars, unos, dc = []) {
    const n = vars.length, r = M.minimizar(n, unos, dc), cubos = r.soluciones[0].map(i => r.primos[i]), expr = M.sop(cubos, vars);
    const valores = [...Array(1 << n).keys()].map(i => dc.includes(i) ? 'X' : unos.includes(i) ? '1' : '0');
    const xor = n === 2 && !dc.length && unos.join() === '1,2' ? `${vars[0]} ⊕ ${vars[1]}` : n === 2 && !dc.length && unos.join() === '0,3' ? `${vars[0]} ⊙ ${vars[1]}` : '';
    const b = OC.b;
    return {
      nombre, expr, xor, cubos, ast: M.astSop(cubos, vars), sols: r.soluciones.map(s => M.sop(s.map(i => r.primos[i]), vars)),
      bloques: [
        b.nota(`${nombre} = Σm(${unos.join(', ') || 'ninguno'})${dc.length ? ` + d(${dc.join(', ')})` : ''}`),
        n > 1 && unos.length > 0 && b.mapa({ vars, valores, grupos: cubos.map((c, i) => ({ id: 'G' + (i + 1), celdas: c.celdas, color: i })) }),
        unos.length > 0 && b.grupos(cubos.map((c, i) => ({ t: `G${i + 1} · ${c.celdas.length} ${c.celdas.length > 1 ? 'celdas' : 'celda'}`, v: M.termino(c, vars), sub: `{${c.celdas.map(x => 'm' + x).join(', ')}}`, color: i }))),
        b.destacado(`${nombre} = ${expr}${xor ? ` = ${xor}` : ''}`)].filter(Boolean),
    };
  }
  /* Evalúa una suma de productos escrita como texto, sin límite de variables */
  const evalSop = (t, e) => +t.split(' + ').some(p => p === '1' || (p !== '0' && [...p.matchAll(/([A-Z]\d*)('?)/g)].every(m => (e[m[1]] ? 1 : 0) === (m[2] ? 0 : 1))));
  return { registro, conSigno, sumar, acarreos, xorM, comparar, mapa, evalSop, nm, sg };
})();
