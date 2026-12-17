/* Tema 10 · Diagramas de estado y FSM (Día 11) */
(function () {
  const S = OC.solvers, b = OC.b, P = OC.paso, Q = OC.sec, N = OC.num, B = OC.bool, X = OC.msi, col = l => l.map(x => ({ t: x, num: 1, tal: 1 }));
  const patron = (t, campo = 'pat', max = 7) => { const p = N.leerBits(t, campo, max); if (p.length < 2) N.error('La secuencia debe tener al menos 2 bits.', campo); return p; };
  const est = i => 'S' + i, cmpz = v => v ? { t: '1', c: 'v', fuerte: 1 } : '0';

  /* arcos agrupados: un solo arco si los dos valores de X llevan al mismo estado */
  function diagrama(nombres, tr, moore) {
    const m = new Map();
    for (const t of tr) { const k = t.de + '>' + t.a, e = moore ? t.x : `${t.x}/${t.z}`; if (!m.has(k)) m.set(k, { de: t.de, a: t.a, t: e, fin: !moore && !!t.z }); else { const o = m.get(k); o.t += ', ' + e; o.fin = o.fin || (!moore && !!t.z); } }
    return b.estados({ nodos: nombres.map((n, i) => ({ n, z: moore ? tr.find(t => t.de === i).z : null })), arcos: [...m.values()] });
  }
  const aTexto = (tr, total) => [...Array(total).keys()].map(k => { const [a, c] = tr.filter(t => t.de === k); return `${a.a}/${a.z} ${c.a}/${c.z}`; }).join(';');

  /* 10.A Detector de secuencia */
  S['10A'] = function (d) {
    const p = patron(d.pat), modelo = d.modelo, moore = modelo === 'Moore', sol = d.sol !== 'no', D = Q.detector(p, modelo, sol), ns = [...Array(D.total).keys()].map(est);
    const pref = k => k ? `«${p.slice(0, k)}»` : 'nada útil', prueba = p + p.slice(1) + '0' + p + '1' + p, r = Q.correr(D, prueba, modelo), esp = Q.buscar(prueba, p, sol), ok = r.z.join() === esp.join();
    const razon = t => { const halla = t.visto.endsWith(p) && (t.z && !moore || moore && t.a === D.m); return halla && !moore ? (t.a ? `¡Detectado! Se reutiliza ${pref(t.a)}` : '¡Detectado! Reinicia') : halla ? '¡Detectado!' : t.a > t.de ? `Avanza: ya lleva ${pref(t.a)}` : t.a === 0 ? 'No queda nada útil' : `Último tramo útil: ${pref(t.a)}`; };
    return {
      respuesta: { lineas: [`${modelo}: ${D.total} estados (${ns[0]} a ${ns[D.total - 1]})`, `${Q.bitsPara(D.total)} flip-flops en binario`], chips: [`Detecta «${p}»`, sol ? 'Con solapamiento' : 'Sin solapamiento', moore ? 'Z dentro del estado' : 'Z sobre la flecha'] },
      pasos: [
        P('Definir los estados', moore ? 'Moore: un estado por cada prefijo, más el de «detectado»' : 'Mealy: un estado por cada prefijo incompleto', 'Cada estado recuerda cuántos bits del patrón se han visto seguidos hasta ahora.', b.tabla([{ t: 'Estado', tal: 1 }, { t: 'Ya vio', txt: 1 }, ...(moore ? col(['Z']) : [])], ns.map((n, k) => [n + (k ? '' : ' (Reset)'), k ? `«${p.slice(0, k)}»${k === D.m ? ' completo' : ''}` : 'Nada todavía', ...(moore ? [cmpz(+(k === D.m))] : [])]))),
        P('Construir la tabla de transición', 'Volver al mayor prefijo que coincide con los últimos bits', sol ? 'Cuando un bit falla, no siempre se regresa a S0: se busca el final más largo de lo recibido que también sea inicio del patrón.' : 'Sin solapamiento, después de detectar se empieza de cero; los fallos intermedios sí reutilizan prefijos.',
          b.tabla([{ t: 'Estado', tal: 1 }, ...col(['X']), { t: 'Siguiente', tal: 1 }, ...col(['Z']), { t: 'Por qué', txt: 1 }], D.tr.map(t => ({ hl: moore ? t.a === D.m : !!t.z, celdas: [ns[t.de], t.x, { t: ns[t.a], c: 'a', fuerte: 1 }, cmpz(t.z), razon(t)] }))), b.nota(moore ? 'En Moore, Z es igual en las dos filas de un mismo estado.' : 'En Mealy, Z depende del estado y de la entrada.')),
        P('Dibujar el diagrama de estados', moore ? 'Notación: estado / Z dentro de la burbuja' : 'Notación: entrada / salida sobre la flecha', 'La flecha RST marca el estado inicial. No mezcles las dos notaciones.', diagrama(ns, D.tr, moore)),
        P('Revisar la completitud', '1 entrada binaria → 2 flechas por estado', '', b.lineas([{ t: `${D.total} estados × 2 = ${D.tr.length} transiciones ✓`, ok: D.tr.length === 2 * D.total }])),
        P('Verificación', 'Probar una cadena y buscar el patrón a mano', '', b.lineas([`X = ${[...prueba].join(' ')}`, `Z = ${r.z.join(' ')}`, { t: `El patrón aparece ${esp.filter(Boolean).length} veces y el autómata lo marca en los mismos lugares ${ok ? '✓' : '✗'}`, ok }]),
          b.enlace('10B', 'Comparar Moore y Mealy en el tiempo →', { pat: p, sol: d.sol }), b.enlace('10D', 'Obtener las ecuaciones de los flip-flops →', { M: String(D.total), modelo, tabla: aTexto(D.tr, D.total), nombres: '' })),
      ], valor: { total: D.total, tr: D.tr.map(t => [t.de, t.x, t.a, t.z].join('')), ok }
    };
  };

  /* 10.B Cronograma Moore y Mealy */
  S['10B'] = function (d) {
    const p = patron(d.pat), x = N.leerBits(d.x, 'x', 20), sol = d.sol !== 'no', mo = Q.detector(p, 'Moore', sol), me = Q.detector(p, 'Mealy', sol), a = Q.correr(mo, x, 'Moore'), c = Q.correr(me, x, 'Mealy'), n = x.length;
    const dob = v => v.map(z => `${z}${z}`).join(''), Zmo = [0, ...a.z], esp = Q.buscar(x, p, sol), ok = a.z.join() === esp.join() && c.z.join() === esp.join(), f = [...Array(n).keys()].map(i => 2 * i + 2);
    return {
      respuesta: { lineas: [`Mealy, en cada ciclo:\n${c.z.join(' ')}`, `Moore, tras cada flanco:\n${a.z.join(' ')}`], chips: [`Detecta «${p}»`, `${n} flancos ↑`, `Estados Moore: ${a.est.map(est).join(' ')}`, `Estados Mealy: ${c.est.map(est).join(' ')}`] },
      pasos: [
        P('Comparar los dos modelos', 'Moore: Z = λ(Q) · Mealy: Z = λ(Q, X)', '', b.tabla([{ t: '' }, { t: 'Moore', tal: 1, txt: 1 }, { t: 'Mealy', tal: 1, txt: 1 }], [['Estados', String(mo.total), String(me.total)], ['Z depende de', 'el estado', 'el estado y X'], ['Z cambia', 'tras el flanco', 'en cuanto cambia X'], ['Glitches de X', 'inmune', 'los deja pasar']])),
        P('Recorrer la cadena flanco por flanco', 'El estado cambia en el flanco ↑', 'En Mealy, Z se lee antes del flanco, con el estado actual y la X presente. En Moore, Z se lee después, en el estado al que se llegó.', b.tabla([...col(['Flanco', 'X']), { t: 'Mealy', tal: 1 }, ...col(['Z Mealy']), { t: 'Moore', tal: 1 }, ...col(['Z Moore'])], [...x].map((v, i) => ({ hl: !!esp[i], celdas: [String(i + 1), v, `${est(c.est[i])}\u00a0→\u00a0${est(c.est[i + 1])}`, cmpz(c.z[i]), `${est(a.est[i])}\u00a0→\u00a0${est(a.est[i + 1])}`, cmpz(a.z[i])] })))),
        P('Trazar el cronograma', 'Moore responde un ciclo después que Mealy', 'X cambia justo después de cada flanco, así que está estable cuando llega el siguiente.', b.onda({ senales: [{ n: 'CLK', v: '10'.repeat(n + 1), fl: '↑' }, { n: 'X', v: dob([...x]) + '--', c: 'a' }, { n: 'Est. Mealy', est: c.est.map(est) }, { n: 'Z Mealy', v: dob(c.z) + '--', c: 'n' }, { n: 'Est. Moore', est: a.est.map(est) }, { n: 'Z Moore', v: dob(Zmo), c: 'v' }], lineas: f, marcas: f.map((i, k) => [i, '↑' + (k + 1)]) })),
        P('Verificación', 'Buscar el patrón directamente en la cadena', '', b.lineas([`X = ${[...x].join(' ')}`, { t: `«${p}» termina en ${esp.some(Boolean) ? 'los bits ' + esp.map((v, i) => v ? i + 1 : 0).filter(Boolean).join(', ') : 'ningún bit'} ${ok ? '✓' : '✗'}`, ok }]), b.enlace('10A', 'Ver el diagrama de estados →', { pat: p, sol: d.sol })),
      ], valor: { moore: a.z.join(''), mealy: c.z.join(''), eMoore: a.est.join(''), eMealy: c.est.join(''), ok }
    };
  };

  const COD = { bin: 'Binario', gray: 'Gray', onehot: 'One-Hot' }, dist = (a, c) => [...a].filter((x, i) => x !== c[i]).length;
  const nombres = (t, M) => { const l = String(t ?? '').split(/[,;\n→]+/).map(x => x.trim()).filter(Boolean); if (l.length && l.length !== M) N.error(`Escribiste ${l.length} nombres y hay ${M} estados. Corrígelo o déjalo vacío.`, 'nombres'); if (new Set(l).size < l.length) N.error('Hay nombres repetidos.', 'nombres'); return l.length ? l : [...Array(M).keys()].map(est); };
  /* 10.C Asignación de estados */
  S['10C'] = function (d) {
    const M = N.entero(d.M, 2, 16, 'La cantidad de estados', 'M'), nom = nombres(d.nombres, M), n = Q.bitsPara(M), sob = 2 ** n - M, cs = { bin: Q.codigos(M, 'bin'), gray: Q.codigos(M, 'gray'), onehot: Q.codigos(M, 'onehot') }, libres = k => [...Array(2 ** n).keys()].map(i => N.bin(i, n)).filter(c => !cs[k].includes(c));
    const salto = k => cs[k].slice(1).map((c, i) => dist(c, cs[k][i]));
    return {
      respuesta: { lineas: [`Binario o Gray: ${n} flip-flops`, `One-Hot: ${M} flip-flops`], chips: [`${M} estados`, sob ? `Sobran ${sob} códigos (don’t care)` : 'No sobra ningún código'] },
      pasos: [
        P('Contar los flip-flops', 'n = ⌈log₂(M)⌉ en binario o Gray · n = M en One-Hot', '', b.lineas([`2${N.sup(n - 1)} = ${2 ** (n - 1)} < ${M} ≤ 2${N.sup(n)} = ${2 ** n} → n = ${n}`, `One-Hot: un flip-flop por estado → ${M}`])),
        P('Contar los códigos que sobran', 'Sobrantes = 2ⁿ − M', sob ? 'En los Mapas K se usan como don’t care. En hardware crítico conviene enviarlos a S0.' : 'Todos los códigos se usan.', b.lineas([`2${N.sup(n)} − ${M} = ${sob}`, ...(sob ? [`Binario: ${libres('bin').join(', ')}`, `Gray: ${libres('gray').join(', ')}`] : [])])),
        P('Asignar los códigos', 'Gray: i ⊕ (i desplazado 1 bit)', '', b.tabla([{ t: 'Estado', tal: 1 }, 'Binario', 'Gray', 'One-Hot'], nom.map((x, i) => [x, cs.bin[i], { t: cs.gray[i], c: 'a', fuerte: 1 }, cs.onehot[i]]))),
        P('Verificación', 'Contar los bits que cambian entre estados seguidos', 'En Gray siempre cambia uno solo, lo que reduce consumo y fallos por carrera.', b.lineas([`Binario: ${salto('bin').join(', ')}`, { t: `Gray: ${salto('gray').join(', ')} ✓`, ok: salto('gray').every(x => x === 1) }, `One-Hot: siempre 2`, ...(M > 2 ? [`Del último al primero en Gray ${dist(cs.gray[M - 1], cs.gray[0]) === 1 ? 'cambia 1 bit.' : `cambian ${dist(cs.gray[M - 1], cs.gray[0])} bits.`}`] : [])])),
      ], valor: { n, sob, gray: cs.gray, bin: cs.bin }
    };
  };

  /* 10.D De la tabla de transición a las ecuaciones */
  S['10D'] = function (d) {
    const M = N.entero(d.M, 2, 8, 'La cantidad de estados', 'M'), moore = d.modelo === 'Moore', cod = d.cod, ff = d.ff, FF = Q.FF[ff]; if (cod === 'onehot' && M > 4) N.error('Con One-Hot se muestran hasta 4 estados: más flip-flops no caben en un Mapa K de 5 variables.', 'cod');
    const nom = nombres(d.nombres, M), filasT = String(d.tabla ?? '').split(';').slice(0, M), tr = [];
    for (let i = 0; i < M; i++) { const m = (filasT[i] || '').trim().match(/^(\d+)\/([01]) (\d+)\/([01])$/); if (!m) N.error(`Completa la fila de ${nom[i]}.`, 'tabla'); if (+m[1] >= M || +m[3] >= M) N.error(`En ${nom[i]} hay un destino que no existe.`, 'tabla'); tr.push({ de: i, x: '0', a: +m[1], z: +m[2] }, { de: i, x: '1', a: +m[3], z: moore ? +m[2] : +m[4] }); }
    const cs = Q.codigos(M, cod), n = cs[0].length, qs = [...Array(n).keys()].map(i => 'Q' + (n - 1 - i)), vars = [...qs, 'X'], idx = t => parseInt(cs[t.de] + t.x, 2), usados = tr.map(idx), dc = B.resto(usados, n + 1);
    const filas = tr.map(t => ({ ...t, i: idx(t), q: cs[t.de], s: cs[t.a], ex: [...cs[t.de]].map((v, k) => FF.exc(v, cs[t.a][k])) }));
    const ents = qs.flatMap((q, k) => FF.ent.map(e => ({ n: e + q.slice(1), e, k }))), maps = ents.map(o => X.mapa(o.n, vars, filas.filter(f => f.ex[o.k][o.e] === '1').map(f => f.i), [...dc, ...filas.filter(f => f.ex[o.k][o.e] === 'X').map(f => f.i)]));
    const mz = moore ? X.mapa('Z', qs, tr.filter(t => t.x === '0' && t.z).map(t => parseInt(cs[t.de], 2)), B.resto(cs.map(c => parseInt(c, 2)), n)) : X.mapa('Z', vars, filas.filter(f => f.z).map(f => f.i), dc);
    const sig = (q, x) => { const e = B.env(parseInt(q + x, 2), vars); return [...q].map((v, k) => FF.sig(v, Object.fromEntries(FF.ent.map(nm => [nm, String(B.evaluar(maps[ents.findIndex(o => o.k === k && o.e === nm)].ast, e))])))).join(''); };
    const salZ = (q, x) => B.evaluar(mz.ast, B.env(moore ? parseInt(q, 2) : parseInt(q + x, 2), moore ? qs : vars)), ok = filas.every(f => sig(f.q, f.x) === f.s && salZ(f.q, f.x) === f.z), tx = m => `${m.nombre} = ${m.expr}${m.xor ? ` = ${m.xor}` : ''}`;
    const libres = [...Array(1 << n).keys()].map(i => N.bin(i, n)).filter(c => !cs.includes(c)), nd = c => cs.includes(c) ? nom[cs.indexOf(c)] : c, cz = v => ({ t: v, c: v === '1' ? 'a' : v === 'X' ? 'n' : '', fuerte: v === '1' });
    return {
      respuesta: { lineas: [...maps, mz].map(tx), chips: [`${n} flip-flops ${ff}`, COD[cod], d.modelo, ...(libres.length ? [`${libres.length} ${libres.length > 1 ? 'códigos' : 'código'} sin usar`] : [])] },
      pasos: [
        P('Dibujar el diagrama de estados', moore ? 'Moore: Z dentro de la burbuja' : 'Mealy: X/Z sobre la flecha', '', diagrama(nom.map(x => x.length > 8 ? x.slice(0, 7) + '…' : x), tr, moore)),
        P(`Asignar códigos (${COD[cod]})`, cod === 'onehot' ? 'Un flip-flop por estado' : `n = ⌈log₂(${M})⌉ = ${n} flip-flops`, libres.length ? `Los códigos sin usar (${libres.slice(0, 6).join(', ')}${libres.length > 6 ? '…' : ''}) serán don’t care.` : '', b.chips(nom.map((x, i) => ({ n: x, v: cs[i] })))),
        P('Tabla de transición y excitación', `Excitación del ${ff}: ${{ D: 'D = Q(t+1)', T: 'T = 1 si el bit cambia', JK: '0→0: 0X · 0→1: 1X · 1→0: X1 · 1→1: X0' }[ff]}`, 'Cada fila es una flecha del diagrama. Para cada flip-flop se compara su bit actual con el siguiente.',
          b.tabla([{ t: 'Estado', tal: 1 }, ...col([qs.join(''), 'X', 'Q(t+1)', ...ents.map(o => o.n), 'Z'])], filas.map(f => [`${nom[f.de]} → ${nom[f.a]}`, f.q, f.x, f.s, ...ents.map(o => cz(f.ex[o.k][o.e])), cmpz(f.z)]))),
        ...maps.map(m => P(`Simplificar ${m.nombre}`, 'Mapa K con las X como comodines', '', ...m.bloques)),
        P('Simplificar la salida Z', moore ? 'Moore: Z solo usa los bits de estado' : 'Mealy: Z usa el estado y X', '', ...mz.bloques),
        P('Verificación', 'Recorrer todas las transiciones con las ecuaciones', '', b.lineas([{ t: `Las ${filas.length} transiciones y salidas coinciden con la tabla ${ok ? '✓' : '✗'}`, ok }, ...libres.slice(0, 8).map(c => `Si arranca en ${c} (sin usar): X=0 → ${nd(sig(c, '0'))}, X=1 → ${nd(sig(c, '1'))}`)]), libres.length > 0 && b.nota('Un estado sin usar que nunca vuelve a los válidos dejaría el circuito atrapado: por eso se usa el Reset al encender.')),
      ], valor: { ec: [...maps, mz].map(tx), ok }
    };
  };
})();
