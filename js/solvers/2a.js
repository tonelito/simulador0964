/* 2.A Complemento a la base disminuida (r−1) y a la base (r) */
OC.solvers['2A'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, r = OC.conv.base(d.base, 'base'), x = N.leer(d.num, r, 'num');
  const soloFr = x.ent === '0' && x.frac;                 // 0.0110₂ tiene n = 0, como en clase
  const ds = soloFr ? x.frac : x.ent + x.frac, n = soloFr ? 0 : x.ent.length, m = x.frac.length;
  const pon = s => (n ? s.slice(0, n) : '0') + (m ? '.' + s.slice(n) : '');
  const M = N.DIG[r - 1], R1 = N.sub(r - 1), R = N.sub(r), val = c => N.digito(c);
  const c1 = [...ds].map(c => N.DIG[r - 1 - val(c)]).join('');
  const aBig = s => [...s].reduce((t, c) => t * BigInt(r) + BigInt(val(c)), 0n), tot = BigInt(r) ** BigInt(ds.length), cero = aBig(ds) === 0n;
  const c2 = cero ? ds : N.enBase(aBig(c1) + 1n, r).padStart(ds.length, '0');
  const ult = m ? `${r}${N.sup(-m)} (la última posición fraccionaria)` : '1 en las unidades';
  const pasos = [
    P('Identificar n y m', 'n = dígitos enteros · m = dígitos fraccionarios', 'Los ceros a la izquierda y a la derecha SÍ cuentan.' + (soloFr ? ' Como la parte entera es solo el 0 antes del punto, n = 0.' : ''),
      b.tarjetas([{ et: 'Base r', v: String(r) }, { et: 'n (enteros)', v: String(n) }, { et: 'm (fraccionarios)', v: String(m) }, { et: 'Dígito máximo r − 1', v: r > 10 ? `${M} = ${r - 1}` : M }])),
    P(`Complemento a ${r - 1}: restar cada dígito de ${M}`, `C${R1}(N) = (rⁿ − r⁻ᵐ) − N`, r === 2 ? 'En binario equivale a invertir cada bit.' : 'Regla práctica: cada dígito se resta del dígito máximo, sin préstamos.',
      b.tabla(['Posición', 'Dígito de N', `${M} − dígito`, `C${R1}`], [...ds].map((c, i) => [i < n ? `entera ${n - i}` : `fraccionaria ${i - n + 1}`, c, r > 10 ? `${r - 1} − ${val(c)} = ${r - 1 - val(c)}` : `${M} − ${c} = ${c1[i]}`, { t: c1[i], c: 'a' }])),
      b.destacado(`C${R1}(N) = ${pon(c1)}${R}`)),
    cero ? P(`Complemento a ${r}`, 'Si N = 0, su complemento a r es 0', '', b.destacado(`C${R}(N) = ${pon(c2)}${R}`))
      : P(`Complemento a ${r}: sumar 1 al último dígito`, `C${R}(N) = C${R1}(N) + r⁻ᵐ`, `Se suma ${ult}.`,
        b.lineas([`  ${pon(c1)}`, `+ ${pon('1'.padStart(ds.length, '0'))}`, { t: `= ${pon(c2)}${R}`, fuerte: 1 }]),
        b.destacado(`C${R}(N) = ${pon(c2)}${R}`)),
  ];
  if (r === 2 && !cero) {
    const k = ds.lastIndexOf('1');
    const cel = s => [...OC.celdas(s.slice(0, n), (_, i) => i < k ? 'n' : 'a'), ...(m ? [{ v: '.', punto: 1 }, ...OC.celdas(s.slice(n), (_, i) => i + n < k ? 'n' : 'a')] : [])];
    pasos.push(P('Método directo (comprobación rápida)', 'Copiar hasta el primer 1 e invertir el resto', 'De derecha a izquierda se copian los bits hasta el primer 1 inclusive; los demás se invierten.',
      b.bits([{ et: 'N', celdas: cel(ds), corrido: 1 }, { et: 'C₂(N)', celdas: cel(c2), corrido: 1 }], [{ c: 'a', t: 'Copiados' }, { c: 'n', t: 'Invertidos' }])));
  }
  pasos.push(P('Verificación', `N + C${R}(N) = rⁿ`, cero ? 'N es 0, así que no hay acarreo.' : `La suma debe dar un 1 seguido de ceros, es decir, ${r}${N.sup(n)}.`,
    b.lineas(cero ? [{ t: '0 + 0 = 0 ✓', ok: 1 }] : [`  ${pon(ds)}${R}`, `+ ${pon(c2)}${R}`, { t: `= 1${n ? '0'.repeat(n) : ''}${m ? '.' + '0'.repeat(m) : ''}${R} = ${r}${N.sup(n)} ✓`, ok: aBig(ds) + aBig(c2) === tot }])));
  return { respuesta: { lineas: [`C${R1} = ${pon(c1)}${R}`, `C${R} = ${pon(c2)}${R}`], chips: [`N = ${pon(ds)}${R}`, `n = ${n}`, `m = ${m}`] }, pasos, valor: { c1: pon(c1), c2: pon(c2) } };
};
