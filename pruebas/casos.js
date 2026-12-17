/* Pruebas de todos los solvers con los ejercicios de las tareas.
   Abre pruebas.html con doble clic: verde = pasa, rojo = falla. */
(function () {
  const R = [], S = OC.solvers;
  const orden = s => String(s).split(' + ').sort().join(' + ');              // el orden de los términos no importa
  const fact = s => (String(s).match(/\([^)]*\)|[A-Z]'?/g) || []).map(f => f.replace(/[()]/g, '')).map(orden).sort().join(' · ');
  function es(nombre, f, esperado) {
    let v; try { v = f(); } catch (e) { v = 'ERROR: ' + e.message; }
    const a = JSON.stringify(v), b = JSON.stringify(esperado);
    R.push({ nombre, ok: a === b, d: a === b ? '' : ` → dio ${a}, se esperaba ${b}` });
  }
  function falla(nombre, f, campo) {
    let r = 'no dio error'; try { f(); } catch (e) { r = e instanceof OC.ErrorDeEntrada ? e.campo : 'error interno: ' + e.message; }
    R.push({ nombre: 'Validación · ' + nombre, ok: r === campo, d: r === campo ? '' : ` → ${r}` });
  }
  const sop = (id, d) => orden(S[id](d).valor.sop.expr);

  /* ---------- Tarea 1 ---------- */
  [['1.1', '11010110.101101', 2, '214.703125'], ['1.2', '7354.264', 8, '3820.3515625'], ['1.3', '3FA9.C8E', 16, '16297.78466796875'], ['1.4', '4321.342', 5, '586.776'], ['1.5', 'B7A.96', 12, '1678.7916666666…']]
    .forEach(([e, num, base, r]) => es(`T1 ${e} (1.A)`, () => S['1A']({ num, base }).valor.decimal, r));
  es('T1 1.5 es exactamente 1678 + 19/24', () => { const f = S['1A']({ num: 'B7A.96', base: 12 }).valor.fraccion; return `${f.n}/${f.d}`; }, `${1678 * 24 + 19}/24`);
  [['2.1', '683.8125', 2, 6, '1010101011.1101'], ['2.2', '1947.43', 8, 6, '3633.334121'], ['2.3', '45821.65625', 16, 6, 'B2FD.A8'], ['2.4', '927.38', 5, 5, '12202.14222'], ['2.5', '2026.75', 12, 6, '120A.9'], ['clase', '45', 2, 6, '101101']]
    .forEach(([e, num, base, prec, r]) => es(`T1 ${e} (1.B)`, () => S['1B']({ num, base, prec }).valor, r));
  es('0 y 0.5 en base 2', () => [S['1B']({ num: '0', base: 2, prec: 6 }).valor, S['1B']({ num: '.5', base: 2, prec: 6 }).valor], ['0', '0.1']);
  es('0.1 en base 2 con 12 dígitos', () => S['1B']({ num: '0.1', base: 2, prec: 12 }).valor, '0.000110011001');
  [['3.1', '1011101011101.10111', 2, 16, '175D.B8'], ['3.2', '11010111001.0110111', 2, 8, '3271.334'], ['3.3', '7E9D.4B8', 16, 8, '77235.227'], ['3.4', '6543.725', 8, 16, 'D63.EA8'], ['3.5', 'CAFE.9A', 16, 8, '145376.464'], ['hex→bin', '2D', 16, 2, '101101']]
    .forEach(([e, num, de, a, r]) => es(`T1 ${e} (1.C)`, () => S['1C']({ num, de, a }).valor, r));
  es('1.D 586.776 vía base 5 → 12', () => S['1D']({ num: '4321.342', de: 5, a: 12, prec: 6 }).valor, S['1B']({ num: '586.776', base: 12, prec: 6 }).valor);
  es('1.D B7A.96₁₂ → 8', () => S['1D']({ num: 'B7A.96', de: 12, a: 8, prec: 6 }).valor, '3216.625252');

  /* ---------- Tarea 2 ---------- */
  [['1.1', '00489.070', 10, '99510.929', '99510.930'], ['1.2', '00101100.010100', 2, '11010011.101011', '11010011.101100'], ['1.3', '7045.320', 8, '0732.457', '0732.460'], ['1.4', '0F9A.C0', 16, 'F065.3F', 'F065.40'], ['1.5', '4032.14', 5, '0412.30', '0412.31'],
    ['lámina 4a', '012398', 10, '987601', '987602'], ['lámina 4b', '54.670', 10, '45.329', '45.330'], ['lámina 4c', '1011000', 2, '0100111', '0101000'], ['lámina 4d', '0.0110', 2, '0.1001', '0.1010'], ['lámina 4e', '3450', 8, '4327', '4330'], ['lámina 4f', '2A0F', 16, 'D5F0', 'D5F1'], ['cero', '000', 10, '999', '000']]
    .forEach(([e, num, base, c1, c2]) => es(`T2 ${e} (2.A)`, () => S['2A']({ num, base }).valor, { c1, c2 }));
  const sg = (m, op, n, bits, rep) => { const v = S['2B']({ m, op, n, bits, rep }).valor; return [v.R, v.v, v.overflow, v.cout]; };
  es('T2 2.1 (2.B)', () => sg('+47', '-', '+98', 8, 'C2'), ['11001101', -51, false, 0]);
  es('T2 2.2 overflow', () => { const v = S['2B']({ m: '-76', op: '+', n: '−65', bits: 8, rep: 'C2' }).valor; return [v.R, v.v, v.overflow, v.cin, v.cout, v.real]; }, ['01110011', 115, true, 0, 1, -141]);
  es('T2 2.3 en C1', () => sg('93', '-', '41', 8, 'C1'), ['00110100', 52, false, 1]);
  es('Clase 84 − 52', () => sg('84', '-', '52', 8, 'C2'), ['00100000', 32, false, 1]);
  es('Clase 52 − 84', () => sg('52', '-', '84', 8, 'C2'), ['11100000', -32, false, 0]);
  es('T2 4.5 −120 − 15', () => sg('-120', '+', '-15', 8, 'C2'), ['01111001', 121, true, 1]);
  es('2.B exhaustivo en 4 bits, C2 y C1', () => {
    for (const rep of ['C2', 'C1']) for (let m = rep === 'C2' ? -8 : -7; m < 8; m++) for (let n = rep === 'C2' ? -8 : -7; n < 8; n++) for (const op of ['+', '-']) {
      if (rep === 'C2' && op === '-' && n === -8) continue;
      const v = S['2B']({ m: String(m), op, n: String(n), bits: 4, rep }).valor, real = op === '+' ? m + n : m - n, ov = real > 7 || real < (rep === 'C2' ? -8 : -7);
      if (v.overflow !== ov || (!ov && v.v !== real) || (rep === 'C2' && (v.cin !== v.cout) !== ov)) return `falla ${m} ${op} ${n} ${rep}`;
    } return 'ok';
  }, 'ok');
  es('T2 2.4 (2.C)', () => S['2C']({ modo: 'patron', pat: '1001 1011' }).valor, { u: 155, sm: -27, c1: -100, c2: -101 });
  es('T2 2.5 (2.C)', () => S['2C']({ modo: 'numero', num: '−2048', bits: 12 }).valor, { c2: '100000000000', min: -2048, max: 2047 });
  es('T1 4.5 patrón de 16 bits', () => S['2C']({ modo: 'patron', pat: '1011010111001010' }).valor.u, 46538);
  es('2.C patrón 1000', () => S['2C']({ modo: 'patron', pat: '1000' }).valor, { u: 8, sm: 0, c1: -7, c2: -8 });
  es('T2 3.1 (3.A)', () => S['3A']({ modo: 'cod', num: '947.58' }).valor, { bcd: '1001 0100 0111 . 0101 1000', xs3: '1100 0111 1010 . 1000 1011', aiken: '1111 0100 1101 . 1011 1110' });
  es('T2 3.4 trama ilegal', () => S['3A']({ modo: 'val', trama: '1001 1010 0101 1100' }).valor, ['1010', '1100']);
  es('T2 3.2 (3.B)', () => S['3B']({ a: '786', b: '459', op: 'bcd' }).valor, { codigo: '0001 0010 0100 0101', valor: 1245 });
  es('T2 3.5 (3.B)', () => S['3B']({ a: '999', b: '001', op: 'bcd' }).valor.codigo, '0001 0000 0000 0000');
  es('Clase 8 + 5', () => S['3B']({ a: '8', b: '5', op: 'bcd' }).valor.codigo, '0001 0011');
  es('T2 3.3 resta XS-3', () => S['3B']({ a: '634', b: '287', op: 'xs3r' }).valor, { codigo: '0110 0111 1010', valor: 347 });
  es('3.B exhaustivo 0–99', () => { for (let a = 0; a < 100; a += 3) for (let b = 0; b < 100; b++) for (const op of ['bcd', 'xs3', 'xs3r']) if (S['3B']({ a: String(a), b: String(b), op }).valor.valor !== (op === 'xs3r' ? a - b : a + b)) return `${a},${b},${op}`; return 'ok'; }, 'ok');
  es('T2 4.1 (3.C)', () => S['3C']({ bits: '10110110', dir: 'bg' }).valor, '11101101');
  es('T2 4.2 (3.C)', () => S['3C']({ bits: '11010011', dir: 'gb' }).valor, '10011101');
  es('T2 4.3 (3.D)', () => S['3D']({ txt: 'IA26', par: 'par' }).valor, 'C9 41 B2 36');
  es('Clase A impar', () => S['3D']({ txt: 'A', par: 'impar' }).valor, 'C1');
  es('T2 4.4 (3.E)', () => S['3E']({ a: '10110100', b: '11100111' }).valor, 4);

  /* ---------- Tarea 3 ---------- */
  const on = expr => S['4A']({ expr }).valor.on;
  es('T3 1.1 (la clave dice 9; son 7)', () => on("(A ⊕ B)·(C + D') + A'·C·D"), [3, 4, 6, 7, 8, 10, 11]);
  es('T3 1.2 (la clave dice 8; son 6)', () => on('Z(S3,S2,S1,S0) = S3S0 + S2S1S0 + S3S2S1 + S3S2S0 + S3S1S0'), [7, 9, 11, 13, 14, 15]);
  es('T3 1.3 difieren en 010 y 101', () => { const p = on('(A → B)(B → C)'); return OC.bool.unos(OC.bool.leer('A → C').ast, ['A', 'B', 'C']).filter(i => !p.includes(i)); }, [2, 5]);
  es('T3 1.5 (clave corregida)', () => [on("((X'+Y) ⊕ (YZ'))'"), orden(S['4A']({ expr: "((X'+Y) ⊕ (YZ'))'" }).valor.min)], [[2, 4, 5, 6], "XY' + YZ'"]);
  const nd = (expr, U, ent) => { const v = S['4D']({ expr, U, ent }).valor; return [v.total, v.ok]; };
  es('T3 2.1 XOR con 4 NAND', () => nd('A ⊕ B', 'NAND', '2'), [4, true]);
  es("XOR escrita como A'B + AB' también da 4 NAND", () => nd("A'B + AB'", 'NAND', '2'), [4, true]);
  es('T3 2.2 XNOR con 4 NOR (clave dudosa)', () => nd("(A ⊕ B)'", 'NOR', '2'), [4, true]);
  es('T3 2.3 con NAND de 2', () => nd("(A + B)(C' + D) + A'B'", 'NAND', '2'), [7, true]);
  es('T3 2.5 paridad par, 9 NAND', () => nd("(A ⊕ B ⊕ C)'", 'NAND', '2'), [9, true]);
  es('T3 2.4 NOR en cascada ≠ NOR de 3', () => { const a = OC.bool.leer("((A + B)' + C)'"), b = OC.bool.leer("(A + B + C)'"); return [OC.bool.unos(a.ast, a.vars), OC.bool.unos(b.ast, b.vars)]; }, [[2, 4, 6], [0]]);
  es('Mayoría NAND-NAND', () => nd('AB + BC + AC', 'NAND', 'n'), [4, true]);
  es('T4 2.3 NOR-NOR', () => nd("(A+B)(C+D)(A'+B'+C')", 'NOR', 'n')[1], true);
  const sm = expr => orden(S['4B']({ expr }).valor.min);
  [['3.1', "A + A'B", 'A + B'], ['3.1 dual', "A(A' + B)", 'AB'], ['3.2 consenso', "XY + X'Z + YZ", "X'Z + XY"], ['3.4', "(W + X)(W + X')(W' + Y + Z)(W' + Y + Z')", 'WY'], ['3.5', '(A + B)(B + C)(C + A)', 'AB + AC + BC'],
    ['4.1', "A'B'C'D' + A'B'C'D + A'BC'D + A'BCD + AB'C'D' + AB'C'D + ABC'D + ABCD", "B'C' + BD"], ['clase mayoría', "A'BC + AB'C + ABC' + ABC", 'AB + AC + BC'], ['constante 1', "A + A'", '1'], ['constante 0', "AA'B", '0']]
    .forEach(([e, x, r]) => es(`T3 ${e} (4.B)`, () => orden(sm(x).split(' + ').map(t => (t.match(/[A-Z01]'?/g) || []).sort().join('')).join(' + ')), orden(r)));
  es('T3 4.3 factorizada', () => S['4B']({ expr: "[(AB' + A'B)'(C + D')] + ABC + A'B'C" }).valor.fac.split(')(').map(x => orden(x.replace(/[()]/g, ''))), [orden("A'B' + AB"), orden("C + D'")]);
  es('T3 3.3 De Morgan', () => orden(S['4C']({ expr: "[(A' + B·C)'·(D + E'·F)' + (A·D')']'", que: 'negaciones' }).valor.sop.split(' + ').map(t => t.match(/[A-Z]'?/g).sort().join('')).join(' + ')), orden("ABCD' + AD'E'F"));
  es("T3 4.2 dual y F'", () => { const v = S['4C']({ expr: "X(Y' + Z) + X'YZ'", que: 'todo' }).valor; return [v.dual, v.comp]; }, ["(X + Y'Z)(X' + Y + Z')", "(X' + YZ')(X + Y' + Z)"]);

  /* ---------- Tarea 4 ---------- */
  es('T4 1.1 (clave corregida)', () => S['5A']({ fun: "A'B + BC' + AC", vars: 'A,B,C' }).valor, { on: [2, 3, 5, 6, 7], off: [0, 1, 4] });
  es('T4 1.2', () => [S['5A']({ fun: 'ΠM(0,2,4,6,7)', vars: 'X,Y,Z' }).valor.on, sop('5B', { mins: 'G(X,Y,Z) = ΠM(0,2,4,6,7)' })], [[1, 3, 5], "X'Z + Y'Z"]);
  es('T4 1.3', () => sop('5B', { mins: 'H(X,Y,Z) = Σm(1,3,4,6)' }), orden("X'Z + XZ'"));
  es('T4 1.4', () => { const v = S['5B']({ mins: '2,3,5,7', n: 3 }).valor; return [orden(v.sop.expr), fact(v.pos.expr)]; }, [orden("A'B + AC"), fact("(A + B)(A' + C)")]);
  es('T4 1.5', () => sop('5B', { mins: '0 2 5 7', n: 3 }), orden("A'C' + AC"));
  es('Clase SOP y POS', () => { const v = S['5B']({ mins: '0,1,2,5,8,9,10' }).valor; return [v.sop.expr, fact(v.pos.expr), v.sop.epi.length]; }, ["B'C' + B'D' + A'C'D", fact("(A' + B')(C' + D')(B' + D)"), 3]);
  es('T4 2.1 (A\'B no es esencial)', () => { const v = S['5B']({ mins: '0,2,4,5,6,7,8,10,13,15' }).valor.sop; return [[...v.epi].sort(), v.sols.map(orden).sort()]; }, [["B'D'", 'BD'], [orden("B'D' + BD + A'B"), orden("B'D' + BD + A'D'")].sort()]);
  es('T4 2.2', () => sop('5B', { mins: '1,3,4,5,6,7,9,11,13,15', juego: 'W' }), orden("Z + W'X"));
  es('T4 2.3 POS', () => fact(S['5B']({ mins: 'ΠM(0,1,2,3,4,8,12,14,15)', forma: 'POS' }).valor.pos.expr), fact("(A + B)(C + D)(A' + B' + C')"));
  es('T4 2.4 cíclica (clave corregida)', () => { const v = S['5B']({ mins: '0,1,3,7,8,12,14,15' }).valor.sop; return [v.epi.length, v.sols.map(orden).sort()]; }, [0, [orden("A'B'C' + A'CD + ABC + AC'D'"), orden("A'B'D + BCD + ABD' + B'C'D'")].sort()]);
  es('T4 2.5 irreducible', () => sop('5B', { mins: '3,6,9,12,15' }).split(' + ').length, 5);
  es('T4 3.1', () => { const v = S['5B']({ mins: '0,2,5,7,8,10,13', dc: '1,6,15' }).valor; return [orden(v.sop.expr), fact(v.pos.expr)]; }, [orden("B'D' + BD"), fact("(B + D')(B' + D)")]);
  es('T4 3.2 Exceso-3 impares', () => sop('5B', { mins: '4,6,8,10,12', dc: '0,1,2,13,14,15' }), "D'");
  es('T4 3.3 BCD → 2421', () => sop('5B', { mins: 'Σm(5,6,7,8,9) + d(10,11,12,13,14,15)' }), orden('A + BD + BC'));
  es('T4 3.4 (5.C)', () => sop('5C', { mins: '0,2,4,6,9,11,13,15,17,21,25,27,29,31' }), orden("BE + A'B'E' + AD'E"));
  es('T4 3.5 (clave corregida)', () => sop('5C', { mins: '1,5,7,13,15,17,21,23,29,31', dc: '0,4,16,20' }), orden("B'D' + CE"));
  es('T4 4.1 (clave corregida)', () => S['5D']({ mins: '0,1,2,5,6,7,8,9,10,14' }).valor.sols.map(orden), [orden("B'C' + CD' + A'BD")]);
  es('T4 4.2 (clave corregida)', () => S['5D']({ mins: '1,3,4,5,9,10,11', dc: '6,8' }).valor.sols.map(orden), [orden("AB' + B'D + A'BC'")]);
  es('T4 4.3 consenso: PIs de A\'B + AC', () => S['5D']({ mins: "A'B + AC" }).valor.pis.sort(), ["A'B", 'AC', 'BC']);
  es('T4 4.5 mayoría', () => sop('5B', { mins: '3,5,6,7', n: 3 }), orden('AB + AC + BC'));

  /* ---------- Propiedades generales ---------- */
  es('Minimizador: todas las funciones de 3 variables son correctas (SOP y POS)', () => {
    const v = ['A', 'B', 'C'];
    for (let f = 0; f < 256; f++) {
      const u = [...Array(8).keys()].filter(i => f >> i & 1), z = OC.bool.resto(u, 3);
      if (OC.bool.unos(OC.min.astSop(OC.min.mejor(3, u), v), v).join() !== u.join() || OC.bool.unos(OC.min.astPos(OC.min.mejor(3, z), v), v).join() !== u.join()) return f;
    } return 'ok';
  }, 'ok');
  /* generador pseudoaleatorio con semilla fija, para que la prueba sea repetible */
  let sem = 964; const az = n => { sem = (sem * 1103515245 + 12345) & 0x7fffffff; return (sem >> 8) % n; };
  const rnd = p => p === 0 || az(5) === 0 ? 'ABCD'[az(4)] + (az(2) ? "'" : '') : `(${rnd(p - 1)} ${['+', '·', '+', '·', '⊕'][az(5)]} ${rnd(p - 1)})${az(3) ? '' : "'"}`;
  es('4.B: 300 expresiones al azar llegan a una SOP mínima y cada línea es equivalente', () => {
    for (let i = 0; i < 300; i++) {
      const e = rnd(3); let s; try { s = S['4B']({ expr: e }); } catch (x) { return e + ' → ' + x.message; }
      const a = OC.bool.leer(e), m = OC.min.mejor(a.vars.length, OC.bool.unos(a.ast, a.vars)), t = s.valor.min;
      if (/^[01]$/.test(t)) { if (m.length && m[0].celdas.length < 1 << a.vars.length) return e + ' → ' + t; continue; }
      if (t.split(' + ').length > m.length || (t.match(/[A-D]/g) || []).length > OC.min.literales(m, a.vars.length)) return e + ' no es mínima: ' + t;
    } return 'ok';
  }, 'ok');
  es('4.C y 4.D: 200 expresiones al azar', () => {
    for (let i = 0; i < 200; i++) {
      const e = rnd(3), c = S['4C']({ expr: e, que: 'todo' });
      if (c.pasos.some(p => p.datos.some(b => b.tipo === 'lineas' && b.items.some(x => x.ok === false)))) return '4C ' + e;
      const a = OC.bool.leer(e), n = OC.bool.unos(a.ast, a.vars).length; if (!n || n === 1 << a.vars.length) continue;
      for (const U of ['NAND', 'NOR']) for (const ent of ['2', 'n']) { const v = S['4D']({ expr: e, U, ent }).valor; if (!v.ok || (ent === '2' && v.red.gs.some(g => g.ent.length > 2))) return `4D ${U} ${ent} ${e}`; }
    } return 'ok';
  }, 'ok');
  es('Parser: imprimir y volver a leer da la misma función', () => { for (let i = 0; i < 300; i++) { const a = OC.bool.leer(rnd(4)), b = OC.bool.leer(OC.bool.str(a.ast)); if (OC.bool.unos(a.ast, a.vars).join() !== OC.bool.unos(b.ast, a.vars).join()) return OC.bool.str(a.ast); } return 'ok'; }, 'ok');

  /* ---------- Tarea 6: MSI aritméticos y MUX ---------- */
  const v = (id, d) => S[id]({ ...OC.iniciales(OC.tipo(id)), ...d }).valor, bin = (x, n) => x.toString(2).padStart(n, '0'), todos = n => [...Array(n).keys()];
  const signo = (x, n) => x >= 2 ** (n - 1) ? x - 2 ** n : x;
  es('T6.1 (6.A)', () => { const r = v('6A', { a: '1010', b: '0101', m: '1' }); return [r.s, r.cout, r.cin, r.V, r.Z]; }, ['0101', 1, 0, 1, 0]);
  es('Clase 5 − 2 (6.A)', () => { const r = v('6A', { a: '5', b: '2', m: '1' }); return [r.s, r.cout, r.cin, r.V, r.Z]; }, ['0011', 1, 1, 0, 0]);
  es('6.A exhaustivo en 4 bits', () => { for (const a of todos(16)) for (const q of todos(16)) for (const m of [0, 1]) { const r = v('6A', { a: bin(a, 4), b: bin(q, 4), m: String(m) }), real = signo(a, 4) + (m ? -1 : 1) * signo(q, 4); if (r.s !== bin(real & 15, 4) || r.V !== +(real > 7 || real < -8) || r.Z !== +((real & 15) === 0)) return `${a} ${m} ${q}`; } return 'ok'; }, 'ok');
  es('6.B exhaustivo', () => { for (const a of todos(16)) for (const q of todos(16)) for (const c of [0, 1]) { const r = v('6B', { a: bin(a, 4), b: bin(q, 4), c0: String(c) }); if (parseInt(r.C[4] + r.s, 2) !== a + q + c) return `${a}+${q}`; } return 'ok'; }, 'ok');
  es('6.B ecuaciones', () => v('6B', {}).ec.slice(0, 3), ['G₀ + P₀C₀', 'G₁ + P₁G₀ + P₁P₀C₀', 'G₂ + P₂G₁ + P₂P₁G₀ + P₂P₁P₀C₀']);
  es('T6.2 (6.C)', () => v('6C', { n: '16', tpd: '2' }), { rip: '66', cla: '16', car: '64' });
  es('T6.3 (6.D)', () => v('6D', { mins: 'ΠM(0,2,5,7,10,12,14)' }).ent, ['D', 'D', "D'", "D'", '1', 'D', 'D', 'D']);
  es('Clase Σm(1,2,6,7) (6.D)', () => v('6D', { mins: 'Σm(1,2,6,7)', n: '3' }).ent, ['C', "C'", '0', '1']);
  es('6.D: las 256 funciones de 3 variables, con las dos residuales', () => { for (let f = 0; f < 256; f++) for (const resi of ['ult', 'prim']) { const m = todos(8).filter(i => f >> i & 1); if (!m.length) continue; if (!v('6D', { mins: m.join(','), n: '3', resi }).ok) return m.join(); } return 'ok'; }, 'ok');
  es('T6.4a (6.E)', () => [v('6E', { N: '16', k: '4' }).total, v('6E', { N: '8', k: '4', idx: '5' }).niv, v('6E', { N: '32', k: '8' }).niv], [5, [[2, 4], [1, 2]], [[4, 8], [1, 4]]]);
  es('Clase ALU (6.F)', () => { const r = v('6F', {}); return [r.suma, r.resta, r.and, r.xor, r.V]; }, ['1001', '0011', '0010', '0101', [1, 0]]);
  es('T6.5 (6.G) al azar', () => { for (let i = 0; i < 200; i++) { const a = i * 37 % 256, q = i * 91 % 256, x = v('6G', { a: bin(a, 8), b: bin(q, 8), m: '1' }), y = v('6G', { a: bin(a, 8), b: bin(q, 8), m: '0' }); if (parseInt(x.c + x.hi + x.lo, 2) !== a + q || parseInt(y.hi, 2) !== ((a >> 4) + (q >> 4)) % 16 || parseInt(y.lo, 2) !== (a + q) % 16) return `${a}+${q}`; } return 'ok'; }, 'ok');

  /* ---------- Tarea 7: decodificadores y comparadores ---------- */
  es('T7.1 (7.A)', () => v('7A', {}), ["NAND(Y₂', Y₅', Y₉', Y₁₄')", "AND(Y₀', Y₁', Y₃', Y₇', Y₁₅')"]);
  es('T6.4b sumador completo (7.A)', () => v('7A', { f1: 'Σm(1,2,4,7)', f2: 'Σm(3,5,6,7)', n: '3', act: 'alto' }), ['OR(Y₁, Y₂, Y₄, Y₇)', 'OR(Y₃, Y₅, Y₆, Y₇)']);
  [['b', "B' + C'D' + CD"], ['e', "B'D' + CD'"], ['g', "A + B'C + BC' + CD'"]].forEach(([s, r]) => es(`T7.2 segmento ${s} (7.B)`, () => v('7B', { seg: s }).sols.map(orden).includes(orden(r)), true));
  es('7.B: los 7 segmentos en cátodo y ánodo', () => [...'abcdefg'].every(s => v('7B', { seg: s }).ok && v('7B', { seg: s, tipo: 'anodo' }).ok), true);
  es('T7.2 ceros (7.C)', () => ['045', '000', '100', '0042'].map(x => v('7C', { num: x }).ve), [' 45', '  0', '100', '  42']);
  es('T7.3 (7.D)', () => { const r = v('7D', {}); return [r.ys, r.ve, r.cod, r.V]; }, [["I3M' + I2", "I3M' + I2'I1"], "I3M' + I2 + I1 + I0", '01', 1]);
  es('7.D exhaustivo, 4 y 8 entradas, con y sin máscara', () => { for (const t of [4, 8]) for (const mask of ['no', '0', '1']) for (const e of todos(1 << t)) { const r = v('7D', { tam: String(t), ent: bin(e, t), mask }), z = mask === '1' ? e & ~(1 << (t - 1)) : e, g = z ? Math.floor(Math.log2(z)) : null; if (r.g !== g || r.V !== +!!z) return `${t} ${mask} ${e}`; const s = S['7D']({ tam: String(t), ent: bin(e, t), mask }); if (s.pasos.some(p => p.datos.some(b => b.tipo === 'lineas' && b.items.some(x => x.ok === false)))) return `ecuación ${t} ${mask} ${e}`; } return 'ok'; }, 'ok');
  es('7.E exhaustivo en 4 bits y muestreo en 8', () => { const c = (a, q) => a > q ? '>' : a < q ? '<' : '='; for (const a of todos(16)) for (const q of todos(16)) if (v('7E', { a: bin(a, 4), b: bin(q, 4), bits: '4' }).sal !== c(a, q)) return `${a},${q}`; for (let i = 0; i < 400; i++) { const a = i * 53 % 256, q = i % 3 ? i * 29 % 256 : a; if (v('7E', { a: bin(a, 8), b: bin(q, 8), bits: '8' }).sal !== c(a, q)) return `${a},${q}`; } return 'ok'; }, 'ok');
  es('T7.4 (7.F), X de 0 a 255', () => todos(256).filter(x => v('7F', { x: bin(x, 8) }).R).join(), todos(81).map(i => i + 40).join());
  es('T7.5 (7.G), 4096 casos', () => { for (let i = 0; i < 4096; i++) { const l = [i & 15, i >> 4 & 15, i >> 8, (i * 7 + 3) & 15]; if (v('7G', Object.fromEntries(l.map((x, k) => ['s' + k, bin(x, 4)]))) !== l.indexOf(Math.max(...l))) return l.join(); } return 'ok'; }, 'ok');

  /* ---------- Tarea 9: latches ---------- */
  es('T9.1 (8.A)', () => v('8A', {}), { q: '11000?', qn: '00110?', carreras: [5] });
  es('Cronograma de clase (8.A)', () => v('8A', { S: '0100010', R: '0001010' }), { q: '011000?', qn: '100110?', carreras: [6] });
  es('NAND (8.A)', () => v('8A', { tipo: 'nand' }), { q: '11001?', qn: '00111?', carreras: [5] });
  es('8.B con EN', () => v('8B', {}), { q: '011000000', carreras: [] });
  es('8.B carrera al cerrar EN', () => v('8B', { EN: '011001', S: '011100', R: '001101' }), { q: '011??0', carreras: [3] });
  es('8.C Latch D', () => v('8C', {}).q, '0100000111');
  es('T9.4 antirrebote (8.D)', () => { const r = v('8D', {}); return [r.q, r.p, r.sub]; }, ['001111111100', 3, 1]);

  /* ---------- Tarea 10: flip-flops ---------- */
  es('Clase JK con PRE y CLR (9.A)', () => v('9A', { ff: 'JK', flanco: 'sube', modo: 'libre', ...OC.tipo('9A').ejemplos[1][1] }).q, '010000111100001000000011');
  es('JK por flanco (9.A)', () => v('9A', { ff: 'JK', flanco: 'sube', modo: 'flancos', J: '011101', K: '101101' }).tras, '010110');
  es('D y T por flanco (9.A)', () => [v('9A', { ff: 'D', modo: 'flancos', D: '101100' }).tras, v('9A', { ff: 'T', modo: 'flancos', T: '110111' }).tras], ['101100', '100101']);
  es('PRE y CLR a la vez y luego sueltas (9.A)', () => v('9A', { ff: 'D', flanco: 'sube', modo: 'libre', CLK: '0000', PRE: '1011', CLR: '1011', D: '0000' }).q, '01??');
  es('Cronograma de clase (9.B)', () => { const r = v('9B', {}); return [r.ql, r.qf]; }, ['00100111110011111100', '00111111110000000000']);
  es('T10.3 (9.C)', () => { const r = v('9C', {}); return [r.f, r.ondas[0].slice(0, 8), r.ondas[1].slice(0, 8)]; }, ['10', '01100110', '00011110']);
  es('T10.4 (9.D)', () => v('9D', {}), { T: '15', f: '≈ 66.67', hold: true });
  es('9.E: todas las conversiones', () => { for (const a of ['D', 'JK', 'T']) for (const w of ['D', 'JK', 'T', 'SR']) if (a !== w && !v('9E', { tengo: a, quiero: w }).ok) return a + w; return 'ok'; }, 'ok');
  es('9.E: T con D y D con JK', () => [v('9E', { tengo: 'D', quiero: 'T' }).ec, v('9E', { tengo: 'JK', quiero: 'D' }).ec], [["D = T'Q + TQ' = T ⊕ Q"], ['J = D', "K = D'"]]);

  /* ---------- Tarea 11: máquinas de estado ---------- */
  const tr = (pat, modelo, sol = 'si') => v('10A', { pat, modelo, sol }).tr.join(' ');
  es('T11.1 «110» Moore (10.A)', () => tr('110', 'Moore'), '0000 0110 1000 1120 2030 2120 3001 3111');
  es('T11.1 «110» Mealy (10.A)', () => tr('110', 'Mealy'), '0000 0110 1000 1120 2001 2120');
  es('Clase «1011» (10.A)', () => [tr('1011', 'Moore'), tr('1011', 'Mealy')], ['0000 0110 1020 1110 2000 2130 3020 3140 4021 4111', '0000 0110 1020 1110 2000 2130 3020 3111']);
  es('10.A: todos los patrones de 2 a 6 bits contra búsqueda directa', () => { for (let n = 2; n < 7; n++) for (const p of todos(1 << n)) for (const modelo of ['Moore', 'Mealy']) for (const solapa of [true, false]) { const X = [...Array(120)].map((_, i) => (i * i * 7 + p * i + (i >> 2)) >> 1 & 1).join('') + bin(p, n) + bin(p, n).slice(1) + bin(p, n); if (OC.sec.correr(OC.sec.detector(bin(p, n), modelo, solapa), X, modelo).z.join() !== OC.sec.buscar(X, bin(p, n), solapa).join()) return `${bin(p, n)} ${modelo} ${solapa}`; } return 'ok'; }, 'ok');
  es('T11.4 (10.B)', () => v('10B', {}), { moore: '0010010', mealy: '0010010', eMoore: '00121121', eMealy: '00101101', ok: true });
  es('T11.3 (10.C)', () => { const r = v('10C', {}); return [r.n, r.sob]; }, [3, 2]);
  es('T11.2 Gray (10.C)', () => v('10C', { M: '4' }).gray, ['00', '01', '11', '10']);
  es('10.D: 300 máquinas al azar con cada flip-flop y código', () => { let s = 7; const az = n => (s = (s * 1103515245 + 12345) % 2147483648) % n; for (let i = 0; i < 300; i++) { const ff = ['D', 'JK', 'T'][i % 3], cod = ['bin', 'gray', 'onehot'][az(3)], M = cod === 'onehot' ? 2 + az(3) : 2 + az(7), tabla = todos(M).map(() => `${az(M)}/${az(2)} ${az(M)}/${az(2)}`).join(';'), modelo = az(2) ? 'Moore' : 'Mealy'; if (!v('10D', { ff, cod, M: String(M), tabla, modelo }).ok) return `${ff} ${cod} ${modelo} ${tabla}`; } return 'ok'; }, 'ok');

  /* ---------- Validaciones ---------- */
  falla('289₈ tiene dígitos inválidos', () => S['1A']({ num: '289', base: 8 }), 'num');
  falla('dos puntos', () => S['1B']({ num: '1.2.3', base: 2, prec: 6 }), 'num');
  falla('vacío', () => S['1B']({ num: '', base: 2, prec: 6 }), 'num');
  falla('precisión no numérica', () => S['1B']({ num: '1', base: 2, prec: 'x' }), 'prec');
  falla('200 no cabe en 8 bits', () => S['2B']({ m: '200', op: '+', n: '1', bits: 8, rep: 'C2' }), 'm');
  falla('−128 no existe en C1', () => S['2B']({ m: '1', op: '+', n: '-128', bits: 8, rep: 'C1' }), 'n');
  falla('no se puede complementar −128', () => S['2B']({ m: '1', op: '-', n: '-128', bits: 8, rep: 'C2' }), 'n');
  falla('bits con 2', () => S['3C']({ bits: '1021', dir: 'bg' }), 'bits');
  falla('trama que no es múltiplo de 4', () => S['3A']({ modo: 'val', trama: '10010' }), 'trama');
  falla('ñ no es ASCII', () => S['3D']({ txt: 'año', par: 'par' }), 'txt');
  falla('Hamming con distinto largo', () => S['3E']({ a: '101', b: '10' }), 'b');
  ['(A + B', 'A + ', 'A + B)', '+ A', 'A # B', 'A ↑ B ↑ C', '()', ''].forEach(x => falla(`expresión «${x}»`, () => S['4A']({ expr: x }), 'expr'));
  falla('m16 con 4 variables', () => S['5B']({ mins: '1,16' }), 'mins');
  falla('minitérmino repetido en d', () => S['5B']({ mins: '1,2', dc: '2' }), 'dc');
  falla('5 variables en el mapa de 4', () => S['5B']({ mins: 'A+B+C+D+E' }), 'mins');

  falla('3 bits en un registro de 4', () => S['6A']({ a: '101', b: '0', m: '0', bits: '4' }), 'a');
  falla('9 no cabe en 4 bits con signo', () => S['6A']({ a: '9', b: '0', m: '0', bits: '4' }), 'a');
  falla('MUX 4:1 con bloques 4:1', () => S['6E']({ N: '4', k: '4', idx: '0' }), 'k');
  falla('E no existe con 4 variables', () => S['7A']({ f1: 'A + E', n: '4', act: 'alto' }), 'f1');
  falla('rango al revés', () => S['7F']({ lo: '120', hi: '40', x: '1' }), 'hi');
  falla('señales de distinto largo', () => S['8A']({ tipo: 'nor', q0: '0', S: '101', R: '10' }), 'ondas');
  falla('antirrebote con A y B a la vez', () => S['8D']({ q0: '0', Sn: '10', Rn: '10' }), 'ondas');
  falla('reloj sin flancos', () => S['9A']({ ff: 'D', flanco: 'sube', modo: 'libre', q0: '0', CLK: '000', PRE: '111', CLR: '111', D: '000' }), 'ondas');
  falla('destino que no existe', () => S['10D']({ modelo: 'Mealy', ff: 'D', cod: 'bin', M: '2', tabla: '0/0 5/0;0/0 0/0' }), 'tabla');
  falla('secuencia de 1 bit', () => S['10A']({ pat: '1', modelo: 'Moore' }), 'pat');

  /* ---------- Todas las pantallas: cada ejemplo del catálogo se resuelve y se dibuja ---------- */
  for (const tema of OC.temas) for (const t of tema.tipos) [['valores iniciales', {}], ...t.ejemplos].forEach(([tx, d]) => es(`${t.id} pantalla · ${tx}`, () => {
    const s = S[t.id]({ ...OC.iniciales(t), ...d });
    const dom = [OC.ui.respuesta(s.respuesta, () => { }), OC.ui.procedimiento(s.pasos)], txt = dom.map(x => x.textContent).join(' ') + OC.ui.aTexto(t.t, s);
    if (/undefined|NaN|\[object/.test(txt)) return 'texto roto: ' + txt.match(/.{30}(undefined|NaN|\[object).{10}/)[0];
    if (s.pasos.some(p => !p.regla || !p.titulo)) return 'paso sin regla';
    if (!/Verificación|Leer el valor|Recomplementar/.test(s.pasos.map(p => p.titulo).join())) return 'sin verificación';
    if (dom[1].querySelector('.lineas .mal') && !s.respuesta.alerta) return 'verificación fallida';
    return 'ok';
  }, 'ok'));

  const mal = R.filter(r => !r.ok), cab = document.getElementById('total');
  cab.textContent = mal.length ? `${mal.length} de ${R.length} pruebas fallan` : `Las ${R.length} pruebas pasan ✓`;
  cab.style.color = mal.length ? '#B91C1C' : '#15803D';
  document.getElementById('lista').append(...[...mal, ...R.filter(r => r.ok)].map(r => OC.ui.el('span.' + (r.ok ? 'ok' : 'mal'), `${r.ok ? '✓' : '✗'} ${r.nombre.replace(/~/g, '')}${r.d}`)));
})();
