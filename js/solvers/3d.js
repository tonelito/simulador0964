/* 3.D ASCII con bit de paridad */
OC.solvers['3D'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, t = String(d.txt ?? ''), par = d.par !== 'impar';
  if (!t) N.error('Escribe al menos un carácter.', 'txt');
  if (t.length > 32) N.error('Máximo 32 caracteres.', 'txt');
  const mal = [...t].find(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126);
  if (mal) N.error(`«${mal}» no existe en ASCII de 7 bits (sin tildes, ñ ni emojis).`, 'txt');
  const f = [...t].map(c => { const k = c.charCodeAt(0), b7 = N.bin(k, 7), u = [...b7].filter(x => x === '1').length, p = par ? u % 2 : 1 - u % 2, b8 = p + b7; return { c, k, b7, u, p, b8, hex: N.enBase(parseInt(b8, 2), 16).padStart(2, '0') }; });
  const q = x => x.c === ' ' ? 'espacio' : `'${x.c}'`, hex = f.map(x => x.hex).join(' '), tipo = par ? 'par' : 'impar';
  const pasos = [
    P('Buscar el código ASCII de 7 bits', "'0' = 48 · 'A' = 65 · 'a' = 97", 'A partir de esas tres referencias se cuentan los demás.', b.tabla(['Carácter', 'Decimal', 'Hex', 'ASCII 7 bits'], f.map(x => [q(x), String(x.k), N.enBase(x.k, 16), x.b7]))),
    P('Calcular el bit de paridad', `Paridad ${tipo}: el total de unos en 8 bits debe ser ${tipo}`, 'El bit de paridad se coloca como MSB (octavo bit).', b.tabla(['Carácter', 'Unos en 7 bits', 'Bit de paridad', 'Total de unos'], f.map(x => [q(x), `${x.u} (${x.u % 2 ? 'impar' : 'par'})`, { t: String(x.p), c: 'n' }, `${x.u + x.p} (${tipo})`]))),
    P('Armar los 8 bits y pasar a hexadecimal', 'Paridad + ASCII → dos cuartetos', '', b.bits(f.map(x => ({ et: q(x), celdas: OC.celdas(x.b8, (_, i) => i ? '' : 'n'), nota: `= ${x.hex}₁₆` })), [{ c: 'n', t: 'Bit de paridad' }])),
    P('Verificación', `El total de unos de cada byte debe ser ${tipo}`, '', b.lineas(f.map(x => ({ t: `${x.hex}₁₆ = ${N.en4(x.b8)} → ${x.u + x.p} ${x.u + x.p === 1 ? 'uno' : 'unos'} ✓`, ok: (x.u + x.p) % 2 === (par ? 0 : 1) })))),
  ];
  return { respuesta: { lineas: [`"${t}" con paridad ${tipo} = ${hex}₁₆`], chips: [`${f.length} ${f.length === 1 ? 'byte' : 'bytes'}`] }, pasos, valor: hex };
};
