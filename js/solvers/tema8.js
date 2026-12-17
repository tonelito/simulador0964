/* Tema 8 · Realimentación y latches (Día 9) */
(function () {
  const S = OC.solvers, b = OC.b, P = OC.paso, Q = OC.sec, N = OC.num;
  const ACC = { set: 'Set', reset: 'Reset', hold: 'Hold', opaco: 'Hold (EN = 0)', prohibido: 'PROHIBIDO', carrera: 'CARRERA', incierto: 'Sigue incierto' };
  const CH = { set: 'a', reset: 'n', hold: 'g', opaco: 'g', prohibido: 'r', carrera: 'r', incierto: 'r' };
  const t = i => 't' + N.sub(i), tramo = i => `${t(i)}–${t(i + 1)}`, col = l => l.map(x => ({ t: x, num: 1, tal: 1 }));
  const zonas = f => f.map((x, i) => ({ de: i, a: i + 1, c: x.k === 'prohibido' ? 'r' : x.k === 'carrera' || x.k === 'incierto' ? 'n' : '' })).filter(z => z.c);
  const sec = (n, s) => `${n}${s.length > 10 ? ':\n' : ' = '}${[...s].join(' ')}`;
  const q = f => f.map(x => x.q).join(''), qn = f => f.map(x => x.qn).join('');
  const tabla = (ids, s, f) => b.tabla([{ t: 'Tramo', tal: 1 }, ...col(ids.map(Q.nombre)), { t: 'Acción' }, ...col(['Q', "Q'"])], f.map((x, i) => ({ hl: i > 0 && x.q !== f[i - 1].q, celdas: [tramo(i), ...ids.map(k => s[k][i]), { t: ACC[x.k], chip: CH[x.k] }, { t: x.q, c: 'a', fuerte: 1 }, x.qn] })));
  const onda = (ids, s, f) => b.onda({ senales: [...ids.map(k => ({ n: Q.nombre(k), v: s[k] })), { n: 'Q', v: q(f), c: 'v' }, { n: "Q'", v: qn(f), c: 'g' }], zonas: zonas(f) });
  const leyenda = f => zonas(f).length > 0 && b.nota('Rojo: estado prohibido. Naranja: carrera; la línea a media altura significa que el valor no se puede predecir.');
  const carreras = f => f.map((x, i) => x.k === 'carrera' ? i : -1).filter(i => i >= 0), prohib = f => f.map((x, i) => x.k === 'prohibido' ? i : -1).filter(i => i >= 0);
  const chips = f => { const c = carreras(f), p = prohib(f); return [p.length ? `Prohibido en ${p.map(tramo).join(', ')}` : 'Sin estado prohibido', ...(c.length ? [`Carrera en ${c.map(t).join(', ')}`] : [])]; };
  /* comprobación con las ecuaciones de las compuertas cruzadas, iterando hasta que se estabilizan */
  function cruzadas(nand, s, r, ini) { let [a, c] = ini; const g = nand ? (x, y) => +!(x && y) : (x, y) => +!(x || y); for (let k = 0; k < 6; k++) { a = nand ? g(s, c) : g(r, c); c = nand ? g(r, a) : g(s, a); } return `${a}${c}`; }
  const revisa = (nand, s, r, f, q0) => f.every((x, i) => x.q === '?' || cruzadas(nand, +s[i], +r[i], i ? [+f[i - 1].q || 0, +f[i - 1].qn || 0] : [+q0, 1 - q0]) === x.q + x.qn || (i > 0 && f[i - 1].q === '?'));
  const resp = (f, extra = []) => ({ lineas: [sec('Q', q(f)), sec("Q'", qn(f))], chips: [`${f.length} tramos`, ...extra, ...chips(f)], alerta: prohib(f).length > 0 });
  const pasoCarrera = f => carreras(f).length > 0 && P('Explicar la carrera', 'Prohibido → Hold: gana la compuerta más rápida', `En ${carreras(f).map(t).join(' y ')} las dos órdenes se retiran a la vez. Ambas compuertas intentan cambiar al mismo tiempo y el valor final depende de diferencias mínimas de t~pd~.`, b.nota('El problema no es que Q = Q\' dure un momento, sino que al soltar las entradas el bit guardado es impredecible. Solo un Set o un Reset posterior lo vuelve a definir.'));

  /* 8.A Latch SR */
  S['8A'] = function (d) {
    const nand = d.tipo === 'nand', ids = nand ? ['Sn', 'Rn'] : ['S', 'R'], s = Q.senales(d, ids), f = Q.latch({ S: s[ids[0]], R: s[ids[1]], activo: nand ? '0' : '1', prohibido: nand ? '1' : '0', q0: d.q0 });
    return {
      respuesta: resp(f, [nand ? 'NAND: activo en bajo' : 'NOR: activo en alto']),
      pasos: [
        P('Recordar la tabla de operación', nand ? "NAND: un 0 en la entrada fuerza la salida a 1" : 'NOR: un 1 en la entrada fuerza la salida a 0', nand ? "Q = (S'·Q')' y Q' = (R'·Q)'. El reposo es 1, 1." : "Q = (R + Q')' y Q' = (S + Q)'. El reposo es 0, 0.",
          b.tabla([...col(ids.map(Q.nombre)), ...col(['Q(t+1)', "Q'(t+1)"]), { t: 'Acción' }], nand ? [['1', '1', 'Q(t)', "Q'(t)", 'Hold'], ['0', '1', '1', '0', 'Set'], ['1', '0', '0', '1', 'Reset'], ['0', '0', '1', '1', { t: 'Prohibido', chip: 'r' }]] : [['0', '0', 'Q(t)', "Q'(t)", 'Hold'], ['1', '0', '1', '0', 'Set'], ['0', '1', '0', '1', 'Reset'], ['1', '1', '0', '0', { t: 'Prohibido', chip: 'r' }]]), b.nota("Ecuación característica: Q(t+1) = S + R'·Q, con S·R = 0.")),
        P('Evaluar tramo por tramo', 'Hold conserva el valor anterior', `Se parte de Q = ${d.q0}. Las filas resaltadas son los cambios de Q.`, tabla(ids, s, f)),
        P('Trazar el cronograma', 'Q cambia en cuanto cambian las entradas', '', onda(ids, s, f), leyenda(f)),
        pasoCarrera(f),
        P('Verificación', 'Resolver las dos compuertas cruzadas', 'Se sustituyen los valores en las ecuaciones de las compuertas hasta que el lazo se estabiliza.', b.lineas([{ t: 'Cada tramo definido cumple ambas ecuaciones ✓', ok: revisa(nand, s[ids[0]], s[ids[1]], f, d.q0) }])),
      ].filter(Boolean), valor: { q: q(f), qn: qn(f), carreras: carreras(f) }
    };
  };

  /* 8.B Gated SR */
  S['8B'] = function (d) {
    const ids = ['EN', 'S', 'R'], s = Q.senales(d, ids), f = Q.latch({ S: s.S, R: s.R, en: s.EN, prohibido: '1', q0: d.q0 }), ds = [...s.S].map((x, i) => +!(+x & +s.EN[i])).join(''), dr = [...s.R].map((x, i) => +!(+x & +s.EN[i])).join('');
    return {
      respuesta: resp(f),
      pasos: [
        P('Recordar la tabla de operación', 'EN = 1 transparente · EN = 0 opaco', "Dos NAND de paso calculan S' = (S·EN)' y R' = (R·EN)'. Con EN = 0 ambas dan 1 y el núcleo queda en Hold.", b.tabla([...col(['EN', 'S', 'R', 'Q(t+1)']), { t: 'Acción' }], [['0', 'X', 'X', 'Q(t)', 'Opaco: Hold'], ['1', '0', '0', 'Q(t)', 'Hold'], ['1', '0', '1', '0', 'Reset'], ['1', '1', '0', '1', 'Set'], ['1', '1', '1', '1 / 1', { t: 'Prohibido', chip: 'r' }]])),
        P('Evaluar tramo por tramo', 'Si EN = 0, ignorar S y R', `Se parte de Q = ${d.q0}.`, tabla(ids, s, f)),
        P('Trazar el cronograma', 'Sensible por nivel: mientras EN = 1, todo cambio pasa a Q', '', onda(ids, s, f), leyenda(f)),
        pasoCarrera(f),
        P('Verificación', "Núcleo NAND con S' y R' internas", '', b.lineas([`S' = ${[...ds].join(' ')}`, `R' = ${[...dr].join(' ')}`, { t: 'Cada tramo definido cumple las ecuaciones del núcleo ✓', ok: revisa(true, ds, dr, f, d.q0) }])),
      ].filter(Boolean), valor: { q: q(f), carreras: carreras(f) }
    };
  };

  /* 8.C Latch D */
  S['8C'] = function (d) {
    const ids = ['EN', 'D'], s = Q.senales(d, ids), f = Q.latch({ S: s.D, R: N.invertir(s.D), en: s.EN, prohibido: '1', q0: d.q0 });
    return {
      respuesta: { lineas: [sec('Q', q(f))], chips: [`${f.length} tramos`, 'S·R = D·D\' = 0', 'Nunca hay estado prohibido'] },
      pasos: [
        P('Derivar el Latch D', "S = D y R = D'", 'Un inversor entre S y R deja una sola entrada de dato.', b.algebra([{ e: "S·R = D·D'", ley: 'sustitución' }, { e: 'S·R = 0', ley: 'complemento' }, { e: "Q(t+1) = S + R'·Q", ley: 'ecuación del SR' }, { e: "Q(t+1) = D + (D')'·Q = D + D·Q", ley: 'sustitución, doble negación' }, { e: 'Q(t+1) = D', ley: 'absorción' }]), b.nota("Con S·R = 0 siempre, las combinaciones 1, 1 y 0, 0 no pueden aparecer mientras EN = 1.")),
        P('Tabla de verdad completa', 'EN = 1 copia D · EN = 0 guarda Q', "NAND de paso: S' = (D·EN)' y R' = (D'·EN)'. Núcleo: Q = (S'·Q')' y Q' = (R'·Q)'.", b.tabla([...col(['EN', 'D', 'Q(t)', "S'", "R'", 'Q(t+1)']), { t: 'Acción' }], [...Array(8).keys()].map(i => { const [e, x, y] = [...N.bin(i, 3)].map(Number), a = 1 - (x & e), c = 1 - ((1 - x) & e); return [e, x, y, a, c].map(String).concat({ t: String(e ? x : y), c: 'a', fuerte: 1 }, e ? x ? 'Carga 1' : 'Carga 0' : 'Retiene'); }))),
        P('Evaluar tramo por tramo', 'Mirar primero EN', `Se parte de Q = ${d.q0}.`, tabla(ids, s, f)),
        P('Trazar el cronograma', 'Mientras EN = 1, Q sigue a D', '', onda(ids, s, f)),
        P('Verificación', "Q = EN·D + EN'·Q anterior", '', b.lineas([{ t: 'La ecuación se cumple en todos los tramos ✓', ok: f.every((x, i) => x.q === (s.EN[i] === '1' ? s.D[i] : i ? f[i - 1].q : d.q0)) }])),
      ], valor: { q: q(f) }
    };
  };

  /* 8.D Antirrebote */
  S['8D'] = function (d) {
    const ids = ['Sn', 'Rn'], s = Q.senales(d, ids), mal = [...s.Sn].findIndex((x, i) => x === '0' && s.Rn[i] === '0'); if (mal >= 0) N.error(`En el tramo ${mal + 1} el polo tocaría A y B a la vez, y eso no ocurre en un interruptor SPDT. Deja al menos una en 1.`, 'ondas');
    const f = Q.latch({ S: s.Sn, R: s.Rn, activo: '0', prohibido: '1', q0: d.q0 }), baj = v => [...v].filter((x, i) => i ? v[i - 1] === '1' && x === '0' : x === '0').length, sub = [...q(f)].filter((x, i) => x === '1' && (i ? f[i - 1].q : d.q0) === '0').length, p = baj(s.Sn);
    return {
      respuesta: { lineas: [sec('Q', q(f))], chips: [`Contacto A: ${p} ${p === 1 ? 'pulso' : 'pulsos'}`, `Q: ${sub} ${sub === 1 ? 'flanco' : 'flancos'} de subida`] },
      pasos: [
        P('Armar el circuito', 'SPDT + dos pull-up + latch NAND (74LS279)', "El polo común va a GND. Cada contacto va a Vcc con una resistencia de 10 kΩ: en el aire la línea vale 1 y al tocar el contacto vale 0.", b.flujo([{ t: 'SPDT', l: ['común → GND', 'contactos A y B'] }, { t: 'Pull-up', l: ['2 × 10 kΩ a +5 V'] }, { t: "Latch S'R'", l: ["A → S'", "B → R'"], c: 'a' }, { t: 'Q', l: ['pulso limpio'] }])),
        P('Evaluar el rebote', "S' = 0 pone Q en 1 · en el aire (1, 1) el latch conserva", 'El primer contacto ya fija Q. Los rebotes siguientes solo alternan entre Set y Hold, y ninguno cambia Q.', tabla(ids, s, f)),
        P('Trazar el cronograma', 'Muchos pulsos en A, uno solo en Q', 'Los rebotes duran de 5 a 20 ms; Q ya quedó fija desde el primer toque.', onda(ids, s, f)),
        P('Explicar por qué no falla', 'El polo nunca toca A y B a la vez', '', b.nota("Por eso S' = 0 y R' = 0 jamás ocurren juntas y no hay estado prohibido. Para que Q regrese a 0, el polo tiene que llegar hasta el contacto B.")),
        P('Verificación', 'Contar los flancos', '', b.lineas([`El contacto A baja ${p} ${p === 1 ? 'vez' : 'veces'}: sin el latch, un contador sumaría ${p}.`, { t: `Q sube ${sub} ${sub === 1 ? 'vez' : 'veces'} ✓`, ok: sub <= Math.max(p, 1) }])),
      ], valor: { q: q(f), p, sub }
    };
  };
})();
