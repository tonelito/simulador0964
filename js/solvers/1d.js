/* 1.D Base r → base s */
OC.solvers['1D'] = function (d) {
  const N = OC.num, r = OC.conv.base(d.de, 'de', 'La base origen'), s = OC.conv.base(d.a, 'a', 'La base destino');
  if (r === s) N.error('Elige una base destino distinta de la base origen.', 'a');
  const x = N.leer(d.num, r, 'num'), prec = N.entero(d.prec, 0, 32, 'La precisión', 'prec');
  if ([2, 8, 16].includes(r) && [2, 8, 16].includes(s)) {
    const c = OC.solvers['1C']({ num: d.num, de: r, a: s });
    c.respuesta.chips.push('Ambas bases son potencias de 2');
    return c;
  }
  const A = r === 10 ? { pasos: [], valor: N.valor(x) } : OC.conv.aDecimal(x);
  if (s === 10) return OC.solvers['1A']({ num: d.num, base: r });
  const B = OC.conv.desdeDecimal(A.valor, s, prec);
  const [sep, ...resto] = B.pasos;
  if (r !== 10) sep.explicacion = `Ya en base 10 (${N.aprox(A.valor)}), se pasa a base ${s}: divisiones para el entero y multiplicaciones para la fracción.`;
  return {
    respuesta: { lineas: [`${x.texto}${N.sub(r)} ${B.exacta ? '=' : '≈'} ${B.texto}${N.sub(s)}`], chips: [...(r !== 10 ? [`Puente: ${N.aprox(A.valor)}₁₀`] : []), ...(B.hayF ? [B.exacta ? 'Fracción exacta' : `Truncada a ${B.mult} dígitos`] : [])] },
    pasos: [...A.pasos, sep, ...resto], valor: B.texto
  };
};
