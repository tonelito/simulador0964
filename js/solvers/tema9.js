/* Tema 9 · Flip-flops y diagramas de tiempo (Día 10) */
(function () {
  const S = OC.solvers, b = OC.b, P = OC.paso, Q = OC.sec, N = OC.num, B = OC.bool, X = OC.msi;
  const t = i => 't' + N.sub(i), col = l => l.map(x => ({ t: x, num: 1, tal: 1 })), esp = s => [...s].join(' ');
  const MODO = { Hold: 'g', Reset: 'n', Set: 'a', Toggle: 'v' };
  const flechas = (c, sube) => [...c].map((_, i) => i).filter(i => Q.esFlanco(c, i, sube));

  /* 9.A Cronograma de flip-flop */
  S['9A'] = function (d) {
    const tipo = d.ff, F = Q.FF[tipo], sube = d.flanco === 'sube', porFl = d.modo === 'flancos', fl = sube ? '↑' : '↓';
    let s = Q.senales(d, porFl ? F.ent : ['CLK', 'PRE', 'CLR', ...F.ent]);
    if (porFl) {                                                            // un valor por flanco → dos tramos por ciclo
      const k = s.n, e = Object.fromEntries(F.ent.map(x => [x, [...s[x]].map(v => v + v).join('')]));
      s = { ...e, CLK: (sube ? '01' : '10').repeat(k), n: 2 * k };
    }
    const f = Q.flipflop({ tipo, s, sube, q0: d.q0 }), q = f.map(x => x.q).join(''), act = flechas(s.CLK, sube), asin = !porFl && (s.PRE + s.CLR).includes('0');
    if (!act.length && !asin) N.error(`El reloj no tiene ningún flanco de ${sube ? 'subida' : 'bajada'}.`, 'ondas');
    const EV = { preset: ["PRE'\u00a0=\u00a00", 'Preset: Q = 1 sin esperar al reloj', 'r'], clear: ["CLR'\u00a0=\u00a00", 'Clear: Q = 0 sin esperar al reloj', 'r'], prohibido: ["PRE' = CLR' = 0", 'PROHIBIDO', 'r'], carrera: ['Ambas se sueltan', 'CARRERA', 'r'] };
    const ev = [];
    f.forEach((x, i) => {
      if (x.k === 'flanco') { const m = F.modo(x.e); ev.push([t(i), `CLK\u00a0${fl}`, ...F.ent.map(k => x.e[k]), { t: m, chip: MODO[m] }, x.ant, { t: x.q, c: 'a', fuerte: 1 }]); }
      else if (EV[x.k] && (i === 0 || f[i - 1].k !== x.k)) ev.push([t(i), EV[x.k][0], ...F.ent.map(() => '–'), { t: EV[x.k][1], chip: EV[x.k][2] }, x.ant, { t: x.q, c: 'a', fuerte: 1 }]);
      else if (x.fl) ev.push([t(i), `CLK\u00a0${fl}`, ...F.ent.map(() => '–'), { t: 'Ignorado: manda la asíncrona', chip: 'g' }, x.ant, { t: x.q, c: 'a', fuerte: 1 }]);
    });
    const tras = act.map(i => f[i].q), etq = f.map((x, i) => x.k === 'flanco' ? { de: i, t: F.modo(x.e) } : null).filter(Boolean), ult = s.n - 1;
    return {
      respuesta: { lineas: [`Q tras cada flanco ${fl}:\n${tras.join(' ') || 'sin flancos'}`, ...(asin ? [`Q por tramo:\n${esp(q)}`] : [])], chips: [`Flip-flop ${tipo}`, `Flanco de ${sube ? 'subida' : 'bajada'}`, `${act.length} flancos activos`, `Q inicial = ${d.q0}`, `Q final = ${f[ult].q}`], alerta: f.some(x => x.k === 'prohibido') },
      pasos: [
        P('Identificar el flanco activo', sube ? 'Triángulo solo = ↑ (0 → 1)' : 'Burbuja y triángulo = ↓ (1 → 0)', `Antes de trazar Q, marca una línea guía en cada flanco de ${sube ? 'subida' : 'bajada'}. Fuera de esas líneas Q no cambia por el reloj.`, b.lineas([`Flancos activos: ${act.map(t).join(', ') || 'ninguno'}`])),
        P(`Recordar la tabla del flip-flop ${tipo}`, F.ec, '', b.tabla([...col([...F.ent, 'Q(t+1)']), { t: 'Modo' }], F.tabla.map(r => [...r.slice(0, -1), { t: r[r.length - 1], chip: MODO[r[r.length - 1]] }])), !porFl && b.nota("PRE' y CLR' son activas en bajo y tienen prioridad absoluta: actúan en cualquier instante.")),
        P('Evaluar cada evento', 'En el flanco se lee el valor justo antes', 'Si una entrada cambia en el mismo instante del flanco, cuenta el valor que tenía antes (t~su~).', b.tabla([{ t: 'Instante', tal: 1 }, { t: 'Evento', tal: 1 }, ...col(F.ent), { t: 'Acción' }, ...col(['Q antes', 'Q después'])], ev)),
        P('Trazar el cronograma', 'Q solo cambia en los flancos activos' + (porFl ? '' : " o con PRE'/CLR'"), '', b.onda({ senales: [{ n: 'CLK', v: s.CLK, fl }, ...(porFl ? [] : [{ n: "PRE'", v: s.PRE, c: 'r' }, { n: "CLR'", v: s.CLR, c: 'r' }]), ...F.ent.map(k => ({ n: k, v: s[k], c: 'a' })), { n: 'Q', v: q, c: 'v' }, { n: "Q'", v: f.map(x => x.qn).join(''), c: 'g' }], lineas: act, etiquetas: etq })),
        P('Verificación', F.ec, 'Se sustituye en la ecuación característica en cada flanco.', b.lineas(f.map((x, i) => {
          if (x.k !== 'flanco' || x.ant === '?') return null; const a = +x.ant, { J, K, T, D } = x.e;
          const r = tipo === 'D' ? +D : tipo === 'T' ? +T ^ a : (+J & (1 - a)) | ((1 - K) & a), tx = tipo === 'D' ? `D = ${D}` : tipo === 'T' ? `${T} ⊕ ${a}` : `${J}·${1 - a} + ${1 - K}·${a}`;
          return { t: `${t(i)}: Q = ${tx}${tipo === 'D' ? '' : ` = ${r}`} ✓`, ok: String(r) === x.q };
        }).filter(Boolean).concat(asin ? ["En los tramos con PRE' o CLR' en 0, Q queda forzada."] : []))),
      ], valor: { q, tras: tras.join('') }
    };
  };

  /* 9.B Latch D contra flip-flop D */
  S['9B'] = function (d) {
    const s = Q.senales(d, ['CLK', 'D']), sube = d.flanco !== 'baja', f = Q.flipflop({ tipo: 'D', s, sube, q0: d.q0 }), l = Q.latch({ S: s.D, R: N.invertir(s.D), en: s.CLK, q0: d.q0 }), qf = f.map(x => x.q).join(''), ql = l.map(x => x.q).join(''), act = flechas(s.CLK, sube);
    const dif = [...qf].map((x, i) => x !== ql[i] ? i : -1).filter(i => i >= 0), gr = []; dif.forEach(i => { const u = gr[gr.length - 1]; if (u && u.a === i) u.a++; else gr.push({ de: i, a: i + 1, c: 'n' }); });
    return {
      respuesta: { lineas: [`Q latch:\n${esp(ql)}`, `Q flip-flop:\n${esp(qf)}`], chips: [dif.length ? `Difieren en ${gr.map(g => `${t(g.de)}–${t(g.a)}`).join(', ')}` : 'No difieren con estos datos', `${act.length} flancos ${sube ? '↑' : '↓'}`] },
      pasos: [
        P('Separar los dos comportamientos', 'Latch: por nivel · Flip-flop: por flanco', 'El latch es una ventana abierta mientras CLK = 1. El flip-flop es una foto: solo mira D en el instante del flanco.', b.tabla([{ t: 'CLK' }, { t: 'Latch D', txt: 1 }, { t: 'Flip-flop D', txt: 1 }], [['Nivel 1', 'Q sigue a D', 'Q no cambia'], ['Nivel 0', 'Q se conserva', 'Q no cambia'], [sube ? '↑' : '↓', sube ? 'Se abre' : 'Se cierra y guarda', 'Q = D']])),
        P('Evaluar el latch', 'Q = D mientras CLK = 1', '', b.tabla([{ t: 'Tramo', tal: 1 }, ...col(['CLK', 'D', 'Q latch']), { t: 'Estado' }], l.map((x, i) => ({ hl: i > 0 && x.q !== l[i - 1].q, celdas: [`${t(i)}–${t(i + 1)}`, s.CLK[i], s.D[i], { t: x.q, c: 'a', fuerte: 1 }, s.CLK[i] === '1' ? { t: 'Transparente', chip: 'a' } : { t: 'Retiene', chip: 'g' }] })))),
        P('Evaluar el flip-flop', 'Q = D justo antes del flanco', '', b.tabla(col(['Flanco', 'D', 'Q flip-flop']), act.map(i => [t(i), s.D[i - 1], { t: qf[i], c: 'a', fuerte: 1 }]))),
        P('Trazar los cronogramas en paralelo', 'Las zonas naranjas son las diferencias', '', b.onda({ senales: [{ n: 'CLK', v: s.CLK, fl: sube ? '↑' : '↓' }, { n: 'D', v: s.D, c: 'a' }, { n: 'Q latch', v: ql, c: 'n' }, { n: 'Q FF', v: qf, c: 'v' }], lineas: act, zonas: gr }), dif.length > 0 && b.nota('El latch deja pasar los cambios de D que ocurren con CLK = 1; el flip-flop los ignora hasta el siguiente flanco.')),
        P('Verificación', 'El flip-flop solo cambia en sus flancos', '', b.lineas([{ t: `Cambios de Q FF: ${[...qf].map((x, i) => i && x !== qf[i - 1] ? t(i) : '').filter(Boolean).join(', ') || 'ninguno'} · todos en flancos activos ✓`, ok: [...qf].every((x, i) => !i || x === qf[i - 1] || act.includes(i)) }])),
      ], valor: { ql, qf, dif }
    };
  };

  /* 9.C Divisor de frecuencia */
  const red = x => { const e = N.decimal(x, 6); return e.exacto ? e.t : '≈ ' + (Number(x.n * 1000000n / x.d) / 1e6).toFixed(2); };
  S['9C'] = function (d) {
    const n = N.entero(d.k, 1, 10, 'La cantidad de flip-flops', 'k'), f = N.valor(N.leer(d.f, 10, 'f')); if (f.n === 0n) N.error('La frecuencia debe ser mayor que 0.', 'f');
    const sube = d.flanco === 'sube', fr = i => N.fr(f.n, f.d * 2n ** BigInt(i)), m = Math.min(n, 4), cic = 2 ** m, CLK = (sube ? '01' : '10').repeat(cic) + (sube ? '0' : '1'), ondas = []; let ent = CLK;
    for (let i = 0; i < m; i++) { const r = Q.flipflop({ tipo: 'T', s: { n: CLK.length, T: '1'.repeat(CLK.length), CLK: ent }, sube }).map(x => x.q).join(''); ondas.push(r); ent = r; }
    const u = d.u;
    return {
      respuesta: { lineas: [`f(Q${N.sub(n - 1)}) = ${red(fr(n))} ${u}`], chips: [`${n} flip-flops T con T = 1`, `Divide entre 2${N.sup(n)} = ${2 ** n}`] },
      pasos: [
        P('Dividir con un flip-flop T', 'T = 1 → Toggle en cada flanco → f/2', 'Q necesita dos flancos activos para completar un ciclo: uno para subir y otro para bajar.', b.lineas(["Q(t+1) = 1 ⊕ Q = Q'"])),
        P('Encadenar las etapas', 'La salida Q de cada uno es el reloj del siguiente', `Cada flip-flop divide otra vez entre 2: con ${n} se divide entre 2${N.sup(n)}.`, b.tabla([{ t: 'Salida', tal: 1 }, 'Cálculo', 'Frecuencia'], [['CLK', '—', `${red(f)} ${u}`], ...[...Array(n).keys()].map(i => ({ hl: i === n - 1, celdas: ['Q' + N.sub(i), `${red(f)} ÷ ${2 ** (i + 1)}`, { t: `${red(fr(i + 1))} ${u}`, c: 'a', fuerte: 1 }] }))])),
        P('Trazar el cronograma', `Cada Q cambia en el flanco ${sube ? '↑' : '↓'} de la señal anterior`, `Todas las salidas parten de 0.${n > 4 ? ' Se dibujan las primeras 4.' : ''}`, b.onda({ senales: [{ n: 'CLK', v: CLK, fl: sube ? '↑' : '↓' }, ...ondas.map((v, i) => ({ n: 'Q' + i, v, c: ['a', 'n', 'v', 'r'][i] }))], lineas: flechas(CLK, sube) }), b.nota(sube ? 'Con flanco de subida la cadena cuenta hacia abajo (111, 110, …); la frecuencia es la misma.' : `Leído como Q${m - 1}…Q0, el circuito cuenta 0, 1, 2, … hasta ${cic - 1} y se repite.`)),
        P('Verificación', 'Período = 1 / f', '', b.lineas([{ t: `f(CLK) ÷ f(Q${n - 1}) = ${2 ** n} ✓`, ok: fr(n).n * 2n ** BigInt(n) * f.d === f.n * fr(n).d }, `Un ciclo de Q${n - 1} dura ${2 ** n} ciclos de CLK.`])),
      ], valor: { f: red(fr(n)), ondas }
    };
  };

  /* 9.D Frecuencia máxima */
  S['9D'] = function (d) {
    const L = (id) => N.valor(N.leer(d[id], 10, id)), tcq = L('tcq'), tsu = L('tsu'), th = L('th'), tpd = L('tpd'), k = N.entero(d.ng, 0, 100, 'La cantidad de compuertas', 'ng'), e = N.exacto;
    const tc = N.fr(tpd.n * BigInt(k), tpd.d), T = N.suma(N.suma(tcq, tc), tsu); if (T.n === 0n) N.error('La suma de los tiempos no puede ser 0.', 'tcq');
    const f = N.fr(1000n * T.d, T.n), corta = N.suma(tcq, tc), okh = corta.n * th.d >= th.n * corta.d;
    return {
      respuesta: { lineas: [`T~clk~ mín = ${e(T)} ns`, `f~máx~ ${N.decimal(f, 6).exacto ? '= ' : ''}${red(f)} MHz`], chips: [`t~comb~ = ${e(tc)} ns`, okh ? 'Hold: se cumple' : 'Hold: se viola'], alerta: !okh },
      pasos: [
        P('Sumar la ruta combinacional', 't~comb~ = compuertas en serie × t~pd~', 'Solo cuentan las compuertas en serie del camino más largo (ruta crítica).', b.lineas([`t~comb~ = ${k} × ${e(tpd)} ns = ${e(tc)} ns`])),
        P('Calcular el período mínimo', 'T~clk~ ≥ t~cq~ + t~comb~ + t~su~', 'El dato sale del primer flip-flop, cruza la lógica y debe estar quieto antes del siguiente flanco.', b.flujo([{ t: 'FF 1', l: [`t_cq = ${e(tcq)} ns`] }, { t: 'Lógica', l: [`t_comb = ${e(tc)} ns`] }, { t: 'FF 2', l: [`t_su = ${e(tsu)} ns`] }]), b.destacado(`T~clk~ mín = ${e(tcq)} + ${e(tc)} + ${e(tsu)} = ${e(T)} ns`)),
        P('Calcular la frecuencia máxima', 'f = 1 / T, y 1/ns = 1000 MHz', '', b.lineas([`f~máx~ = 1000 / ${e(T)} ${N.decimal(f, 6).exacto ? '= ' : ''}${red(f)} MHz`])),
        P('Revisar el tiempo de hold', 't~cq~ + t~comb~ ≥ t~h~', 't~h~ no entra en la frecuencia: se revisa aparte y no se arregla bajando el reloj.', b.lineas([{ t: `${e(corta)} ns ${okh ? '≥' : '<'} ${e(th)} ns ${okh ? '✓' : '✗ el dato cambia demasiado pronto'}`, ok: okh }]), b.nota('Aquí se usa la misma ruta. Si hay un camino más corto entre los flip-flops, revisa hold con ese.')),
        P('Verificación', 'f × T = 1', '', b.lineas([{ t: `${N.decimal(f, 6).exacto ? red(f) : `${f.n}/${f.d}`} MHz × ${e(T)} ns = 1000 ✓`, ok: f.n * T.n === 1000n * f.d * T.d }])),
      ], valor: { T: e(T), f: red(f), hold: okh }
    };
  };

  /* 9.E Conversión de flip-flops con tablas de excitación */
  S['9E'] = function (d) {
    const A = d.tengo, W = d.quiero, FA = Q.FF[A], FW = Q.FF[W]; if (A === W) N.error('Elige dos tipos distintos.', 'quiero');
    const vars = [...FW.ent, 'Q'], n = vars.length, filas = [...Array(1 << n).keys()].map(i => { const e = B.env(i, vars), s = Object.fromEntries(Object.entries(e).map(([k, v]) => [k, String(v)])), sig = FW.sig(s.Q, s); return { i, s, sig, ex: sig === '?' ? null : FA.exc(s.Q, sig) }; });
    const ms = FA.ent.map(x => X.mapa(x, vars, filas.filter(f => f.ex && f.ex[x] === '1').map(f => f.i), filas.filter(f => !f.ex || f.ex[x] === 'X').map(f => f.i)));
    const ok = filas.every(f => !f.ex || FA.sig(f.s.Q, Object.fromEntries(ms.map(m => [m.nombre, String(B.evaluar(m.ast, B.env(f.i, vars)))]))) === f.sig), tx = m => `${m.nombre} = ${m.expr}${m.xor ? ` = ${m.xor}` : ''}`;
    return {
      respuesta: { lineas: ms.map(tx), chips: [`Con un flip-flop ${A}`, `Se comporta como ${W}`] },
      pasos: [
        P(`Tabla de excitación del ${A}`, 'Qué entradas llevan Q(t) a Q(t+1)', 'La ecuación característica sirve para analizar; la tabla de excitación, para diseñar.', b.tabla([{ t: 'Q(t) → Q(t+1)', tal: 1 }, ...col(FA.ent)], ['00', '01', '10', '11'].map(p => [`${p[0]} → ${p[1]}`, ...FA.ent.map(x => FA.exc(p[0], p[1])[x])]))),
        P(`Comportamiento del ${W} y entradas necesarias`, FW.ec, `Para cada fila se busca Q(t+1) del ${W} y luego qué necesita el ${A} para lograrlo.${W === 'SR' ? ' S = R = 1 está prohibido: se toma como don’t care.' : ''}`, b.tabla([...col([...vars, 'Q(t+1)']), ...col(FA.ent)], filas.map(f => [...vars.map(v => f.s[v]), f.sig === '?' ? 'X' : f.sig, ...FA.ent.map(x => ({ t: f.ex ? f.ex[x] : 'X', c: 'a', fuerte: 1 }))]))),
        ...ms.map(m => P(`Simplificar ${m.nombre}`, 'Mapa K con las X como comodines', '', ...m.bloques)),
        P('Verificación', `El ${A} con esa lógica debe imitar al ${W}`, '', b.lineas([{ t: `Las ${filas.filter(f => f.ex).length} filas dan el Q(t+1) esperado ${ok ? '✓' : '✗'}`, ok }])),
      ], valor: { ec: ms.map(tx), ok }
    };
  };
})();
