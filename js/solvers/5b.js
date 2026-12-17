/* 5.B Mapa K de 2 a 4 variables (la lógica está en nucleo/karnaugh.js) */
OC.solvers['5B'] = function (d) {
  const f = OC.bool.leerFuncion(d.mins, OC.karnaugh.letras(d.juego, +d.n || 4), d.dc, 'mins', 'dc');
  if (f.n < 2 || f.n > 4) OC.num.error(`La función tiene ${f.n} ${f.n === 1 ? 'variable' : 'variables'}; aquí se resuelven de 2 a 4.${f.n === 5 ? ' Usa «Mapa K de 5 variables».' : ''}`, 'mins');
  return OC.karnaugh.resolver(f, d.forma || 'Ambas');
};
