/* 3.B Suma BCD (+6) y operaciones en Exceso-3 */
OC.solvers['3B'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, K = OC.codigos;
  const lee = (t, c) => { const s = String(t ?? '').replace(/\s/g, ''); if (!/^\d{1,12}$/.test(s)) N.error('Escribe un entero positivo de hasta 12 dígitos.', c); return s; };
  const a = lee(d.a, 'a'), c = lee(d.b, 'b'), w = Math.max(a.length, c.length), A = a.padStart(w, '0'), B = c.padStart(w, '0');
  const dec = i => ['Unidades', 'Decenas', 'Centenas', 'Millares'][i] || `Década 10${N.sup(i)}`;
  const xs = d.op !== 'bcd', res = d.op === 'xs3r', cod = xs ? K.xs3 : K.bcd, de = q => parseInt(q, 2) - (xs ? 3 : 0), todo = s => [...s].map(x => cod(x)).join(' '), nom = xs ? 'Exceso-3' : 'BCD 8421';
  const pasos = [P(`Codificar cada dígito en ${nom}`, xs ? 'XS-3 = dígito + 3, en 4 bits' : 'Un cuarteto de 4 bits por dígito decimal', 'Se codifica dígito por dígito, sin convertir el número completo a binario.',
    b.tabla(['Operando', 'Decimal', `${nom} (un cuarteto por dígito)`], [['A', A, todo(A)], ['B', B, todo(B)]]))];
  let B2 = B;
  if (res) {
    B2 = [...B].map(x => 9 - x).join('');
    pasos.push(P('Complemento a 9 de B: invertir los bits', 'XS-3 es autocomplementario: C₁ del código = código de C₉', 'Al invertir los bits de cada cuarteto queda el código XS-3 de 9 − dígito, sin hacer restas. A − B se convierte en A + C₉(B).',
      b.tabla(['Dígito de B', 'XS-3', 'Bits invertidos', 'Decodificado (−3)', '9 − dígito'], [...B].map(x => [x, cod(x), { t: N.invertir(cod(x)), c: 'a' }, String(de(N.invertir(cod(x)))), `9 − ${x} = ${9 - x}`]))));
  }
  let cy = 0, corr = 0; const out = [], filas = [];
  for (let i = 0; i < w; i++) {
    const x = cod(A[w - 1 - i]), y = cod(B2[w - 1 - i]), ci = cy, s = parseInt(x, 2) + parseInt(y, 2) + ci, low = s & 15;
    const co = xs ? +(s > 15) : +(s > 9), ver = (s > 15 ? '1 ' : '') + N.bin(low, 4);
    let r, tx, si;
    if (xs) { r = N.bin(co ? low + 3 : low - 3, 4); corr++; si = co ? { t: 'Con acarreo: +3', chip: 'n' } : { t: 'Sin acarreo: −3', chip: 'a' }; tx = `${N.bin(low, 4)} ${co ? '+' : '−'} 0011 = ${r}`; }
    else if (co) { corr++; r = N.bin((s + 6) & 15, 4); si = { t: s > 15 ? 'Sí, hubo C~out~' : 'Sí, > 9', chip: 'n' }; tx = `${N.bin(low, 4)} + 0110 = ${low + 6 > 15 ? '1 ' : ''}${r}`; }
    else { r = N.bin(s, 4); si = { t: 'No, ≤ 9', chip: 'v' }; tx = '—'; }
    cy = co; out.unshift(r);
    filas.push([dec(i), `${x} (${de(x)})`, `${y} (${de(y)})`, String(ci), xs ? ver : `${ver} (${s})`, si, tx, { t: `${r} (${de(r)})`, c: 'a' }, String(co)]);
  }
  pasos.push(P('Sumar década por década', xs ? 'XS-3: con acarreo sumar 0011, sin acarreo restar 0011' : 'Si la suma es > 9 o C~out~ = 1, sumar 0110',
    xs ? 'Al sumar dos códigos XS-3 el exceso queda en 6. Si la década genera acarreo se suma 3; si no, se resta 3 para volver a exceso 3.' : 'Se empieza por las unidades. El acarreo de cada década corregida entra en la siguiente. Se suma 6 para saltar los 6 estados prohibidos (1010–1111).',
    b.tabla([{ t: 'Década', txt: 1 }, 'A', res ? 'C₉(B)' : 'B', { t: 'C~in~', num: 1 }, 'Suma binaria', xs ? 'Regla' : '¿Corregir?', 'Corrección', xs ? 'Dígito XS-3' : 'Dígito BCD', { t: 'C~out~', num: 1 }], filas)));
  let digs = out.map(de).join(''), valor, texto;
  if (res) {
    const parcial = digs;
    if (cy) {
      digs = String(Number(parcial) + 1).padStart(w, '0');
      pasos.push(P('Sumar el acarreo circular', 'End-around carry: C~out~ = 1 → positivo, sumar 1', 'El acarreo final vuelve a entrar por las unidades.',
        b.lineas([`${parcial} + 1 = ${digs}`, `XS-3: ${todo(parcial)} → ${todo(digs)}`])));
      valor = Number(digs);
    } else {
      digs = [...parcial].map(x => 9 - x).join('');
      pasos.push(P('Recomplementar', 'C~out~ = 0 → negativo o cero: aplicar C₉ otra vez', 'Sin acarreo final, la magnitud es el complemento a 9 de lo obtenido.', b.lineas([`C₉(${parcial}) = ${digs}`, `XS-3: ${todo(parcial)} → invertir → ${todo(digs)}`])));
      valor = -Number(digs) || 0;
    }
    texto = `${A} − ${B} = ${String(valor).replace('-', '−')}₁₀ → ${valor < 0 ? 'magnitud ' : ''}${todo(digs)}~XS-3~`;
  } else {
    const full = (cy ? '1' : '') + digs;
    pasos.push(P('Ensamblar el resultado', cy ? 'El acarreo final forma una década nueva' : 'Sin acarreo final quedan las mismas décadas', cy ? `La última década genera acarreo, así que se agrega el cuarteto ${cod('1')} a la izquierda.` : '',
      b.nibbles([...full].map((x, i) => ({ celdas: OC.celdas(cod(x), cy && !i ? 'n' : 'a'), et: cy && !i ? 'Acarreo final → 1' : `${dec(full.length - 1 - i)} → ${x}` })))));
    digs = full; valor = Number(full);
    texto = `${A} + ${B} = ${todo(full)}~${xs ? 'XS-3' : 'BCD'}~ = ${valor}₁₀`;
  }
  const esp = res ? Number(a) - Number(c) : Number(a) + Number(c), codigo = todo(digs);
  pasos.push(P('Verificación', 'Decodificar cada cuarteto', '', b.lineas([`${codigo} → ${[...digs].join(' · ')}${xs ? ' (cada cuarteto menos 3)' : ''}`, { t: `${Number(a)} ${res ? '−' : '+'} ${Number(c)} = ${String(esp).replace('-', '−')}₁₀ ✓${xs ? '' : ' · ningún cuarteto del resultado es inválido (1010–1111)'}`, ok: esp === valor }])));
  return { respuesta: { lineas: [texto], chips: [`${corr} ${corr === 1 ? 'corrección' : 'correcciones'}`, `Acarreo final = ${cy}`] }, pasos, valor: { codigo, valor } };
};
