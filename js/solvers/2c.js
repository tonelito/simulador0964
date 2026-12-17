/* 2.C Interpretar un patrón de bits · rango de n bits */
OC.solvers['2C'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, nm = v => String(v).replace('-', '−').replace(/^0$/, '0');
  const rangos = n => { const h = 2 ** (n - 1); return P(`Rango de ${n} bits`, 'C2: −2ⁿ⁻¹ a 2ⁿ⁻¹ − 1', 'C2 llega un valor más abajo porque tiene un solo cero; signo-magnitud y C1 gastan un patrón en el −0.',
    b.tabla(['Representación', 'Fórmula', 'Mínimo', 'Máximo'], [['Sin signo', '0 a 2ⁿ − 1', '0', String(2 ** n - 1)], ['Signo-magnitud', '−(2ⁿ⁻¹ − 1) a 2ⁿ⁻¹ − 1', nm(1 - h), '+' + (h - 1)], ['Complemento a 1', '−(2ⁿ⁻¹ − 1) a 2ⁿ⁻¹ − 1', nm(1 - h), '+' + (h - 1)], ['Complemento a 2', '−2ⁿ⁻¹ a 2ⁿ⁻¹ − 1', { t: nm(-h), c: 'a' }, { t: '+' + (h - 1), c: 'a' }]])); };
  const suma = s => { const p = [...s].map((c, i) => c === '1' ? 2 ** (s.length - 1 - i) : 0).filter(Boolean); return p.length > 1 ? `${p.join(' + ')} = ${parseInt(s, 2)}` : String(parseInt(s, 2) || 0); };
  if (d.modo === 'numero') {
    const n = N.entero(d.bits, 2, 32, 'El ancho', 'bits'), t = String(d.num ?? '').replace(/[\s()]/g, '').replace('−', '-').replace(/^\+/, ''), h = 2 ** (n - 1);
    if (!/^-?\d{1,12}$/.test(t)) N.error('Escribe un entero con signo, por ejemplo −2048.', 'num');
    const v = +t || 0;
    if (v < -h || v > h - 1) N.error(`${nm(v)} no cabe en ${n} bits: el rango en C2 es ${nm(-h)} a +${h - 1}.`, 'num');
    const a = Math.abs(v), mag = N.bin(a, n), cabe = a < h, c1 = !cabe ? null : v < 0 ? N.invertir(mag) : mag, c2 = N.bin(v, n), sm = !cabe ? null : (v < 0 ? '1' : '0') + mag.slice(1);
    const pasos = [rangos(n), P(`Escribir la magnitud ${a} en ${n} bits`, 'Binario natural completado con ceros', '', b.bits([{ et: `+${a}`, celdas: OC.celdas(mag), nota: cabe ? '' : `patrón sin signo: +${a} no cabe como positivo` }]))];
    pasos.push(v < 0 ? P('Aplicar el signo negativo', 'C1 = invertir · C2 = C1 + 1 · SM = MSB en 1', cabe ? '' : `−${a} es el mínimo de C2: no existe en signo-magnitud ni en C1, y su patrón es un 1 seguido de ceros.`,
      b.bits([...(cabe ? [{ et: 'Signo-magnitud', celdas: OC.celdas(sm, (_, i) => i ? '' : 'n') }, { et: 'Complemento a 1', celdas: OC.celdas(c1, 'n') }] : []), { et: 'Complemento a 2', celdas: OC.celdas(c2, 'a') }]))
      : P('Signo positivo', 'Un positivo se escribe igual en SM, C1 y C2', '', b.bits([{ et: 'SM = C1 = C2', celdas: OC.celdas(c2, 'a') }])));
    pasos.push(P('Verificación', 'En C2 el MSB pesa −2ⁿ⁻¹', '', b.lineas([{ t: v < 0 ? `−${h} + ${parseInt(c2.slice(1), 2)} = ${nm(v)} ✓` : `${suma(c2)} ✓`, ok: 1 }])));
    return { respuesta: { lineas: [`${nm(v)}₁₀ = ${N.en4(c2)}₂ (C2, ${n} bits)`], chips: [`Rango C2: ${nm(-h)} a +${h - 1}`, ...(v < 0 && cabe ? [`C1: ${N.en4(c1)}`, `SM: ${N.en4(sm)}`] : [])] }, pasos, valor: { c2, min: -h, max: h - 1 } };
  }
  const s = N.leerBits(d.pat, 'pat'), n = s.length;
  if (n < 2) N.error('Escribe al menos 2 bits: uno de signo y uno de magnitud.', 'pat');
  const neg = s[0] === '1', u = parseInt(s, 2), m = parseInt(s.slice(1), 2), i1 = N.invertir(s), i2 = N.bin(-BigInt('0b' + s), n);
  const val = { u, sm: neg ? -m || 0 : u, c1: neg ? -parseInt(i1, 2) || 0 : u, c2: neg ? -parseInt(i2, 2) : u };
  const neg0 = (v, x) => neg && v === 0 ? '−0' : nm(v);
  const G = (bits, sig) => OC.celdas(bits, (_, i) => i === 0 && sig ? 'n' : 'a');
  const pasos = [
    P('a) Sin signo', 'Todos los bits son magnitud', 'Se suma el peso de cada bit en 1.', b.bits([{ et: 'Patrón', celdas: G(s) }]), b.lineas([suma(s)])),
    P('b) Signo-magnitud', 'MSB = signo; el resto es la magnitud', `El MSB es ${s[0]}: el número es ${neg ? 'negativo' : 'positivo'}.`, b.bits([{ et: 'Signo | magnitud', celdas: G(s, 1) }], [{ c: 'n', t: 'Signo' }, { c: 'a', t: 'Magnitud' }]), b.lineas([`Magnitud: ${suma(s.slice(1))} → valor ${neg0(val.sm)}`])),
    P('c) Complemento a 1', neg ? 'Si MSB = 1, valor = −(bits invertidos)' : 'Si MSB = 0, se lee directo', '', b.bits([{ et: neg ? 'Invertido' : 'Patrón', celdas: OC.celdas(neg ? i1 : s, neg ? 'n' : 'a') }]), b.lineas([`${suma(neg ? i1 : s)} → valor ${neg0(val.c1)}`])),
    P('d) Complemento a 2', neg ? 'Si MSB = 1, valor = −C₂(patrón)' : 'Si MSB = 0, se lee directo', neg ? 'Se invierte y se suma 1.' : '', b.bits([{ et: neg ? 'C₂(patrón)' : 'Patrón', celdas: OC.celdas(neg ? i2 : s, neg ? 'n' : 'a') }]), b.lineas([`${suma(neg ? i2 : s)} → valor ${nm(val.c2)}`])),
    rangos(n),
    P('Verificación', 'En C2 el MSB pesa −2ⁿ⁻¹ (en C1, −(2ⁿ⁻¹ − 1))', 'Forma corta de comprobar ambos complementos.', b.lineas(neg ? [{ t: `C2: −${2 ** (n - 1)} + ${m} = ${nm(val.c2)} ✓`, ok: m - 2 ** (n - 1) === val.c2 }, { t: `C1: −${2 ** (n - 1) - 1} + ${m} = ${neg0(val.c1)} ✓`, ok: 1 }] : [{ t: `MSB = 0: los cuatro valores coinciden en ${u} ✓`, ok: 1 }])),
  ];
  return { respuesta: { lineas: [`Sin signo ${u} · SM ${neg0(val.sm)} · C1 ${neg0(val.c1)} · C2 ${nm(val.c2)}`], chips: [`${n} bits`, `Hex ${N.enBase(u, 16)}₁₆`, `Octal ${N.enBase(u, 8)}₈`, `Rango C2: ${nm(-(2 ** (n - 1)))} a +${2 ** (n - 1) - 1}`] }, pasos, valor: val };
};
