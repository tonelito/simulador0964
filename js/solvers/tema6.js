/* Tema 6 · MSI aritméticos y multiplexores (Día 6) */
(function () {
  const S = OC.solvers, N = OC.num, B = OC.bool, b = OC.b, P = OC.paso, X = OC.msi, { sg, nm } = X, sub = N.sub;
  const bitsA = r => [...r].reverse();                                       // índice 0 = LSB
  const tSuma = (n, r, a, bb, etA, etB) => b.suma(n, [{ et: 'Acarreos', k: 'ac', bits: X.acarreos(r) }, { et: etA, bits: a }, { et: etB, signo: '+', bits: bb }, { et: 'Resultado', k: 'res', signo: String(ult(r.c)), bits: r.s }]);
  const ult = l => l[l.length - 1];

  /* 6.A Sumador-restador con M, V y Z */
  S['6A'] = function (d) {
    const n = N.entero(d.bits, 2, 8, 'El ancho', 'bits'), a = X.registro(d.a, n, 'a', true), q = X.registro(d.b, n, 'b', true), m = +d.m;
    const bx = X.xorM(q, m), r = X.sumar(a, bx, m), cn = r.c[n], cp = r.c[n - 1], V = cn ^ cp, Z = +!r.s.includes('1'), va = X.conSigno(a), vb = X.conSigno(q), v = X.conSigno(r.s), real = m ? va - vb : va + vb;
    const A = bitsA(a), Q = bitsA(q), Bx = bitsA(bx), R = bitsA(r.s), op = `(${sg(va)}) ${m ? '−' : '+'} (${sg(vb)})`;
    return {
      respuesta: { lineas: [`S = ${r.s}₂ → ${nm(v)}₁₀${V ? ' · OVERFLOW' : ''}`, `C${sub(n)} = ${cn} · V = ${V} · Z = ${Z}`], chips: [m ? 'M = 1: resta' : 'M = 0: suma', op, ...(V ? [`Lo correcto es ${nm(real)}: no cabe en ${n} bits`] : [])], alerta: !!V },
      pasos: [
        P('Aplicar la señal de modo M', m ? 'B ⊕ 1 = B′ y C₀ = M = 1' : 'B ⊕ 0 = B y C₀ = M = 0', m ? 'La resta se hace como A − B = A + B′ + 1. Las XOR invierten B y el +1 entra por C₀. Olvidar C₀ = 1 deja el resultado corrido en 1.' : 'Con M = 0 las XOR dejan pasar B sin cambios.',
          b.bits([{ et: `A = ${sg(va)}`, celdas: OC.celdas(a) }, { et: `B = ${sg(vb)}`, celdas: OC.celdas(q) }, { et: 'B ⊕ M', celdas: OC.celdas(bx, m ? 'n' : ''), nota: m ? 'B invertido' : 'igual a B' }])),
        P('Recorrer los sumadores completos', 'S = A ⊕ B ⊕ Cᵢₙ · Cₒᵤₜ = mayoría', 'Cada FA suma tres bits. S vale 1 si hay un número impar de unos; el acarreo vale 1 si hay dos o tres unos.',
          b.tabla(['Etapa', 'Aᵢ', 'Bᵢ', 'Bᵢ⊕M', 'C entra', 'Sᵢ', 'C sale'].map((t, i) => ({ t, num: i > 0, tal: 1 })), A.map((x, i) => [`FA${i}${i ? i === n - 1 ? ' (MSB)' : '' : ' (LSB)'}`, x, Q[i], Bx[i], String(r.c[i]), { t: R[i], c: 'a', fuerte: 1 }, { t: String(r.c[i + 1]), c: 'n' }])),
          tSuma(n, { ...r }, a, bx, 'A', m ? 'B′ (y C₀ = 1)' : 'B')),
        P('Calcular las banderas', `V = C${sub(n)} ⊕ C${sub(n - 1)} · Z = 1 si todos los bits son 0`, 'El acarreo final por sí solo no indica error en C2: hay que compararlo con el acarreo que entró al MSB.', b.analisis([
          { n: `Acarreo final C~${n}~`, v: String(cn), t: cn ? 'Se descarta: no forma parte del resultado.' : 'No hay acarreo final.' },
          { n: 'Overflow V', v: `${cn} ⊕ ${cp} = ${V}`, t: V ? `El resultado verdadero (${nm(real)}) sale del rango ${nm(-(2 ** (n - 1)))} a +${2 ** (n - 1) - 1}.` : 'Sin overflow: el resultado es válido.' },
          { n: 'Cero Z', v: String(Z), t: `Z = (${R.map((_, i) => 'S' + (n - 1 - i)).join(' + ')})′, una NOR de todos los bits${Z ? ': todos son 0.' : '; hay al menos un 1.'}` }])),
        P('Verificación', 'Comprobar en decimal', '', b.lineas([`S = ${r.s}₂ se lee como ${nm(v)}₁₀ en C2`, V ? { t: `${op} = ${nm(real)}, pero el registro muestra ${nm(v)}: V = 1 lo avisa`, mal: 1 } : { t: `${op} = ${nm(real)} ✓`, ok: v === real }])),
      ], valor: { s: r.s, cout: cn, cin: cp, V, Z, v, real }
    };
  };

  /* 6.B Acarreo anticipado */
  S['6B'] = function (d) {
    const a = X.registro(d.a, 4, 'a'), q = X.registro(d.b, 4, 'b'), c0 = +d.c0, r = X.sumar(a, q, c0), A = bitsA(a), Q = bitsA(q), G = A.map((x, i) => +x & +Q[i]), Pr = A.map((x, i) => +x ^ +Q[i]);
    const pp = (i, j) => { let t = ''; for (let k = i; k >= j; k--) t += 'P' + sub(k); return t; };
    const ec = i => ['G' + sub(i), ...[...Array(i).keys()].reverse().map(j => pp(i, j + 1) + 'G' + sub(j)), pp(i, 0) + 'C₀'].join(' + ');
    const num = i => [G[i], ...[...Array(i).keys()].reverse().map(j => +(Pr.slice(j + 1, i + 1).every(Boolean) && !!G[j])), +(Pr.slice(0, i + 1).every(Boolean) && !!c0)];
    const C = [c0]; for (let i = 0; i < 4; i++) C.push(+num(i).some(Boolean));
    const sumas = Pr.map((p, i) => p ^ C[i]), s = [...sumas].reverse().join(''), total = parseInt(a, 2) + parseInt(q, 2) + c0;
    return {
      respuesta: { lineas: [`C₁ = ${C[1]} · C₂ = ${C[2]} · C₃ = ${C[3]} · C₄ = ${C[4]}`, `S = ${s}₂`], chips: ['Todos los acarreos en 2 niveles AND-OR', `${parseInt(a, 2)} + ${parseInt(q, 2)}${c0 ? ' + 1' : ''} = ${total}`] },
      pasos: [
        P('Calcular generación y propagación', 'Gᵢ = Aᵢ·Bᵢ · Pᵢ = Aᵢ ⊕ Bᵢ', 'G = 1: la columna crea un acarreo siempre (1 + 1). P = 1: la columna deja pasar el acarreo que le llega.',
          b.tabla(['i', 'Aᵢ', 'Bᵢ', 'Gᵢ', 'Pᵢ', 'Qué hace'].map((t, i) => ({ t, num: i < 5, txt: i === 5, tal: 1 })), A.map((x, i) => [String(i), x, Q[i], { t: String(G[i]), c: 'n', fuerte: 1 }, { t: String(Pr[i]), c: 'a', fuerte: 1 }, G[i] ? 'Genera acarreo' : Pr[i] ? 'Propaga el que entra' : 'Lo detiene']))),
        P('Deducir las ecuaciones de acarreo', 'Cᵢ₊₁ = Gᵢ + Pᵢ·Cᵢ, sustituyendo Cᵢ', 'Se reemplaza cada Cᵢ por su ecuación hasta que todo depende solo de G, P y C₀. Así ningún acarreo espera al anterior.', b.lineas([0, 1, 2, 3].map(i => `C${sub(i + 1)} = ${ec(i)}`))),
        P('Evaluar los acarreos', 'Un término vale 1 si todos sus factores valen 1', '', b.lineas([0, 1, 2, 3].map(i => ({ t: `C${sub(i + 1)} = ${num(i).join(' + ')} = ${C[i + 1]}`, fuerte: 1 })))),
        P('Obtener la suma', 'Sᵢ = Pᵢ ⊕ Cᵢ', '', b.lineas(sumas.map((x, i) => `S${sub(i)} = ${Pr[i]} ⊕ ${C[i]} = ${x}`)), b.destacado(`C₄ S = ${C[4]} ${s}`)),
        P('Verificación', 'Debe dar lo mismo que la suma en cascada', '', b.lineas([{ t: `Cascada: acarreos C₄…C₀ = ${X.acarreos(r)} y S = ${r.s} ✓`, ok: r.s === s && r.c.join() === C.join() }, { t: `Decimal: ${C[4]}${s}₂ = ${parseInt(C[4] + s, 2)} ✓`, ok: parseInt(C[4] + s, 2) === total }])),
      ], valor: { s, C, ec: [0, 1, 2, 3].map(ec) }
    };
  };

  /* 6.C Retardo */
  S['6C'] = function (d) {
    const n = +d.n, t = N.valor(N.leer(d.tpd, 10, 'tpd')); if (t.n === 0n) N.error('El retardo debe ser mayor que 0.', 'tpd');
    const ns = k => N.exacto(N.fr(t.n * BigInt(k), t.d)), L = Math.ceil(Math.log(n) / Math.log(4) - 1e-9), car = 2 * n, rip = car + 1, cla = 4 * L, blo = 2 + 2 * (n / 4), rel = (rip / cla).toFixed(1);
    return {
      respuesta: { lineas: [`Ripple-Carry: ${ns(rip)} ns`, `CLA jerárquico: ${ns(cla)} ns`], chips: [`${n} bits`, `t~pd~ = ${ns(1)} ns`, `CLA es ≈ ${rel} veces más rápido`] },
      pasos: [
        P('Ripple-Carry: contar niveles', 'El acarreo cruza 2 niveles (AND-OR) por etapa', 'La última etapa espera a todas las anteriores, como fichas de dominó. El retardo crece en línea recta: O(n).', b.lineas([
          `XOR inicial (A ⊕ B): 1 nivel`, `Acarreo por ${n} etapas: ${n} × 2 = ${car} niveles → ${car} × ${ns(1)} = ${ns(car)} ns`, { t: `Total: ${rip} niveles × ${ns(1)} ns = ${ns(rip)} ns`, fuerte: 1 }])),
        P('CLA: ecuaciones del bloque de 4 bits', 'Gᵢ = Aᵢ·Bᵢ · Pᵢ = Aᵢ ⊕ Bᵢ · Cᵢ₊₁ = Gᵢ + Pᵢ·Cᵢ', 'Al sustituir, cada acarreo depende solo de G, P y C₀, y sale en 2 niveles.', b.lineas(['C₁ = G₀ + P₀C₀', 'C₂ = G₁ + P₁G₀ + P₁P₀C₀'])),
        P('CLA jerárquico: contar niveles', `log₄(${n}) redondeado hacia arriba = ${L} ${L > 1 ? 'niveles de bloques' : 'nivel de bloques'}`, L > 1 ? 'Cada bloque resume sus 4 posiciones en una G y una P de grupo. Otro CLA calcula con ellas los acarreos entre bloques.' : 'Con 4 bits basta un solo bloque.', b.tabla([{ t: 'Parte', txt: 1 }, { t: 'Niveles', num: 1 }], [
          ['Generar Gᵢ y Pᵢ', '1'], ...(L > 1 ? [[`Subir: G y P de grupo (${L - 1} × 2)`, String(2 * (L - 1))]] : []), [`Bajar: acarreos (${L} × 2)`, String(2 * L)], ['XOR final de la suma', '1'], { hl: 1, celdas: ['Total', { t: String(cla), fuerte: 1 }] }]), b.lineas([{ t: `${cla} niveles × ${ns(1)} ns = ${ns(cla)} ns`, fuerte: 1 }])),
        P('Verificación', 'Comparar los dos diseños', '', b.tabla([{ t: 'Diseño', txt: 1 }, 'Niveles', 'Retardo', { t: 'Crece', txt: 1 }], [['Ripple-Carry', String(rip), ns(rip) + ' ns', 'O(n)'], ...(L > 1 ? [['Bloques CLA de 4 bits en cascada', String(blo), ns(blo) + ' ns', 'O(n/4)']] : []), ['CLA jerárquico', String(cla), ns(cla) + ' ns', 'O(log n)']]),
          b.nota('Los totales dependen de qué niveles se cuenten. Si tu enunciado ignora la XOR inicial, el Ripple-Carry da ' + ns(car) + ' ns. Escribe siempre qué supuesto usaste.')),
      ], valor: { rip: ns(rip), cla: ns(cla), car: ns(car) }
    };
  };

  /* 6.D Función con un MUX */
  S['6D'] = function (d) {
    const f = B.leerFuncion(d.mins, OC.karnaugh.letras(d.juego, +d.n || 4), d.dc, 'mins', 'dc'), { n, vars } = f, F = B.fn(vars);
    if (n < 2 || n > 5) N.error('Usa de 2 a 5 variables.', 'mins');
    const prim = d.resi === 'prim', rv = prim ? vars[0] : vars[n - 1], sel = prim ? vars.slice(1) : vars.slice(0, -1), K = 1 << (n - 1), val = i => f.dc.includes(i) ? 'X' : f.unos.includes(i) ? '1' : '0';
    const ent = [...Array(K).keys()].map(k => {
      const i0 = prim ? k : 2 * k, i1 = prim ? k + K : 2 * k + 1; let [x, y] = [val(i0), val(i1)]; const orig = `[${x}, ${y}]`;
      if (x === 'X') x = y === 'X' ? '0' : y; if (y === 'X') y = x;
      return { k, i0, i1, orig, con: { '00': '0', '11': '1', '01': rv, '10': rv + "'" }[x + y], cod: N.bin(k, n - 1) };
    });
    const inv = ent.some(e => e.con === rv + "'"), color = c => c === '0' ? 'g' : c === '1' ? 'v' : c === rv ? 'a' : 'n';
    const sale = i => { const r = prim ? i >= K ? 1 : 0 : i & 1, c = ent[prim ? i % K : i >> 1].con; return c === '0' ? 0 : c === '1' ? 1 : c === rv ? r : 1 - r; };
    const ok = f.unos.every(i => sale(i)) && f.ceros.every(i => !sale(i));
    return {
      respuesta: { lineas: [ent.map(e => `I${sub(e.k)}\u00a0=\u00a0${e.con}`).join(' · ')], chips: [`MUX ${K}:1`, `Selectores: ${sel.map((v, i) => `S${sub(n - 2 - i)} = ${v}`).join(', ')}`, inv ? `1 inversor para ${rv}'` : 'Sin inversores'] },
      pasos: [
        P('Pasar la función a Σm', 'Los índices que faltan en ΠM son los de Σm', f.origen === 'pi' ? 'La función viene en maxitérminos: esos índices valen 0 y el resto vale 1.' : 'Se identifican los índices donde la función vale 1.', b.lineas([`${F} = ${B.sigma(f.unos)}${f.dc.length ? ` + d(${f.dc.join(', ')})` : ''}`, `${F} = ${B.pi(f.ceros)}`])),
        P('Repartir las variables', 'n variables → n − 1 selectores y 1 residual', `Con ${n} variables se usa un MUX ${K}:1. El selector de mayor peso va a la variable más significativa: invertir el orden intercambia entradas.`, b.chips([...sel.map((v, i) => ({ n: 'S' + sub(n - 2 - i), v })), { n: 'Residual', v: rv }])),
        P('Comparar cada par de filas', `[0,0] → 0 · [1,1] → 1 · [0,1] → ${rv} · [1,0] → ${rv}'`, `En cada entrada los selectores están fijos y solo cambia ${rv}. Se mira ${F} con ${rv} = 0 y con ${rv} = 1.`,
          b.tabla(['Entrada', sel.join(''), `[${rv}=0, ${rv}=1]`, 'Conectar', 'Minitérminos'].map(t => typeof t === 'string' ? { t, tal: 1 } : t), ent.map(e => ['I' + sub(e.k), e.cod, e.orig, { t: e.con, chip: color(e.con) }, `m${e.i0}, m${e.i1}`])), f.dc.length > 0 && b.nota('Una X toma el valor de su pareja, para que la entrada quede constante.')),
        P('Conectar el MUX', 'Nunca se agregan compuertas AND/OR fuera del MUX', '', b.mux({ t: `MUX ${K}:1`, entradas: ent.map(e => ({ n: 'I' + sub(e.k), v: e.con, c: color(e.con) })), sel: sel.map((v, i) => `S${sub(n - 2 - i)} = ${v}`), salida: F })),
        P('Verificación', 'El MUX debe reproducir la tabla de verdad', '', b.lineas([{ t: `Con esas conexiones la salida vale 1 en ${B.sigma([...Array(1 << n).keys()].filter(i => sale(i) && !f.dc.includes(i)))} ${ok ? '✓' : '✗'}`, ok }])),
      ], valor: { ent: ent.map(e => e.con), ok }
    };
  };

  /* 6.E Expansión en árbol */
  S['6E'] = function (d) {
    const T = +d.N, k = +d.k; if (k >= T) N.error(`Un MUX ${T}:1 se arma con bloques más pequeños que ${T}:1.`, 'k');
    const tot = Math.log2(T), idx = N.entero(d.idx, 0, T - 1, 'La entrada a seguir', 'idx'), cod = N.bin(idx, tot), niv = [];
    let quedan = T, s = 0;
    while (quedan > 1) { const tam = Math.min(k, quedan), bl = quedan / tam, w = Math.log2(tam); niv.push({ tam, bl, sel: [...Array(w).keys()].map(i => s + w - 1 - i), ent: quedan }); quedan = bl; s += w; }
    const total = niv.reduce((x, l) => x + l.bl, 0), mixto = niv.some(l => l.tam !== k), nomS = l => l.map(i => 'S' + sub(i)).join(' ');
    const cuenta = [...new Set(niv.map(l => l.tam))].map(t => `${niv.filter(l => l.tam === t).reduce((x, l) => x + l.bl, 0)} MUX ${t}:1`).join(' + ');
    let pos = idx; const ruta = niv.map((l, i) => { const bits = l.sel.map(j => cod[tot - 1 - j]).join(''), bloque = Math.floor(pos / l.tam), e = pos % l.tam; pos = bloque; return { i, bits, bloque, e, l }; });
    return {
      respuesta: { lineas: [`${cuenta}${niv.length > 1 && !mixto ? '' : ` = ${total} integrados`}`], chips: [`MUX ${T}:1`, `${niv.length} niveles`, `${tot} selectores`] },
      pasos: [
        P('Contar los selectores', '2ⁿ entradas → n líneas de selección', '', b.lineas([`${T} = 2${N.sup(tot)} → ${tot} selectores: ${nomS([...Array(tot).keys()].reverse())}`])),
        P('Dividir por niveles', 'Cada nivel divide las entradas entre el tamaño del bloque', 'Los selectores bajos eligen dentro de cada grupo; los altos eligen el grupo ganador, como en un torneo por llaves.',
          b.tabla(['Nivel', 'Entradas', 'Bloques', 'Selectores'].map(t => ({ t, tal: 1 })), niv.map((l, i) => [String(i + 1), `${l.ent} ÷ ${l.tam}`, { t: `${l.bl} MUX ${l.tam}:1`, c: 'a', fuerte: 1 }, nomS(l.sel)])),
          b.flujo(niv.map((l, i) => ({ t: `Nivel ${i + 1}`, l: [`${l.bl} × MUX ${l.tam}:1`, nomS(l.sel)], c: i === niv.length - 1 ? 'a' : '' })).concat({ t: 'Y', l: ['salida'] }))),
        P('Contar los integrados', 'Total = suma de todos los niveles', '', b.destacado(`${niv.map(l => l.bl).join(' + ')} = ${total} → ${cuenta}`), mixto && b.nota(`Si solo tienes MUX ${k}:1, el último nivel también se hace con uno: conecta a 0 los selectores que sobran. El total sigue siendo ${total}.`), T === 2 * k && b.nota(`Otra opción sin MUX 2:1: llevar S${sub(tot - 1)}' al Enable del primer bloque y S${sub(tot - 1)} al del segundo, y unir sus salidas con una OR.`)),
        P('Verificación', `Seguir la entrada I${sub(idx)}`, `Para elegir I${sub(idx)} los selectores valen ${cod} (${idx} en binario).`, b.tabla(['Nivel', 'Selectores', 'Pasa la entrada'].map((t, i) => ({ t, tal: 1, txt: i === 2 })), ruta.map(r => [String(r.i + 1), `${nomS(r.l.sel)} = ${r.bits}`, `${r.e} del bloque ${r.bloque}${r.i ? '' : ` (I${sub(idx)})`}`])), b.lineas([{ t: `La señal I${sub(idx)} llega a Y ✓`, ok: pos === 0 }])),
      ], valor: { total, niv: niv.map(l => [l.bl, l.tam]) }
    };
  };

  /* 6.F ALU */
  S['6F'] = function (d) {
    const a = X.registro(d.a, 4, 'a', true), q = X.registro(d.b, 4, 'b', true), va = X.conSigno(a), vb = X.conSigno(q), log = f => [...a].map((x, i) => f(+x, +q[i])).join('');
    const ar = m => { const r = X.sumar(a, X.xorM(q, m), m), V = r.c[4] ^ r.c[3]; return { r, V, m, real: m ? va - vb : va + vb, v: X.conSigno(r.s) }; }, su = ar(0), re = ar(1), y = log((p, r) => p & r), x = log((p, r) => p ^ r);
    const caso = (o, cod, nom) => P(`S₁S₀ = ${cod}: ${nom}`, o.m ? 'M = S₀ = 1: A + B′ + 1' : 'M = S₀ = 0: A + B', o.m ? 'S₀ funciona también como señal de modo: invierte B y pone C₀ = 1.' : 'El MUX deja pasar la salida del sumador.', tSuma(4, o.r, a, X.xorM(q, o.m), `A = ${sg(va)}`, o.m ? 'B′ (y C₀ = 1)' : `B = ${sg(vb)}`),
      b.lineas([`V = C₄ ⊕ C₃ = ${o.r.c[4]} ⊕ ${o.r.c[3]} = ${o.V}`, o.V ? { t: `${o.r.s}₂ se leería ${nm(o.v)}, pero lo correcto es ${nm(o.real)}: overflow`, mal: 1 } : { t: `${o.r.s}₂ = ${nm(o.v)} ✓`, ok: o.v === o.real }]));
    return {
      respuesta: { lineas: [`00 suma → ${su.r.s}${su.V ? ' (overflow)' : ''}`, `01 resta → ${re.r.s}${re.V ? ' (overflow)' : ''}`, `10 AND → ${y}`, `11 XOR → ${x}`], chips: [`A = ${a} (${sg(va)})`, `B = ${q} (${sg(vb)})`], alerta: !!(su.V || re.V) },
      pasos: [
        P('Identificar los canales del MUX', 'S₁S₀ elige qué resultado sale', 'La ALU calcula todo a la vez; el MUX 4:1 solo decide cuál resultado llega a la salida.', b.tabla(['S₁S₀', 'Canal', { t: 'Operación', txt: 1 }], [['00', 'I₀ = sumador, M = 0', 'A + B'], ['01', 'I₁ = sumador, M = 1', 'A − B = A + B′ + 1'], ['10', 'I₂ = Aᵢ·Bᵢ', 'AND bit a bit'], ['11', 'I₃ = Aᵢ ⊕ Bᵢ', 'XOR bit a bit']])),
        caso(su, '00', 'suma'), caso(re, '01', 'resta'),
        P('S₁S₀ = 10 y 11: operaciones lógicas', 'Bit a bit, sin acarreos', 'Las dos señales ya existen dentro del primer medio sumador, así que no cuestan compuertas extra.', b.bits([{ et: 'A', celdas: OC.celdas(a) }, { et: 'B', celdas: OC.celdas(q) }, { et: 'A · B', celdas: OC.celdas(y, 'a') }, { et: 'A ⊕ B', celdas: OC.celdas(x, 'n') }])),
        P('Verificación', 'A + B = (A ⊕ B) + 2·(A · B)', 'Relaciona los tres resultados: la XOR es la suma sin acarreos y la AND son los acarreos.', b.lineas([{ t: `${parseInt(x, 2)} + 2·${parseInt(y, 2)} = ${parseInt(a, 2) + parseInt(q, 2)}, y la suma da ${su.r.c[4]}${su.r.s}₂ = ${parseInt(su.r.c[4] + su.r.s, 2)} ✓`, ok: parseInt(x, 2) + 2 * parseInt(y, 2) === parseInt(su.r.c[4] + su.r.s, 2) }])),
      ], valor: { suma: su.r.s, resta: re.r.s, and: y, xor: x, V: [su.V, re.V] }
    };
  };

  /* 6.G Sumador reconfigurable */
  S['6G'] = function (d) {
    const a = X.registro(d.a, 8, 'a'), q = X.registro(d.b, 8, 'b'), [ah, al, bh, bl] = [a.slice(0, 4), a.slice(4), q.slice(0, 4), q.slice(4)], i = s => parseInt(s, 2);
    const lo = X.sumar(al, bl, 0), h0 = X.sumar(ah, bh, 0), h1 = X.sumar(ah, bh, lo.c[4]), M = +d.m, hi = M ? h1 : h0, tot = i(a) + i(q);
    return {
      respuesta: { lineas: M ? [`INT8: ${hi.s} ${lo.s}₂${hi.c[4] ? ' con acarreo 1' : ''} = ${tot}`] : [`Alto: ${hi.c[4]} ${hi.s}₂ = ${i(ah) + i(bh)}`, `Bajo: ${lo.c[4]} ${lo.s}₂ = ${i(al) + i(bl)}`], chips: [M ? 'M = 1: una suma INT8' : 'M = 0: dos sumas INT4', `C~in~ del bloque alto = ${M ? `C₄ = ${lo.c[4]}` : '0'}`, 'Sin signo'] },
      pasos: [
        P('Plantear el circuito', 'Un MUX 2:1 elige el acarreo del bloque alto', 'Los dos sumadores de 4 bits no cambian. Lo único que cambia es si el acarreo cruza de un bloque al otro.', b.mux({ t: 'MUX 2:1', entradas: [{ n: 'I₀', v: '0', c: 'g' }, { n: 'I₁', v: 'C₄', c: 'n' }], sel: ['S = M'], salida: 'Cᵢₙ alto' }), b.flujo([{ t: 'Sumador bajo', l: ['A₃..A₀ + B₃..B₀', 'C₀ = 0'] }, { t: 'MUX 2:1', l: ['M = 0 → 0', 'M = 1 → C₄'], c: 'a' }, { t: 'Sumador alto', l: ['A₇..A₄ + B₇..B₄'] }])),
        P('Sumar el bloque bajo', 'C₀ = 0 en ambos modos', '', tSuma(4, lo, al, bl, 'A₃..A₀', 'B₃..B₀')),
        P('Elegir el acarreo con M', 'C~in~ alto = M · C₄', '', b.lineas([`C₄ = ${lo.c[4]}`, { t: `M = ${M} → C~in~ = ${M} · ${lo.c[4]} = ${M & lo.c[4]}`, fuerte: 1 }])),
        P('Sumar el bloque alto', M ? 'Recibe el acarreo del bloque bajo' : 'Empieza de cero: es otra suma', '', tSuma(4, hi, ah, bh, 'A₇..A₄', 'B₇..B₄')),
        P('Verificación', 'Comprobar en decimal', '', b.lineas(M ? [{ t: `${i(a)} + ${i(q)} = ${tot} = ${hi.c[4]}${hi.s}${lo.s}₂ ✓`, ok: i(hi.c[4] + hi.s + lo.s) === tot }] : [{ t: `Alto: ${i(ah)} + ${i(bh)} = ${i(hi.c[4] + hi.s)} ✓`, ok: i(hi.c[4] + hi.s) === i(ah) + i(bh) }, { t: `Bajo: ${i(al)} + ${i(bl)} = ${i(lo.c[4] + lo.s)} ✓`, ok: i(lo.c[4] + lo.s) === i(al) + i(bl) }]), M !== 1 && lo.c[4] === 1 && b.nota('El bloque bajo tuvo acarreo, pero con M = 0 el MUX impide que contamine al bloque alto.')),
      ], valor: { hi: hi.s, lo: lo.s, c: hi.c[4] }
    };
  };
})();
