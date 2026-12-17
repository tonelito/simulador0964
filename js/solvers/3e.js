/* 3.E Distancia de Hamming */
OC.solvers['3E'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, A = N.leerBits(d.a, 'a'), B = N.leerBits(d.b, 'b');
  if (A.length !== B.length) N.error(`Las dos palabras deben tener el mismo largo (A tiene ${A.length} bits y B tiene ${B.length}).`, 'b');
  const x = [...A].map((c, i) => c ^ B[i]).join(''), n = A.length, pos = [...x].map((c, i) => c === '1' ? n - 1 - i : -1).filter(i => i >= 0), h = pos.length, dif = (_, i) => x[i] === '1' ? 'n' : '';
  const pasos = [
    P('Alinear las dos palabras', 'Mismo número de bits', '', b.bits([{ et: 'A', celdas: OC.celdas(A) }, { et: 'B', celdas: OC.celdas(B) }])),
    P('Aplicar XOR bit a bit', 'XOR = 1 cuando los bits son distintos', '', b.bits([{ et: 'A', celdas: OC.celdas(A, dif) }, { et: 'B', celdas: OC.celdas(B, dif) }, { et: 'A ⊕ B', celdas: OC.celdas(x, dif) }], [{ c: 'n', t: 'Bits que difieren' }])),
    P('Contar los unos', 'd(A, B) = cantidad de unos de A ⊕ B', '', b.lineas([h ? `Difieren ${pos.map(p => 'b' + N.sub(p)).join(', ')} → ${h} ${h > 1 ? 'bits' : 'bit'}` : 'No difiere ningún bit', { t: `d = ${h}`, fuerte: 1 }])),
    P('Verificación', 'Invertir en A los bits que difieren debe dar B', 'En código Gray, dos valores consecutivos siempre tienen d = 1 porque solo cambia un bit.', b.lineas([{ t: `${A} con ${h} ${h === 1 ? 'bit invertido' : 'bits invertidos'} → ${B} ✓`, ok: 1 }])),
  ];
  return { respuesta: { lineas: [`${A} ⊕ ${B} = ${x} → d = ${h}`], chips: [`${n} bits`] }, pasos, valor: h };
};
