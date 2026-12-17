/* 5.A Formas canónicas Σm / ΠM */
OC.solvers['5A'] = function (d) {
  const B = OC.bool, M = OC.min, b = OC.b, P = OC.paso, vs = String(d.vars || '').split(/[,\s]+/).filter(Boolean);
  if (!vs.length || vs.length > 5 || vs.some(v => !/^[A-Za-z]\d*$/.test(v)) || new Set(vs).size < vs.length) OC.num.error('Escribe de 1 a 5 variables distintas separadas por coma, por ejemplo A, B, C.', 'vars');
  const f = B.leerFuncion(d.fun, vs, '', 'fun'), { vars, n, unos: on, ceros: off } = f, F = B.fn(vars);
  if (f.dc.length) OC.num.error('Las formas canónicas no usan don’t care; para eso usa el Mapa K.', 'fun');
  const bin = i => OC.num.bin(i, n), S = on.map(i => B.minitermino(i, vars)).join(' + '), Pm = off.map(i => `(${B.maxitermino(i, vars)})`).join(''), pasos = [];
  pasos.push(f.origen === 'expr' ? P('Tabla de verdad de respaldo', 'n variables → 2ⁿ filas', `Se evalúa ${F} en cada combinación, con una columna por subexpresión.`, OC.tablaVerdad(f.ast, vars, F).bloque)
    : P('Tabla de verdad', f.origen === 'pi' ? 'ΠM lista las filas donde la función vale 0' : 'Σm lista las filas donde la función vale 1', '', b.tabla(['#', ...vars, F].map(t => ({ t, num: 1, tal: 1 })), [...Array(1 << n).keys()].map(i => ({ hl: on.includes(i), celdas: [{ t: String(i), c: 'g' }, ...bin(i), { t: on.includes(i) ? '1' : '0', c: on.includes(i) ? 'a' : '', fuerte: 1 }] })))));
  if (on.length) pasos.push(P(`Minitérminos: filas con ${F} = 1`, 'SOP: variable en 0 → negada, en 1 → normal', '', b.grupos(on.map(i => ({ t: `m${B.ind(i)} · ${bin(i)}`, v: B.minitermino(i, vars, '·') }))), b.lineas([`${F} = ${B.sigma(on)}`, `${F} = ${S}`])));
  if (off.length) pasos.push(P(`Maxitérminos: filas con ${F} = 0`, 'POS: variable en 1 → negada, en 0 → normal', 'Son los índices que faltan en Σm.', b.grupos(off.map(i => ({ t: `M${B.ind(i)} · ${bin(i)}`, v: `(${B.maxitermino(i, vars)})` }))), b.lineas([`${F} = ${B.pi(off)}`, `${F} = ${Pm}`])));
  pasos.push(P(`Complemento ${F}'`, "F' intercambia los índices: Σm ↔ ΠM", '', b.lineas([`${F}' = ${B.sigma(off)} = ${B.pi(on)}`])));
  pasos.push(P('Verificación', 'Σm y ΠM se reparten todos los índices', '', b.lineas([{ t: `${on.length} minitérminos + ${off.length} maxitérminos = ${1 << n} = 2${OC.num.sup(n)} ✓`, ok: on.length + off.length === 1 << n }, `Forma mínima: ${F} = ${M.sop(M.mejor(n, on), vars)}`]),
    n >= 2 && on.length > 0 && b.enlace(n === 5 ? '5C' : '5B', 'Simplificar con Mapa de Karnaugh →', { mins: f.origen === 'expr' ? d.fun : `${F}(${vars.join(',')}) = ${B.sigma(on)}`, dc: '' })));
  return { respuesta: { lineas: [`${F} = ${B.sigma(on)} = ${B.pi(off)}`], chips: [`${n} variables`, `${on.length} minitérminos`, `${off.length} maxitérminos`] }, pasos, valor: { on, off } };
};
