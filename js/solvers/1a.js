/* 1.A Base r → decimal */
OC.solvers['1A'] = function (d) {
  const N = OC.num, r = OC.conv.base(d.base, 'base'), x = N.leer(d.num, r, 'num'), { pasos, valor } = OC.conv.aDecimal(x);
  const dec = N.decimal(valor, 24), ent = valor.n / valor.d, res = N.fr(valor.n % valor.d, valor.d);
  /* verificación: el camino inverso */
  const inv = N.fraccionABase(res, r, x.frac.length).filas.map(f => f.dig).join('').padEnd(x.frac.length, '0');
  const vuelta = N.enBase(ent, r).padStart(x.ent.length, '0') + (x.frac ? '.' + inv : '');
  pasos.push(OC.paso('Verificación', 'Convertir de vuelta a la base original', `Dividiendo ${ent} entre ${r}${x.frac ? ` y multiplicando la fracción por ${r}` : ''} se recuperan los dígitos.`,
    OC.b.lineas([{ t: `${N.aprox(valor)}₁₀ → ${vuelta}${N.sub(r)} ✓`, ok: vuelta === x.texto }]),
    OC.b.enlace('1B', 'Ver la conversión inversa paso a paso →', { num: dec.exacto ? dec.t : N.decimal(valor, 10).t.replace('…', ''), base: String(r), prec: String(Math.max(6, x.frac.length)) })));
  return {
    respuesta: { lineas: [`${x.texto}${N.sub(r)} = ${N.aprox(valor)}₁₀`], chips: [`Base ${r}`, dec.exacto ? 'Decimal exacto' : `Decimal periódico: ${ent} + ${N.exacto(res)}`] },
    pasos, valor: { decimal: dec.exacto ? dec.t : N.decimal(valor, 10).t, fraccion: valor }
  };
};
