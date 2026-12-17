/* 1.B Decimal → base r */
OC.solvers['1B'] = function (d) {
  const N = OC.num, r = OC.conv.base(d.base, 'base'), x = N.leer(d.num, 10, 'num'), prec = N.entero(d.prec, 0, 32, 'La precisión', 'prec');
  const c = OC.conv.desdeDecimal(N.valor(x), r, prec);
  const cuenta = (n, s) => `${n} ${s}${n === 1 ? '' : 'es'}`;
  return {
    respuesta: {
      lineas: [`${x.texto}₁₀ ${c.exacta ? '=' : '≈'} ${c.texto}${N.sub(r)}`],
      chips: [...(c.hayF ? [c.exacta ? 'Fracción exacta' : `Truncada a ${c.mult} dígitos`] : []), ...(c.periodo ? ['Fracción periódica'] : []), ...(c.mult ? [cuenta(c.mult, 'multiplicacion').replace(/^1 multiplicacion/, '1 multiplicación')] : []), cuenta(c.divisiones, 'division').replace(/^1 division/, '1 división')]
    }, pasos: c.pasos, valor: c.texto
  };
};
