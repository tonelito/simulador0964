/* 1.C Agrupamiento directo 2 ↔ 8 ↔ 16 */
OC.solvers['1C'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, de = +d.de, a = +d.a, k = { 2: 1, 8: 3, 16: 4 };
  if (!k[de] || !k[a]) N.error('El agrupamiento directo solo funciona entre las bases 2, 8 y 16.', 'de');
  if (de === a) N.error('Elige una base destino distinta de la base origen.', 'a');
  const x = N.leer(d.num, de, 'num'), pasos = [];
  const bitsDe = c => N.digito(c).toString(2).padStart(k[de], '0');
  let E = x.ent, Fr = x.frac;
  if (de !== 2) {
    E = [...x.ent].map(bitsDe).join(''); Fr = [...x.frac].map(bitsDe).join('');
    pasos.push(P(`Expandir cada dígito a ${k[de]} bits`, `${de} = 2${N.sup(k[de])} → ${k[de]} bits por dígito`, 'Cada dígito se sustituye por su grupo de bits, sin pasar por base 10.',
      b.nibbles([...[...x.ent].map(c => ({ celdas: OC.celdas(bitsDe(c), 'a'), et: c })), ...(x.frac ? [{ punto: 1 }, ...[...x.frac].map(c => ({ celdas: OC.celdas(bitsDe(c), 'n'), et: c }))] : [])]),
      b.lineas([`${x.texto}${N.sub(de)} = ${E}${Fr ? '.' + Fr : ''}₂`])));
  }
  let e = E.replace(/^0+(?=.)/, ''), f = Fr.replace(/0+$/, ''), txt = e + (f ? '.' + f : '');
  if (a !== 2) {
    const g = k[a], re = (g - e.length % g) % g, rf = (g - f.length % g) % g;
    const e2 = '0'.repeat(re) + e, f2 = f + '0'.repeat(rf), gr = s => s.match(new RegExp(`.{${g}}`, 'g')) || [];
    const dig = q => N.DIG[parseInt(q, 2)], ge = gr(e2), gf = gr(f2);
    const cel = (q, i, fr) => OC.celdas(q, (_, j) => { const p = i * g + j; return (fr ? p >= f.length : p < re) ? 'n' : 'a'; });
    pasos.push(P(`Agrupar de ${g} en ${g} desde el punto`, `${a} = 2${N.sup(g)} → grupos de ${g} bits`, 'La parte entera se agrupa hacia la izquierda y se rellena con ceros a la IZQUIERDA; la fraccionaria se agrupa hacia la derecha y se rellena a la DERECHA.',
      b.nibbles([...ge.map((q, i) => ({ celdas: cel(q, i), et: dig(q) })), ...(gf.length ? [{ punto: 1 }, ...gf.map((q, i) => ({ celdas: cel(q, i, true), et: dig(q) }))] : [])]),
      b.bits([], [{ c: 'a', t: 'Bits del número' }, { c: 'n', t: re + rf ? 'Ceros de relleno' : 'Ceros de relleno (aquí no hicieron falta)' }])));
    pasos.push(P('Sustituir cada grupo por su dígito', `Cada grupo es un dígito de base ${a}`, a === 16 ? 'Los valores 10 a 15 se escriben A a F.' : '',
      b.tabla(['Grupo de bits', 'Valor', `Dígito base ${a}`], [...ge, ...gf].map((q, i) => [q + (i === ge.length - 1 && gf.length ? '  (aquí va el punto)' : ''), [...q].map((c, j) => c === '1' ? 1 << (g - 1 - j) : 0).filter(Boolean).join(' + ') || '0', { t: dig(q), c: 'a' }]))));
    txt = ge.map(dig).join('') + (gf.length ? '.' + gf.map(dig).join('') : '');
  } else pasos.push(P('Quitar ceros sobrantes', 'Los ceros de los extremos no cambian el valor', '', b.lineas([`${E}${Fr ? '.' + Fr : ''} → ${txt}₂`])));
  const v1 = N.valor(x), v2 = N.valor(N.leer(txt, a));
  pasos.push(P('Verificación', 'Ambos números deben valer lo mismo en base 10', 'Solo como comprobación; el método directo no lo necesita.',
    b.lineas([`${x.texto}${N.sub(de)} = ${N.aprox(v1)}₁₀`, `${txt}${N.sub(a)} = ${N.aprox(v2)}₁₀`, { t: 'Coinciden ✓', ok: N.igual(v1, v2) }])));
  return { respuesta: { lineas: [`${x.texto}${N.sub(de)} = ${txt}${N.sub(a)}`], chips: ['Sin pasar por base 10', ...(de !== 2 && a !== 2 ? ['Binario como puente'] : [])] }, pasos, valor: txt };
};
