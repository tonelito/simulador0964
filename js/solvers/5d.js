/* 5.D Quine-McCluskey */
OC.solvers['5D'] = function (d) {
  const B = OC.bool, M = OC.min, b = OC.b, P = OC.paso, f = B.leerFuncion(d.mins, OC.karnaugh.letras(d.juego, +d.n || 4), d.dc, 'mins', 'dc'), { vars, n } = f, F = B.fn(vars);
  if (n < 2 || n > 5) OC.num.error('El método tabular se muestra para 2 a 5 variables.', 'mins');
  if (!f.unos.length) OC.num.error('No hay minitérminos: la función es 0.', 'mins');
  const r = M.minimizar(n, f.unos, f.dc), pasos = [], bits = c => M.bitsDe(c, n), peso = c => M.pc(c.val), nom = c => c.celdas.map(i => i + (f.dc.includes(i) ? ' (X)' : '')).join(', ');
  const ord = l => [...l].sort((x, y) => peso(x) - peso(y) || x.val - y.val || x.mask - y.mask);
  r.niveles.forEach((l, k) => {
    const o = ord(l), filas = o.map((c, i) => [i && peso(o[i - 1]) === peso(c) ? '' : `${peso(c)} ${peso(c) === 1 ? 'uno' : 'unos'}`, nom(c), { t: bits(c), c: 'a' }, c.usado ? { t: '✓ se combina', chip: 'v' } : { t: 'Implicante primo', chip: 'n' }]);
    pasos.push(k === 0 ? P('Agrupar por peso', 'Peso = cantidad de unos del minitérmino', f.dc.length ? 'Los don’t care (X) también se incluyen aquí, para poder formar grupos más grandes.' : 'Se ordenan los minitérminos según cuántos unos tienen en binario.', b.tabla([{ t: 'Grupo', txt: 1 }, 'Minitérmino', { t: `Binario (${vars.join('')})`, tal: 1 }, 'Estado'], filas))
      : P(`Emparejar: grupos de ${2 ** k}`, 'Si difieren en 1 solo bit, ese bit pasa a «–»', 'Solo se comparan grupos de pesos vecinos con los guiones en la misma posición. Lo que no se combina es un implicante primo.', b.tabla([{ t: 'Grupo', txt: 1 }, 'Minitérminos', 'Binario', 'Estado'], filas)));
  });
  const x = r.todosPrimos.length - r.primos.length;
  pasos.push(P('Reunir los implicantes primos', 'PI = término que ya no se puede combinar', x ? `Se descarta${x > 1 ? 'n' : ''} ${x} que solo cubre${x > 1 ? 'n' : ''} don’t care.` : '', b.grupos(r.primos.map((c, i) => ({ t: `P${i + 1} · ${bits(c)}`, v: M.termino(c, vars), sub: `{${nom(c)}}`, color: i })))));
  const sel = r.soluciones[0], resto = f.unos.filter(m => !r.esenciales.some(i => r.primos[i].celdas.includes(m)));
  pasos.push(P('Tabla de cobertura', 'Columna con una sola × → implicante esencial', 'Filas: implicantes primos. Columnas: solo los minitérminos reales (las X se excluyen). ⊗ marca los que cubre un único implicante.',
    b.tabla(['PI', { t: 'Término', tal: 1 }, ...f.unos.map(m => ({ t: 'm' + m, num: 1, tal: 1 })), 'Estado'], r.primos.map((c, i) => ({ hl: sel.includes(i), celdas: ['P' + (i + 1), M.termino(c, vars), ...f.unos.map(m => !c.celdas.includes(m) ? '' : r.solo[i].includes(m) ? { t: '⊗', c: 'a', fuerte: 1 } : '×'), r.esenciales.includes(i) ? { t: 'EPI', chip: 'v' } : sel.includes(i) ? { t: 'Elegido', chip: 'n' } : { t: 'Se omite', chip: 'g' }] }))),
    b.nota(!resto.length ? 'Los esenciales cubren todos los minitérminos.' : `${r.esenciales.length ? `Después de los esenciales (${r.esenciales.map(i => 'P' + (i + 1)).join(', ')}) ` : 'No hay esenciales: '}falta${resto.length > 1 ? 'n' : ''} ${resto.map(m => 'm' + m).join(', ')}; se cubre${resto.length > 1 ? 'n' : ''} con ${sel.filter(i => !r.esenciales.includes(i)).map(i => `P${i + 1} (${M.termino(r.primos[i], vars)})`).join(' y ')}, la opción con menos términos y literales.`)));
  const sols = r.soluciones.map(s => M.sop(s.map(i => r.primos[i]), vars)), cubos = sel.map(i => r.primos[i]), u = B.unos(M.astSop(cubos, vars), vars);
  pasos.push(P('Expresión mínima', 'Suma de los implicantes elegidos', '', b.destacado(`${F} = ${sols[0]}`), sols.length > 1 && b.lineas([`Hay ${sols.length} soluciones mínimas equivalentes:`, ...sols.slice(0, 8).map(s => `${F} = ${s}`)])));
  pasos.push(P('Verificación', 'Cubre todos los minitérminos y ningún cero', '', b.lineas([{ t: `${sols[0]} vale 1 en ${B.sigma(u.filter(i => !f.dc.includes(i)))}${f.dc.length ? ' (sin contar las X)' : ''} ✓`, ok: f.unos.every(i => u.includes(i)) && f.ceros.every(i => !u.includes(i)) }]),
    b.enlace(n === 5 ? '5C' : '5B', 'Comparar con el Mapa de Karnaugh →', { mins: d.mins, dc: d.dc, n: String(n), juego: d.juego, forma: 'SOP' })));
  return { respuesta: { lineas: [`${F} = ${sols[0]}`], chips: [`${r.primos.length} implicantes primos`, `${r.esenciales.length} esenciales`, `${M.literales(cubos, n)} literales`, ...(sols.length > 1 ? [`${sols.length} soluciones mínimas`] : [])] }, pasos, valor: { sols, pis: r.primos.map(c => M.termino(c, vars)), epi: r.esenciales.map(i => M.termino(r.primos[i], vars)) } };
};
