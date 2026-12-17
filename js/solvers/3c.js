/* 3.C Binario ↔ Gray */
OC.solvers['3C'] = function (d) {
  const N = OC.num, b = OC.b, P = OC.paso, s = N.leerBits(d.bits, 'bits'), n = s.length, aG = d.dir !== 'gb';
  const gray = x => [...x].map((c, i) => i ? c ^ x[i - 1] : c).join('');
  const bin = x => { let r = x[0]; for (let i = 1; i < x.length; i++) r += r[i - 1] ^ x[i]; return r; };
  const inv = aG ? bin : gray, r = aG ? gray(s) : bin(s), ori = aG ? 'Binario' : 'Gray', des = aG ? 'Gray' : 'Binario', I = i => N.sub(n - 1 - i);
  const filas = [...s].map((c, i) => i === 0 ? [`${des[0]}${I(0)}`, `= ${ori[0]}${I(0)}`, c, { t: r[0], c: 'a' }]
    : aG ? [`G${I(i)}`, `B${I(i - 1)} ⊕ B${I(i)}`, `${s[i - 1]} ⊕ ${c}`, { t: r[i], c: 'a' }] : [`B${I(i)}`, `B${I(i - 1)} ⊕ G${I(i)}`, `${r[i - 1]} ⊕ ${c}`, { t: r[i], c: 'a' }]);
  const v = parseInt(r, 2);
  const pasos = [
    P('Copiar el bit más significativo', aG ? 'Gₙ₋₁ = Bₙ₋₁' : 'Bₙ₋₁ = Gₙ₋₁', 'El MSB es igual en ambos códigos.', b.bits([{ et: ori, celdas: OC.celdas(s, (_, i) => i ? '' : 'n') }])),
    P('Aplicar XOR de izquierda a derecha', aG ? 'Gᵢ = Bᵢ₊₁ ⊕ Bᵢ' : 'Bᵢ = Bᵢ₊₁ ⊕ Gᵢ', aG ? 'Cada bit Gray es el XOR de dos bits binarios vecinos.' : 'Cada bit binario es el XOR del bit binario YA CALCULADO a su izquierda con el bit Gray.', b.tabla(['Bit', 'Compuerta', 'Cálculo', 'Resultado'], filas)),
    P('Escribir el resultado', 'XOR = 1 si los bits son distintos', '', b.bits([{ et: ori, celdas: OC.celdas(s) }, { et: des, celdas: OC.celdas(r, 'a') }]), !aG && b.lineas([`${N.en4(r)}₂ = ${v}₁₀ = ${N.enBase(v, 16)}₁₆`])),
    P('Verificación', 'Aplicar la conversión inversa', '', b.lineas([{ t: `${des} ${N.en4(r)} → ${ori} ${N.en4(inv(r))} ✓`, ok: inv(r) === s }])),
  ];
  return { respuesta: { lineas: [aG ? `${N.en4(s)}₂ = ${N.en4(r)} Gray` : `${N.en4(s)} Gray = ${N.en4(r)}₂ = ${v}₁₀ = ${N.enBase(v, 16)}₁₆`], chips: [`${n} bits`, `${n - 1} XOR`] }, pasos, valor: r };
};
