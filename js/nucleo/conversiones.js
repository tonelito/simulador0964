/* Pasos compartidos por 1.A, 1.B y 1.D. */
OC.conv = (function () {
  const N = OC.num, b = OC.b, P = OC.paso;
  const base = (t, campo, nombre = 'La base') => N.entero(t, 2, 36, nombre, campo);
  const digs = x => [...x.ent].map((c, i) => ({ c, i: x.ent.length - 1 - i })).concat([...x.frac].map((c, i) => ({ c, i: -1 - i })));
  const v = c => N.digito(c);
  const letra = c => v(c) > 9 ? `${c} = ${v(c)}` : c;
  const alReves = c => v(c) > 9 ? `${v(c)} = ${c}` : c;
  const prodDe = (d, r) => { const p = N.pot(r, d.i); return N.fr(BigInt(v(d.c)) * p.n, p.d); };

  /* base r -> decimal */
  function aDecimal(x) {
    const r = x.base, ds = digs(x), tot = N.valor(x), ent = N.fr(tot.n / tot.d), fra = N.resta(tot, ent);
    const pasos = [
      P('Asignar el peso de cada dígito', 'Peso de la posición i = rⁱ', `Desde el punto hacia la izquierda los exponentes son 0, 1, 2…; hacia la derecha, −1, −2…${/[A-Z]/.test(x.texto) ? ' Las letras valen A = 10, B = 11, etc.' : ''}`,
        b.tabla(['Dígito', { t: 'Posición i', num: 1 }, 'Peso rⁱ', 'Dígito × peso'], ds.map(d => [letra(d.c), String(d.i).replace('-', '−'), `${r}${N.sup(d.i)} = ${N.exacto(N.pot(r, d.i))}`, { t: `${v(d.c)} × ${N.exacto(N.pot(r, d.i))} = ${N.exacto(prodDe(d, r))}`, c: 'a' }]))),
      P('Escribir la expansión polinomial', 'N = Σ dᵢ · rⁱ', 'Se escribe el polinomio completo antes de sumar.',
        b.lineas([ds.map(d => `${v(d.c)}·${r}${N.sup(d.i)}`).join(' + ')])),
      P('Sumar los productos', 'Parte entera + parte fraccionaria', x.frac ? 'Se suman por separado los productos enteros y los fraccionarios.' : '',
        b.lineas([`Entera: ${ds.filter(d => d.i >= 0).map(d => N.exacto(prodDe(d, r))).join(' + ')} = ${ent.n}`,
          ...(x.frac ? [`Fracción: ${ds.filter(d => d.i < 0).map(d => N.exacto(prodDe(d, r))).join(' + ')} = ${N.aprox(fra)}${N.aprox(fra) === N.exacto(fra) ? '' : ` = ${N.exacto(fra)}`}`, { t: `${ent.n} + ${N.aprox(fra)} = ${N.aprox(tot)}₁₀`, fuerte: true }] : [])])),
    ];
    return { pasos, valor: tot };
  }

  /* valor racional -> base r */
  function desdeDecimal(val, r, prec) {
    const entN = val.n / val.d, fra = N.fr(val.n % val.d, val.d), pasos = [], hayF = fra.n !== 0n;
    pasos.push(P('Separar parte entera y fraccionaria', 'Cada parte se convierte por separado', 'El método cambia según la parte: divisiones para el entero, multiplicaciones para la fracción.',
      b.tarjetas([{ et: 'Parte entera', v: String(entN) }, { et: 'Parte fraccionaria', v: N.exacto(fra) }])));
    const div = []; let q = entN;
    do { const c = q / BigInt(r), s = q % BigInt(r); div.push({ a: q, c, s: N.DIG[Number(s)] }); q = c; } while (q > 0n);
    const et = k => div.length < 2 ? '' : k === 0 ? (r === 2 ? 'LSB' : 'último dígito') : k === div.length - 1 ? (r === 2 ? 'MSB' : 'primer dígito') : '';
    pasos.push(P(`Divisiones sucesivas ÷ ${r}`, 'Repetir hasta cociente 0', `Se divide el cociente anterior entre la base. El primer residuo es el ${r === 2 ? 'bit' : 'dígito'} menos significativo.`,
      b.tabla(['División', { t: 'Cociente', num: 1 }, { t: 'Residuo', num: 1 }], div.map((d, k) => [`${d.a} ÷ ${r}`, String(d.c), { t: alReves(d.s), c: 'a', nota: et(k) }]))));
    const F = N.fraccionABase(fra, r, prec);
    if (F.filas.length) pasos.push(P(`Multiplicaciones sucesivas × ${r}`, 'Parar en fracción 0 o en la precisión pedida', 'Se multiplica solo la parte fraccionaria. La parte entera de cada resultado es el siguiente dígito.',
      b.tabla(['Multiplicación', { t: 'Resultado', num: 1 }, { t: 'Dígito', num: 1 }, 'Fracción que sigue'], F.filas.map((x, k) => [`${N.exacto(x.f)} × ${r}`, N.exacto(x.prod), { t: alReves(x.dig), c: 'a' }, x.sig.n === 0n ? '0 — termina' : N.exacto(x.sig) + (k === F.filas.length - 1 ? ' — se trunca' : '')])),
      F.periodo && b.nota(periodoTexto(F, fra, r))));
    const ent = div.map(d => d.s).reverse().join(''), fr = F.filas.map(x => x.dig).join('');
    const txt = ent + (fr ? '.' + fr : '');
    pasos.push(P('Leer y unir los dígitos', 'Residuos ↑ · dígitos fraccionarios ↓', 'Los residuos se leen de abajo hacia arriba; los dígitos de la fracción, de arriba hacia abajo.',
      b.bits([{ celdas: [...OC.celdas(ent, 'a'), ...(fr ? [{ v: '.', punto: 1 }, ...OC.celdas(fr, 'n')] : [])], nota: 'base ' + r, corrido: 1 }],
        [{ c: 'a', t: 'Residuos leídos de abajo hacia arriba' }, ...(fr ? [{ c: 'n', t: 'Dígitos leídos de arriba hacia abajo' }] : [])])));
    pasos.push(P('Verificación por expansión polinomial', 'N = Σ dᵢ · rⁱ', 'Se reconstruye el valor decimal sumando cada dígito por su peso.', b.lineas(verifica(N.leer(txt, r), val, F.exacta))));
    return { pasos, texto: txt, exacta: F.exacta, periodo: F.periodo, divisiones: div.length, mult: F.filas.length, hayF };
  }
  function periodoTexto(F, fra, r) {
    const { inicio, largo } = F.periodo;
    if (largo > 24) return `La fracción es periódica en base ${r} (período de ${largo} dígitos).`;
    const d = N.fraccionABase(fra, r, inicio + largo).filas.map(x => x.dig).join('');
    return `La fracción es periódica en base ${r}: 0.${d.slice(0, inicio)}(${d.slice(inicio)}) — se repite lo que está entre paréntesis.`;
  }
  function verifica(x, val, exacta) {
    const r = x.base, vr = N.valor(x), ds = digs(x).filter(d => v(d.c)), L = [];
    const parte = l => `${l.map(d => `${v(d.c)}·${r}${N.sup(d.i)}`).join(' + ')} = ${N.aprox(l.map(d => prodDe(d, r)).reduce(N.suma, N.fr(0n)))}`;
    const e = ds.filter(d => d.i >= 0), f = ds.filter(d => d.i < 0);
    L.push(e.length ? parte(e) : 'Parte entera = 0'); if (f.length) L.push(parte(f));
    L.push(exacta ? { t: `Total: ${N.aprox(vr)}₁₀, igual al valor original ✓`, ok: N.igual(vr, val) }
      : { t: `Total: ${N.aprox(vr)}₁₀ ≈ ${N.aprox(val)}₁₀ ✓ (por truncar, el error es menor que ${r}${N.sup(-x.frac.length)})`, ok: true });
    return L;
  }
  return { base, aDecimal, desdeDecimal };
})();
