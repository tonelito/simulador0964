/* 2.B Suma y resta con signo en n bits (C2 y C1) */
OC.solvers['2B'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, C1 = d.rep === 'C1', S = C1 ? '₁' : '₂', rep = C1 ? 'C1' : 'C2';
  const n = N.entero(d.bits, 2, 32, 'El ancho', 'bits');
  const min = C1 ? -(2 ** (n - 1) - 1) : -(2 ** (n - 1)), max = 2 ** (n - 1) - 1, sg = v => (v < 0 ? '−' : '+') + Math.abs(v), nm = v => String(v).replace('-', '−');
  const lee = (t, c) => {
    const s = String(t ?? '').replace(/[\s()]/g, '').replace('−', '-').replace(/^\+/, '');
    if (!/^-?\d{1,12}$/.test(s)) N.error('Escribe un entero con signo, por ejemplo +47 o −98.', c);
    if (+s < min || +s > max) N.error(`${nm(+s)} no cabe en ${n} bits: el rango en ${rep} es ${nm(min)} a +${max}. Aumenta el ancho.`, c);
    return +s || 0;
  };
  const m = lee(d.m, 'm'), q = lee(d.n, 'n'), resta = d.op === '-';
  if (resta && !C1 && q === min) N.error(`No se puede complementar ${nm(min)} en ${n} bits (+${-min} no cabe). Usa ${n + 1} bits o más.`, 'n');
  const comp = s => C1 ? N.invertir(s) : N.bin(-BigInt('0b' + s), n);
  const pat = v => v < 0 ? comp(N.bin(-v, n)) : N.bin(v, n);
  const valorDe = s => s[0] === '0' ? parseInt(s, 2) : -parseInt(comp(s), 2);
  const color = (a, res) => { if (C1) return OC.celdas(res, 'n'); const k = a.lastIndexOf('1'); return OC.celdas(res, (_, i) => i < k ? 'n' : 'a'); };
  const pasos = [], fil = (et, v) => v < 0
    ? [{ et: `+${-v}`, celdas: OC.celdas(N.bin(-v, n)) }, { et: `${et} = ${nm(v)}`, celdas: color(N.bin(-v, n), pat(v)), nota: `C${S} de +${-v}` }]
    : [{ et: `${et} = +${v}`, celdas: OC.celdas(pat(v)) }];
  pasos.push(P(`Representar los operandos en ${n} bits`, m < 0 || q < 0 ? `Negativo = C${S} de su magnitud` : 'Binario natural con MSB = 0 para positivos',
    m < 0 || q < 0 ? `Los positivos se completan con ceros hasta n bits. De los negativos se escribe la magnitud y se ${C1 ? 'invierten todos los bits' : 'complementa a 2'}.` : 'Cada operando se convierte a binario y se completa con ceros hasta n bits.',
    b.bits([...fil('M', m), ...fil('N', q)]), b.nota(`Rango de ${n} bits en ${rep}: ${nm(min)} a +${max}. Ambos operandos caben.`)));
  const A = pat(m), N0 = pat(q), Bb = resta ? comp(N0) : N0, vB = resta ? -q : q, etB = resta ? `C${S}(N) = ${vB === 0 ? '0' : sg(vB)}` : `N = ${sg(q)}`;
  if (resta) pasos.push(P(`Convertir la resta en suma: C${S}(N)`, `M − N = M + C${S}(N)`, C1 ? 'Complemento a 1: se invierten todos los bits.' : 'Método rápido: copiar de derecha a izquierda hasta el primer 1 e invertir el resto.',
    b.bits([{ et: 'N', celdas: OC.celdas(N0) }, { et: etB, celdas: color(N0, Bb) }], C1 ? [{ c: 'n', t: 'Invertidos' }] : [{ c: 'a', t: 'Copiados hasta el primer 1 (desde la derecha)' }, { c: 'n', t: 'Invertidos' }])));
  const sumar = (x, y) => { let c = 0, r = ''; const ac = [0]; for (let i = n - 1; i >= 0; i--) { const t = +x[i] + +y[i] + c; r = (t & 1) + r; c = t >> 1; ac.unshift(c); } return { r, ac: ac.join(''), cout: ac[0], cin: ac[1] }; };
  const s = sumar(A, Bb);
  pasos.push(P('Sumar columna por columna', 'Suma binaria con acarreo', 'El acarreo de cada columna entra en la siguiente. La fila de acarreos queda como constancia.',
    b.suma(n, [{ et: 'Acarreos', k: 'ac', bits: s.ac }, { et: `M = ${sg(m)}`, bits: A }, { et: etB, signo: '+', bits: Bb }, { et: 'Resultado', k: 'res', signo: String(s.cout), bits: s.r }])));
  let R = s.r;
  if (C1) {
    if (s.cout) { const e = sumar(s.r, N.bin(1, n)); R = e.r;
      pasos.push(P('Sumar el acarreo circular', 'End-around carry: Cout = 1 se suma al LSB', 'En C1 el acarreo final no se descarta: vuelve a entrar por el bit menos significativo.',
        b.suma(n, [{ et: 'Acarreos', k: 'ac', bits: e.ac }, { et: 'Suma parcial', bits: s.r }, { et: 'Acarreo circular', signo: '+', bits: N.bin(1, n) }, { et: 'Resultado', k: 'res', signo: ' ', bits: R }])));
    } else pasos.push(P('Revisar el acarreo circular', 'End-around carry: solo si Cout = 1', 'No hubo acarreo final, así que no se suma nada al LSB.', b.lineas([`Resultado: ${N.en4(R)}`])));
  }
  const mismo = A[0] === Bb[0], ov = mismo && R[0] !== A[0], real = resta ? m - q : m + q, v = valorDe(R);
  const an = [{ n: 'Acarreo final C~out~', v: String(s.cout), t: C1 ? (s.cout ? 'Se sumó al LSB (end-around carry).' : 'No hay acarreo circular.') : s.cout ? `Se descarta el bit ${n + 1}.` : `No hay bit ${n + 1} que descartar.` },
    { n: 'Signos de lo que se suma', v: `${A[0] === '1' ? '−' : '+'} y ${Bb[0] === '1' ? '−' : '+'}`, t: mismo ? `Mismo signo: puede haber overflow. El resultado tiene MSB = ${R[0]}.` : 'Con signos opuestos no puede haber overflow.' }];
  if (!C1) an.push({ n: 'C~in~(MSB) ⊕ C~out~(MSB)', v: `${s.cin} ⊕ ${s.cout} = ${s.cin ^ s.cout}`, t: ov ? 'Hay overflow: el resultado no cabe en el registro.' : 'Sin overflow.' });
  else an.push({ n: 'Overflow', v: ov ? 'Sí' : 'No', t: ov ? 'Dos operandos del mismo signo dieron el signo contrario.' : 'El signo del resultado es coherente.' });
  pasos.push(P('Analizar acarreo final y overflow', C1 ? 'Overflow si dos operandos del mismo signo dan el signo contrario' : 'Overflow si C~in~(MSB) ≠ C~out~(MSB)', '', b.analisis(an)));
  const mag = R[0] === '1' ? comp(R) : R, pesos = [...mag].map((c, i) => c === '1' ? 2 ** (n - 1 - i) : 0).filter(Boolean), desg = `= ${pesos.length > 1 ? pesos.join(' + ') + ' = ' : ''}${parseInt(mag, 2)}`;
  const fin = ov ? { t: `El registro muestra ${nm(v)}, pero lo correcto es ${nm(m)} ${resta ? '−' : '+'} (${nm(q)}) = ${nm(real)}: fuera del rango ${nm(min)} a +${max} (overflow).`, mal: 1 } : { t: `Valor = ${nm(v)}₁₀ · comprobación: ${nm(m)} ${resta ? '−' : '+'} ${q < 0 ? `(${nm(q)})` : q} = ${nm(real)} ✓`, ok: v === real };
  pasos.push(R[0] === '1' ? P('Recomplementar para leer el valor', `Si el MSB es 1, el valor es −C${S}(resultado)`, `El resultado tiene MSB = 1, así que se lee como negativo. Su magnitud se obtiene aplicando C${S} otra vez.`,
    b.bits([{ et: 'Resultado', celdas: OC.celdas(R) }, { et: `C${S}(resultado)`, celdas: color(R, mag), nota: desg }]), b.lineas([fin]))
    : P('Leer el valor', 'Si el MSB es 0, el valor es positivo y se lee directo', '', b.bits([{ et: 'Resultado', celdas: OC.celdas(R, 'a'), nota: desg }]), b.lineas([fin])));
  const op = `(${sg(m)}) ${resta ? '−' : '+'} (${sg(q)})`;
  return {
    respuesta: { lineas: [ov ? `${op} → ${N.en4(R)}₂ (${rep}) · OVERFLOW` : `${op} = ${nm(v)}₁₀ → ${N.en4(R)}₂ (${rep})`], chips: [`${n} bits`, `C~out~ = ${s.cout}`, ov ? 'Con overflow' : 'Sin overflow', ...(ov ? [`El registro muestra ${nm(v)}; lo correcto es ${nm(real)}`] : [])], alerta: ov },
    pasos, valor: { R, v, overflow: ov, cout: s.cout, cin: s.cin, real }
  };
};
