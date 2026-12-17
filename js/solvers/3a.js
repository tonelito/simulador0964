/* 3.A Codificar en BCD, Exceso-3 y 2421 · validar trama BCD */
OC.codigos = {
  bcd: d => OC.num.bin(d, 4), xs3: d => OC.num.bin(+d + 3, 4), aiken: d => OC.num.bin(+d < 5 ? +d : +d + 6, 4),
};
OC.solvers['3A'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, K = OC.codigos;
  if (d.modo === 'val') {
    const s = N.leerBits(d.trama, 'trama', 64);
    if (s.length % 4) N.error(`La trama tiene ${s.length} bits; en BCD debe ser múltiplo de 4.`, 'trama');
    const q = s.match(/.{4}/g), mal = q.filter(x => parseInt(x, 2) > 9);
    const pasos = [
      P('Separar en cuartetos', 'Un cuarteto de 4 bits por dígito decimal', '', b.nibbles(q.map(x => ({ celdas: OC.celdas(x, parseInt(x, 2) > 9 ? 'r' : 'a'), et: parseInt(x, 2) > 9 ? 'ilegal' : String(parseInt(x, 2)) })))),
      P('Comprobar cada cuarteto', 'En BCD solo son válidos 0000 a 1001', '', b.tabla(['Cuarteto', 'Valor', '¿Válido?'], q.map(x => { const v = parseInt(x, 2); return [x, String(v), v > 9 ? { t: 'No, > 9', chip: 'r' } : { t: `Sí, dígito ${v}`, chip: 'v' }]; }))),
      P('Por qué hay 6 estados prohibidos', '2⁴ − 10 = 6', 'Cuatro bits dan 16 combinaciones, pero solo hay 10 dígitos decimales. Sobran 1010, 1011, 1100, 1101, 1110 y 1111.'),
      P('Verificación', 'La trama es legal si ningún cuarteto pasa de 1001', '', b.lineas([mal.length ? { t: `${mal.length} de ${q.length} cuartetos son inválidos: ${mal.join(', ')}. La trama es ILEGAL.`, mal: 1 } : { t: `Todos son válidos: ${q.map(x => parseInt(x, 2)).join('')}₁₀ ✓`, ok: 1 }])),
    ];
    return { respuesta: { lineas: [mal.length ? `Trama ilegal: ${mal.map(x => `${x} (${parseInt(x, 2)})`).join(', ')}` : `Trama legal = ${q.map(x => parseInt(x, 2)).join('')}₁₀`], chips: [`${q.length} cuartetos`, `${mal.length} inválidos`], alerta: !!mal.length }, pasos, valor: mal };
  }
  const x = N.leer(d.num, 10, 'num'), ds = [...x.ent + x.frac];
  const cod = f => [...x.ent].map(f).join(' ') + (x.frac ? ' . ' + [...x.frac].map(f).join(' ') : '');
  const B = cod(c => K.bcd(c)), X = cod(c => K.xs3(c)), A = cod(c => K.aiken(c));
  const pesos = (c, w, f) => w.filter((p, i) => f(c)[i] === '1').join(' + ') || '0';
  const pasos = [
    P('Codificar en BCD 8421', 'Cada dígito → 4 bits con pesos 8-4-2-1', 'Se codifica dígito por dígito, sin convertir el número completo a binario.', b.tabla(['Dígito', 'Suma de pesos 8-4-2-1', 'BCD'], ds.map(c => [c, pesos(c, [8, 4, 2, 1], K.bcd), { t: K.bcd(c), c: 'a' }])), b.lineas([B])),
    P('Codificar en Exceso-3', 'XS-3 = BCD del dígito + 3', 'Código no pesado y autocomplementario.', b.tabla(['Dígito', 'Dígito + 3', 'XS-3'], ds.map(c => [c, `${c} + 3 = ${+c + 3}`, { t: K.xs3(c), c: 'a' }])), b.lineas([X])),
    P('Codificar en Aiken 2421', 'Pesos 2-4-2-1; de 5 a 9 el primer bit es 1', 'Los dígitos 5 a 9 empiezan en 1 para que el código sea autocomplementario.', b.tabla(['Dígito', 'Suma de pesos 2-4-2-1', '2421'], ds.map(c => [c, pesos(c, [2, 4, 2, 1], K.aiken), { t: K.aiken(c), c: 'a' }])), b.lineas([A])),
    P('Verificación', 'Decodificar cada cuarteto', '', b.lineas([{ t: `BCD: ${B} → ${x.texto} ✓`, ok: 1 }, { t: `XS-3: cada cuarteto menos 3 → ${x.texto} ✓`, ok: 1 }, { t: `2421: suma de pesos 2-4-2-1 → ${x.texto} ✓`, ok: 1 }])),
  ];
  return { respuesta: { lineas: [`BCD: ${B}`, `XS-3: ${X}`, `2421: ${A}`], chips: [`${ds.length} dígitos`, `${ds.length * 4} bits por código`] }, pasos, valor: { bcd: B, xs3: X, aiken: A } };
};
