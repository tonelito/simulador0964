/* 5.C Mapa K de 5 variables (la lógica está en nucleo/karnaugh.js) */
OC.solvers['5C'] = function (d) {
  const f = OC.bool.leerFuncion(d.mins, OC.karnaugh.letras(d.juego, 5), d.dc, 'mins', 'dc');
  if (f.n !== 5) OC.num.error(`La función tiene ${f.n} variables; esta pantalla es para 5.`, 'mins');
  return OC.karnaugh.resolver(f, d.forma || 'SOP');
};
