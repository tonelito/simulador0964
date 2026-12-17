/* Tema 7 · Decodificadores, prioridad y comparadores (Día 7) */
(function () {
  const S = OC.solvers, N = OC.num, B = OC.bool, b = OC.b, P = OC.paso, X = OC.msi, sub = N.sub;

  /* 7.A Funciones con decodificador */
  S['7A'] = function (d) {
    const n = +d.n, vars = OC.karnaugh.letras('A', n), bajo = d.act === 'bajo', Y = i => 'Y' + sub(i) + (bajo ? "'" : '');
    const fs = [['f1', 'F₁'], ['f2', 'F₂']].filter(([id]) => id === 'f1' || String(d[id] ?? '').trim()).map(([id, nom]) => {
      const f = B.leerFuncion(d[id], vars, '', id, id);
      if (f.origen === 'expr' && f.vars.some(v => !vars.includes(v))) N.error(`Usa las variables ${vars.join(', ')} o cambia el tamaño del decodificador.`, id);
      if (f.origen === 'expr' && f.n !== n) { f.unos = B.unos(B.leer(d[id], id).ast, vars); f.ceros = B.resto(f.unos, n); }
      const uno = f.unos.length <= f.ceros.length, c1 = [bajo ? 'NAND' : 'OR', f.unos], c0 = [bajo ? 'AND' : 'NOR', f.ceros], [g, l] = uno ? c1 : c0, otra = uno ? c0 : c1;
      const txt = ([gt, li]) => li.length ? `${gt}(${li.map(Y).join(', ')})` : gt === 'NAND' || gt === 'OR' ? '0' : '1';
      const sale = i => { if (!l.length) return g === 'NAND' || g === 'OR' ? 0 : 1; const v = l.map(k => (k === i) !== bajo ? 1 : 0), y = v.every(Boolean), o = v.some(Boolean); return +{ OR: o, NOR: !o, AND: y, NAND: !y }[g]; };
      return { nom, f, g, l, uno, res: txt([g, l]), otra: txt(otra), u: [...Array(1 << n).keys()].filter(sale) };
    });
    return {
      respuesta: { lineas: fs.map(x => `${x.nom} = ${x.res}`), chips: [n === 4 ? (bajo ? '2 × 74LS138 + 1 NOT' : '2 decodificadores 3:8 + 1 NOT') : `Decodificador ${n}:${1 << n}`, `Salidas activas en ${bajo ? 'bajo' : 'alto'}`] },
      pasos: [
        P('Pasar cada función a Σm y ΠM', 'Cada salida del decodificador es un minitérmino', '', b.lineas(fs.map(x => `${x.nom} = ${B.sigma(x.f.unos)} = ${B.pi(x.f.ceros)}`))),
        n === 4 ? P('Expandir a 4:16 con dos decodificadores 3:8', 'El MSB (A) elige cuál de los dos se habilita', 'B, C y D entran en paralelo a los dos. A = 0 habilita el bajo y A = 1 el alto, con una NOT para que nunca trabajen a la vez.', b.flujo([{ t: 'Bajo: A = 0', l: ['E ← A′', 'B, C, D', 'Y₀ … Y₇'] }, { t: 'Alto: A = 1', l: ['E ← A', 'B, C, D', 'Y₈ … Y₁₅'], c: 'a' }].map(x => ({ ...x, sinFlecha: 1 }))))
          : P(`Conectar el decodificador ${n}:${1 << n}`, 'Solo una salida activa a la vez', `${vars[0]} es el bit más significativo y el Enable queda siempre activo. Un DEMUX 1:${1 << n} con D~in~ = 1 hace exactamente lo mismo.`, b.chips(vars.map((v, i) => ({ n: 'Entrada ' + (n - 1 - i), v })))),
        P('Elegir la compuerta de salida', bajo ? 'Activo en bajo: NAND de los unos o AND de los ceros' : 'Activo en alto: OR de los unos o NOR de los ceros', bajo ? 'Las salidas entregan mᵢ′. Con una NAND se vuelven a sumar los minitérminos; usar OR aquí es el error típico.' : 'Las salidas entregan mᵢ, así que basta sumarlas.',
          b.tabla([{ t: 'Función', tal: 1 }, 'Menos entradas', 'Equivalente'], fs.map(x => [x.nom, { t: x.res, c: 'a', fuerte: 1 }, { t: x.otra, c: 'g' }])), b.nota('Se elige la lista más corta, porque la compuerta necesita menos entradas.')),
        P('Verificación', 'Revisar qué salida se activa en cada combinación', '', b.tabla([vars.join(''), 'Activa', ...fs.map(x => x.nom)].map(t => ({ t, num: 1, tal: 1 })), [...Array(1 << n).keys()].map(i => [N.bin(i, n), { t: Y(i), c: 'g' }, ...fs.map(x => x.u.includes(i) ? { t: '1', c: 'a', fuerte: 1 } : '0')])),
          b.lineas(fs.map(x => ({ t: `${x.nom} vale 1 en ${B.sigma(x.u)} ✓`, ok: x.u.join() === x.f.unos.join() })))),
      ], valor: fs.map(x => x.res)
    };
  };

  const SEG = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'], DC = [10, 11, 12, 13, 14, 15], V4 = ['A', 'B', 'C', 'D'];
  /* 7.B Ecuación de un segmento */
  S['7B'] = function (d) {
    const an = d.tipo === 'anodo', act = an ? '0' : '1', nom = s => s + (an ? "'" : ''), col = s => SEG.map((x, i) => [x['abcdefg'.indexOf(s)], i]);
    const uno = s => X.mapa(nom(s), V4, col(s).filter(([v]) => v === act).map(x => x[1]), DC), s = d.seg, r = uno(s), todos = [...'abcdefg'].map(uno);
    const ev = SEG.map((x, i) => B.evaluar(r.ast, B.env(i, V4))), ok = ev.every((v, i) => String(v) === (an ? N.invertir(SEG[i]) : SEG[i])['abcdefg'.indexOf(s)]);
    return {
      respuesta: { lineas: [`${nom(s)} = ${r.expr}`], chips: [an ? 'Ánodo común (74LS47): 0 enciende' : 'Cátodo común (74LS48): 1 enciende', 'd(10–15)', ...(r.sols.length > 1 ? [`${r.sols.length} soluciones mínimas`] : [])] },
      pasos: [
        P('Llenar la tabla del display', 'A = bit 8, B = 4, C = 2, D = 1', `Se marca en qué dígitos se enciende el segmento ${s}. ${an ? 'En ánodo común la salida es 0 cuando enciende: la columna se invierte.' : 'En cátodo común la salida es 1 cuando enciende.'}`,
          b.siete(SEG.map((x, i) => ({ seg: x, et: String(i), marca: s }))), b.tabla(['Díg.', 'ABCD', { t: nom(s), tal: 1 }].map(t => typeof t === 'string' ? { t, num: 1 } : { ...t, num: 1 }), SEG.map((x, i) => { const v = (an ? N.invertir(x) : x)['abcdefg'.indexOf(s)]; return [String(i), N.bin(i, 4), { t: v, c: v === '1' ? 'a' : '', fuerte: v === '1' }]; }))),
        P('Simplificar con Mapa K', 'Los estados 10 a 15 son don’t care', 'En BCD nunca llegan del 10 al 15, así que las X se usan para agrandar los grupos.', ...r.bloques, r.sols.length > 1 && b.lineas(['También son mínimas:', ...r.sols.slice(1, 6).map(x => `${nom(s)} = ${x}`)])),
        P('Ecuaciones de los 7 segmentos', 'Mismo método para cada salida', 'De referencia, por si el ejercicio pide otros segmentos.', b.lineas([...'abcdefg'].map((q, i) => ({ t: `${nom(q)} = ${todos[i].expr}`, fuerte: q === s })))),
        P('Verificación', 'Evaluar la ecuación en los 10 dígitos', '', b.lineas([{ t: `${nom(s)} para 0…9: ${ev.join(' ')} ${ok ? '✓' : '✗'}`, ok }])),
      ], valor: { expr: r.expr, sols: r.sols, ok }
    };
  };

  /* 7.C Varios dígitos con supresión de ceros */
  S['7C'] = function (d) {
    const t = String(d.num ?? '').replace(/\s/g, ''); if (!/^\d{1,6}$/.test(t)) N.error('Escribe de 1 a 6 dígitos decimales.', 'num');
    const an = d.tipo === 'anodo', sup = d.sup === 'si'; let rbi = sup ? 0 : 1;
    const ds = [...t].map((c, i) => { const ultimo = i === t.length - 1, ent = ultimo ? 1 : rbi, apaga = ent === 0 && c === '0', rbo = apaga ? 0 : 1, seg = apaga ? '0000000' : SEG[+c]; rbi = rbo; return { c, ent, rbo, apaga, seg, pin: an ? N.invertir(seg) : seg, ultimo }; });
    const ve = ds.map(x => x.apaga ? ' ' : x.c).join('');
    return {
      respuesta: { lineas: [`Se ve: «${ve}»`], chips: [an ? '74LS47 · ánodo común' : '74LS48 · cátodo común', sup ? `Ceros suprimidos: ${ds.filter(x => x.apaga).length}` : 'Sin supresión de ceros'] },
      pasos: [
        P('Conectar la supresión de ceros', 'RBI = 0 y dígito 0 → display apagado y RBO = 0', sup ? 'El dígito de la izquierda lleva RBI a GND. Cada RBO va al RBI del siguiente. Las unidades llevan RBI = 1 para que un cero solitario sí se vea.' : 'Todos los RBI van a 1: cada dígito se muestra siempre.', b.flujo(ds.map((x, i) => ({ t: `Dígito ${x.c}`, l: [`RBI = ${x.ent}${x.ultimo ? ' (fijo)' : !i && sup ? ' (GND)' : ''}`, `RBO = ${x.rbo}`], c: x.apaga ? 'g' : 'a' })))),
        P('Decodificar cada dígito', an ? 'Ánodo común: 0 enciende el segmento' : 'Cátodo común: 1 enciende el segmento', '', b.tabla(['Díg.', 'BCD', 'RBI', 'RBO', 'abcdefg', { t: 'Se ve', txt: 1 }].map(c => typeof c === 'string' ? { t: c, num: 1, tal: 1 } : c), ds.map(x => [x.c, N.bin(+x.c, 4), String(x.ent), String(x.rbo), { t: x.pin, c: 'a' }, x.apaga ? { t: 'Apagado', chip: 'g' } : { t: x.c, chip: 'v' }])), b.siete(ds.map(x => ({ seg: x.seg, et: x.c })))),
        P('Pines de control', 'LT y BI son activos en bajo', '', b.tabla([{ t: 'Pin', tal: 1 }, { t: 'Para qué sirve', txt: 1 }], [['LT = 0', 'Enciende todo (un 8) para probar los LED'], ['BI/RBO = 0', 'Apaga el display completo'], ['RBI = 0', 'Apaga ese dígito solo si vale 0']])),
        P('Verificación', 'Quitar los ceros de la izquierda a mano', '', b.lineas([{ t: `${t} → «${ve.trim()}» ✓`, ok: ve.trim() === (sup ? String(+t) : t) }])),
      ], valor: { ve, pins: ds.map(x => x.pin) }
    };
  };

  /* 7.D Codificador con prioridad */
  const EC = { 4: ['I3 + I2', "I3 + I2'I1"], 8: ['I7 + I6 + I5 + I4', "I7 + I6 + I5'I4'I3 + I5'I4'I2", "I7 + I6'I5 + I6'I4'I3 + I6'I4'I2'I1"] };
  S['7D'] = function (d) {
    const n = +d.tam, k = Math.log2(n), mk = d.mask !== 'no', M = d.mask === '1' ? 1 : 0, t = N.leerBits(d.ent, 'ent'); if (t.length !== n) N.error(`Escribe los ${n} bits, de I${n - 1} a I0 (pusiste ${t.length}).`, 'ent');
    const alta = 'I' + (n - 1), e = Object.fromEntries([...t].map((v, i) => ['I' + (n - 1 - i), +v])), ef = { ...e, [alta]: e[alta] & (1 - M) }, act = Object.keys(ef).filter(x => ef[x]), gana = act[0], V = +!!gana, g = gana ? +gana.slice(1) : null;
    const cam = x => mk ? x.replaceAll(alta, alta + "M'") : x, ys = EC[n].map(cam), ve = cam([...Array(n).keys()].reverse().map(i => 'I' + i).join(' + ')), env = { ...e, M }, vals = ys.map(y => X.evalSop(y, env)), cod = g === null ? null : N.bin(g, k);
    const fila = (i, m) => { const c = [...Array(n).keys()].map(p => { const j = n - 1 - p; return i === null ? (m === 1 && j === n - 1 ? 'X' : '0') : j === i ? '1' : j < i ? 'X' : m === 1 && j === n - 1 ? 'X' : '0'; }); return { hl: i === g && (!mk || m === M), celdas: [...(mk ? [String(m)] : []), ...c, ...(i === null ? 'X'.repeat(k) : N.bin(i, k)), i === null ? '0' : '1'] }; };
    const filas = (mk ? [0, 1] : [null]).flatMap(m => [null, ...[...Array(m === 1 ? n - 1 : n).keys()]].map(i => fila(i, m)));
    const pet = [...Array(k).keys()].map(i => 'Y' + sub(k - 1 - i)), okv = g === null || vals.join('') === cod;
    return {
      respuesta: { lineas: [g === null ? `V = 0 · ninguna entrada válida (${pet.join('')} = ${'X'.repeat(k)})` : `${pet.join('')} = ${cod} · V = 1`, ...ys.map((y, i) => `${pet[i]} = ${y}`), `V = ${ve}`], chips: [g === null ? 'Sin petición activa' : `Gana ${gana}`, ...(M && e[alta] ? [`${alta} bloqueada por la máscara`] : [])] },
      pasos: [
        P('Tabla de verdad compacta', 'La entrada activa de mayor índice decide', `Las entradas con menos prioridad que la ganadora no importan: se escriben como X.${mk ? ` Con M = 1 se ignora ${alta}, así que también es X.` : ''}`, b.tabla([...(mk ? ['M'] : []), ...[...Array(n).keys()].map(i => 'I' + sub(n - 1 - i)), ...pet, 'V'].map(x => ({ t: x, num: 1, tal: 1 })), filas)),
        P('Deducir las ecuaciones', "Absorción: I + I'·J = I + J", `${mk ? `La máscara entra como ${alta}·M′: si M = 1 ese término se apaga. ` : ''}Cada salida suma los casos donde vale 1. Los términos del tipo I′·J junto a una I más prioritaria se absorben.`, b.lineas([...ys.map((y, i) => ({ t: `${pet[i]} = ${y}`, fuerte: 1 })), { t: `V = ${ve}`, fuerte: 1 }]), b.nota('V distingue «I₀ activa» de «ninguna activa», que darían el mismo código 0.')),
        P('Evaluar las entradas dadas', 'Solo gana una', '', b.bits([{ et: `I${n - 1} … I0`, celdas: [...t].map((v, i) => ({ v, c: gana === 'I' + (n - 1 - i) ? 'a' : M && !i ? 'r' : '' })) }]), b.lineas([act.length ? `Activas${M ? ' tras la máscara' : ''}: ${act.join(', ')}` : 'No hay entradas activas.', g === null ? 'V = 0: el código de salida no tiene significado.' : `Gana ${gana} → código ${cod}₂ = ${g}`])),
        P('Verificación', 'Sustituir en las ecuaciones', '', b.lineas([{ t: g === null ? `V = ${X.evalSop(ve, env)} ✓` : `${pet.join('')} = ${vals.join('')} y V = ${X.evalSop(ve, env)} ✓`, ok: okv && X.evalSop(ve, env) === V }]), n === 8 && b.nota('El 74LS148 hace lo mismo con entradas y salidas activas en bajo: hay que negar cada bit.')),
      ], valor: { cod, V, ys, ve, g }
    };
  };

  const NC = { '>': 'A > B', '<': 'A < B', '=': 'A = B' }, tri = s => `(>, =, <) = (${+(s === '>')}, ${+(s === '=')}, ${+(s === '<')})`;
  const tEtapas = (c, x = 'A', y = 'B') => b.tabla(['Bits', x, y, 'Entra', 'Sale', 'Decide'].map((t, i) => ({ t, tal: 1, txt: i === 5 })), c.etapas.map((e, i) => [`${e.alto}..${e.bajo}`, e.a, e.b, i ? e.ent : '=', { t: e.sal, c: 'a', fuerte: 1 }, e.a === e.b ? i ? 'No: pasa lo que entra' : 'No: empate' : 'Sí, este nibble']));
  /* 7.E Comparador 74LS85 */
  S['7E'] = function (d) {
    const n = +d.bits, a = X.registro(d.a, n, 'a'), q = X.registro(d.b, n, 'b'), c = X.comparar(a, q), k = [...a].findIndex((x, i) => x !== q[i]), va = parseInt(a, 2), vb = parseInt(q, 2);
    const x = i => 'x' + sub(i), pre = i => [...Array(n - 1 - i).keys()].map(j => x(n - 1 - j)).join(''), gt = [...Array(n).keys()].map(p => { const i = n - 1 - p; return `${pre(i)}A${sub(i)}B${sub(i)}'`; }), lt = gt.map(s => s.replace(/A([₀-₉]+)B([₀-₉]+)'/, "A$1'B$2"));
    return {
      respuesta: { lineas: [NC[c.sal], tri(c.sal)], chips: [`${va} ${c.sal} ${vb}`, n > 4 ? `${n / 4} × 74LS85 en cascada` : '1 × 74LS85', k < 0 ? 'Todos los bits iguales' : `Decide el bit ${n - 1 - k}`] },
      pasos: [
        P('Comparar bit a bit desde el MSB', 'xᵢ = (Aᵢ ⊕ Bᵢ)′: vale 1 si son iguales', 'El primer bit distinto desde la izquierda decide; los que siguen ya no importan.', b.tabla(['i', 'Aᵢ', 'Bᵢ', 'xᵢ', { t: 'Conclusión', txt: 1 }].map(t => typeof t === 'string' ? { t, num: 1, tal: 1 } : t), [...a].map((v, i) => ({ hl: i === k, celdas: [String(n - 1 - i), v, q[i], String(+(v === q[i])), i === k ? `Primer bit distinto: ${v > q[i] ? 'A > B' : 'A < B'}` : k < 0 || i < k ? 'Iguales, sigue' : { t: 'Ya no importa', c: 'g' }] })))),
        P('Escribir las ecuaciones', 'A > B si en el primer bit distinto A = 1 y B = 0', '', b.lineas([`(A = B) = ${[...Array(n).keys()].map(i => x(n - 1 - i)).join('·')}`, `(A > B) = ${gt.slice(0, 4).join(' + ')}${n > 4 ? ' + …' : ''}`, `(A < B) = ${lt.slice(0, 4).join(' + ')}${n > 4 ? ' + …' : ''}`])),
        P(n > 4 ? 'Conectar los 74LS85 en cascada' : 'Fijar las entradas de cascada', 'Etapa baja: (A=B)ᵢₙ = 1, (A>B)ᵢₙ = 0, (A<B)ᵢₙ = 0', n > 4 ? 'Las salidas del nibble bajo entran a la cascada del nibble alto, nunca al revés.' : 'Con un solo integrado no hay etapa anterior: se fija el empate.', b.flujo([{ t: 'Inicio', l: ['= → Vcc', '> y < → GND'] }, ...c.etapas.map((e, i) => ({ t: `74LS85 #${i + 1}`, l: [`bits ${e.alto}..${e.bajo}`, `sale ${e.sal}`], c: i === c.etapas.length - 1 ? 'a' : '' }))]), tEtapas(c)),
        P('Verificación', 'Comparar en decimal', '', b.lineas([{ t: `${va} ${c.sal} ${vb} ✓`, ok: c.sal === (va > vb ? '>' : va < vb ? '<' : '=') }])),
      ], valor: { sal: c.sal, bit: k < 0 ? null : n - 1 - k }
    };
  };

  /* 7.F Detector de rango */
  S['7F'] = function (d) {
    const lo = N.entero(d.lo, 0, 255, 'El límite inferior', 'lo'), hi = N.entero(d.hi, 0, 255, 'El límite superior', 'hi'); if (lo > hi) N.error('El límite superior debe ser mayor o igual que el inferior.', 'hi');
    const x = X.registro(d.x, 8, 'x'), v = parseInt(x, 2), L = N.bin(lo, 8), H = N.bin(hi, 8), c1 = X.comparar(x, L), c2 = X.comparar(x, H), A = +(c1.sal !== '<'), C = +(c2.sal !== '>'), R = A & C;
    return {
      respuesta: { lineas: [`R = ${R} → ${v} ${R ? 'está dentro de' : 'está fuera de'} [${lo}, ${hi}]`], chips: ['4 × 74LS85', '2 OR + 1 AND', `X = ${x}₂`] },
      pasos: [
        P('Pasar los límites a 8 bits', 'R = (X ≥ mín) · (X ≤ máx)', '', b.bits([{ et: `mín = ${lo}`, celdas: OC.celdas(L) }, { et: `máx = ${hi}`, celdas: OC.celdas(H) }, { et: `X = ${v}`, celdas: OC.celdas(x, 'a') }])),
        P('Bloque A: X ≥ mín', '(X ≥ mín) = (X > mín) + (X = mín)', 'Dos 74LS85 en cascada comparan X con el límite inferior. Una OR junta las salidas > y =.', tEtapas(c1, 'X', 'mín'), b.lineas([`X ${c1.sal} ${lo} → A = ${A}`])),
        P('Bloque B: X ≤ máx', '(X ≤ máx) = (X < máx) + (X = máx)', 'Otros dos 74LS85 comparan X con el límite superior. Una OR junta las salidas < y =.', tEtapas(c2, 'X', 'máx'), b.lineas([`X ${c2.sal} ${hi} → B = ${C}`])),
        P('Unir las condiciones', 'R = A · B', '', b.flujo([{ t: 'Bloque A', l: ['2 × 74LS85', '> + ='] , sinFlecha: 1 }, { t: 'Bloque B', l: ['2 × 74LS85', '< + ='] }, { t: 'AND', l: [`R = ${A} · ${C} = ${R}`], c: 'a' }]), b.nota(lo > 0 ? `También sirve X > ${lo - 1} sin la OR: basta fijar el límite en ${N.bin(lo - 1, 8)}.` : 'Con mínimo 0 el bloque A siempre vale 1 y se puede omitir.')),
        P('Verificación', 'Comprobar en decimal', '', b.lineas([{ t: `${lo} ≤ ${v} ≤ ${hi} es ${R ? 'verdadero' : 'falso'} → R = ${R} ✓`, ok: !!R === (lo <= v && v <= hi) }])),
      ], valor: { R, A, B: C }
    };
  };

  /* 7.G ArgMax */
  S['7G'] = function (d) {
    const s = [0, 1, 2, 3].map(i => X.registro(d['s' + i], 4, 's' + i)), v = s.map(x => parseInt(x, 2)), par = (i, j) => { const g = +(v[j] > v[i]); return { i, j, g, idx: g ? j : i }; }, c0 = par(0, 1), c1 = par(2, 3), c2 = par(c0.idx, c1.idx), idx = c2.idx, emp = v.filter(x => x === v[idx]).length > 1;
    const fila = (c, n) => [n, `S${sub(c.i)} = ${v[c.i]} vs S${sub(c.j)} = ${v[c.j]}`, String(c.g), { t: `S${sub(c.idx)} = ${v[c.idx]}`, c: 'a', fuerte: 1 }];
    return {
      respuesta: { lineas: [`Índice = ${N.bin(idx, 2)}₂ → gana S${sub(idx)} = ${v[idx]}`], chips: ['3 × 74LS85', '2 niveles de comparación', ...(emp ? ['Hay empate: gana el índice menor'] : [])] },
      pasos: [
        P('Plantear el árbol', '4 clases → 2 comparaciones + 1 final', 'Cada comparador avisa si el segundo es mayor, y esa señal maneja el selector de un MUX 2:1 que deja pasar al ganador.', b.flujo([{ t: 'Nivel 1', l: ['Comp₀: S₀ vs S₁', 'Comp₁: S₂ vs S₃'] }, { t: 'MUX 2:1', l: ['pasa el mayor', 'de cada pareja'] }, { t: 'Nivel 2', l: ['Comp₂: final'], c: 'a' }, { t: 'Índice', l: ['2 bits'] }])),
        P('Nivel 1: comparar por parejas', 'g = 1 si el segundo es mayor', '', b.tabla(['Comp.', 'Compara', 'g', 'Pasa'], [fila(c0, 'Comp₀'), fila(c1, 'Comp₁')])),
        P('Nivel 2: comparar a los ganadores', 'El mayor de los mayores', '', b.tabla(['Comp.', 'Compara', 'g', 'Pasa'], [fila(c2, 'Comp₂')])),
        P('Armar el índice de 2 bits', 'Bit alto = g₂ · bit bajo = MUX(g₀, g₁) con selector g₂', 'g₂ dice qué pareja ganó; el bit bajo es el resultado del comparador de esa pareja.', b.lineas([`Índice₁ = g₂ = ${c2.g}`, `Índice₀ = g₂'·g₀ + g₂·g₁ = ${c2.g ? c1.g : c0.g}`]), b.destacado(`Índice = ${c2.g}${c2.g ? c1.g : c0.g}`)),
        P('Verificación', 'Buscar el máximo a simple vista', '', b.lineas([{ t: `máx(${v.join(', ')}) = ${Math.max(...v)}, en S${sub(v.indexOf(Math.max(...v)))} ✓`, ok: v.indexOf(Math.max(...v)) === idx && parseInt(`${c2.g}${c2.g ? c1.g : c0.g}`, 2) === idx }])),
      ], valor: idx
    };
  };
})();
