/* Núcleo numérico. Todo el proyecto cuelga de un único objeto global: OC.
   Las fracciones se guardan como {n, d} con BigInt, así nunca hay error de redondeo. */
var OC = { solvers: {} };

/* Error que se le muestra al estudiante junto al campo que debe corregir. */
OC.ErrorDeEntrada = class extends Error {
  constructor(mensaje, campo) { super(mensaje); this.campo = campo; }
};

OC.num = (function () {
  const DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const error = (m, c) => { throw new OC.ErrorDeEntrada(m, c); };
  const sub = x => String(x).replace(/[0-9]/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
  const sup = x => String(x).replace(/[-0-9]/g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
  const fr = (n, d = 1n) => { const g = mcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const suma = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
  const resta = (a, b) => suma(a, { n: -b.n, d: b.d });
  const igual = (a, b) => a.n * b.d === b.n * a.d;
  const pot = (r, i) => i >= 0 ? fr(BigInt(r) ** BigInt(i)) : fr(1n, BigInt(r) ** BigInt(-i));

  /* Lee un número positivo en la base dada y valida cada dígito. */
  function leer(texto, base, campo) {
    const t = String(texto ?? '').toUpperCase().replace(/[\s_₀-₉]/g, '').replace(',', '.').replace(/^\+/, '');
    if (!t) error('Escribe un número.', campo);
    if (/^[-−]/.test(t)) error('Escribe un número positivo, sin signo.', campo);
    if (!/^[0-9A-Z]*(\.[0-9A-Z]*)?$/.test(t) || t === '.') error('El número solo puede tener dígitos y un punto.', campo);
    for (const c of t) if (c !== '.' && DIG.indexOf(c) >= base)
      error(`El dígito «${c}» no existe en base ${base}: solo se permiten ${rangoDigitos(base)}.`, campo);
    if (t.length > 65) error('El número es demasiado largo (máximo 64 dígitos).', campo);
    const [e, f = ''] = t.split('.');
    const ent = e || '0';
    return { ent, frac: f, base, texto: ent + (f ? '.' + f : '') };
  }
  const rangoDigitos = b => b === 2 ? '0 y 1' : b <= 10 ? `0 a ${b - 1}` : b === 11 ? '0 a 9 y A' : `0 a 9 y A a ${DIG[b - 1]}`;

  /* Entero pequeño (base, precisión, ancho en bits…). */
  function entero(texto, min, max, nombre, campo) {
    const t = String(texto ?? '').trim();
    if (!/^\d+$/.test(t) || +t < min || +t > max) error(`${nombre} debe ser un entero de ${min} a ${max}.`, campo);
    return +t;
  }

  const digito = c => DIG.indexOf(c);
  function valor(x) {
    let n = 0n; const b = BigInt(x.base);
    for (const c of x.ent + x.frac) n = n * b + BigInt(digito(c));
    return fr(n, b ** BigInt(x.frac.length));
  }

  /* Convierte una fracción f (0 ≤ f < 1) multiplicando por la base. Detecta fin y período. */
  function fraccionABase(f, base, prec) {
    const filas = [], vistos = new Map(), b = BigInt(base);
    let r = f.n, periodo = null, fin = r === 0n;
    for (let i = 0; i < 400 && !fin; i++) {
      if (vistos.has(r)) { periodo = { inicio: vistos.get(r), largo: i - vistos.get(r) }; break; }
      vistos.set(r, i);
      const p = r * b, d = p / f.d, sig = p % f.d;
      if (i < prec) filas.push({ f: fr(r, f.d), prod: fr(p, f.d), dig: DIG[Number(d)], sig: fr(sig, f.d) });
      r = sig;
      if (r === 0n) fin = true;
    }
    /* si el período empieza antes de agotar la precisión hay que completar los dígitos pedidos */
    r = filas.length ? filas[filas.length - 1].sig : f;
    while (filas.length < prec && r.n !== 0n) {
      const p = fr(r.n * b, r.d), d = p.n / p.d, sig = fr(p.n % p.d, p.d);
      filas.push({ f: r, prod: p, dig: DIG[Number(d)], sig }); r = sig;
    }
    return { filas, exacta: r.n === 0n, periodo };
  }

  /* Texto decimal de una fracción: exacto si termina; si no, {exacto:false} y puntos suspensivos. */
  function decimal(x, max = 60) {
    const neg = x.n < 0n, n = neg ? -x.n : x.n;
    let t = (n / x.d).toString(), r = n % x.d, i = 0;
    if (r) t += '.';
    while (r && i++ < max) { r *= 10n; t += (r / x.d).toString(); r %= x.d; }
    return { t: (neg ? '−' : '') + t + (r ? '…' : ''), exacto: !r };
  }
  /* Decimal si es corto y exacto; si no, la fracción n/d (que siempre es exacta). */
  function exacto(x) {
    const d = decimal(x, 24);
    return d.exacto ? d.t : `${x.n}/${x.d}`;
  }
  const aprox = x => { const d = decimal(x, 24); return d.exacto ? d.t : decimal(x, 10).t; };
  const enBase = (n, b) => n.toString(b).toUpperCase();
  const bin = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
  const en4 = s => s.replace(/(?=(.{4})+$)/g, ' ').trim();
  const invertir = s => s.replace(/[01]/g, c => c === '0' ? '1' : '0');
  function leerBits(texto, campo, max = 32) {
    const t = String(texto ?? '').replace(/[\s_₂]/g, '');
    if (!t) error('Escribe un patrón de bits.', campo);
    if (/[^01]/.test(t)) error(`«${t.match(/[^01]/)[0]}» no es un bit: usa solo 0 y 1.`, campo);
    if (t.length > max) error(`Máximo ${max} bits.`, campo);
    return t;
  }
  return { DIG, sub, sup, fr, suma, resta, igual, pot, leer, entero, digito, valor, fraccionABase, decimal, exacto, aprox, enBase, bin, en4, invertir, leerBits, error };
})();

/* Constructores de pasos y bloques: un solver arma su procedimiento con estas piezas
   y la interfaz (js/ui/componentes.js) sabe dibujar cada "tipo".
   Colores: a=azul, n=naranja, v=verde, r=rojo, g=gris. En un texto, ~x~ es subíndice. */
OC.paso = (titulo, regla, explicacion, ...datos) => ({ titulo, regla, explicacion, datos: datos.filter(Boolean) });
OC.b = {
  tarjetas: items => ({ tipo: 'tarjetas', items }),                 // [{et, v}]
  tabla: (cols, filas) => ({ tipo: 'tabla', cols, filas }),         // filas: [celdas] o {hl, celdas}
  bits: (filas, leyenda) => ({ tipo: 'bits', filas, leyenda }),     // [{et, celdas:[{v,c}], nota}]
  lineas: items => ({ tipo: 'lineas', items }),                     // string o {t, ok, mal}
  analisis: items => ({ tipo: 'analisis', items }),                 // [{n, v, t}]
  algebra: items => ({ tipo: 'algebra', items }),                   // [{e, ley}]
  chips: items => ({ tipo: 'chips', items }),                       // [{n, v}]
  suma: (n, filas) => ({ tipo: 'suma', n, filas }),
  grupos: items => ({ tipo: 'grupos', items }),                     // [{t, v, sub, nota, color}]
  mapa: o => ({ tipo: 'mapa', ...o }),
  nibbles: items => ({ tipo: 'nibbles', items }),                   // [{celdas, et}]
  destacado: t => ({ tipo: 'destacado', t }),
  nota: t => ({ tipo: 'nota', t }),
  enlace: (id, t, datos) => ({ tipo: 'enlace', id, t, datos }),
};
/* '1010' -> celdas de bits; color puede ser una letra o una función (bit, índice) -> letra */
OC.celdas = (s, color) => [...s].map((v, i) => ({ v, c: typeof color === 'function' ? color(v, i) : color }));
Object.assign(OC.b, {
  onda: o => ({ tipo: 'onda', ...o }),       // {senales:[{n, v:'01?-', c}], lineas:[i], zonas:[{de, a, c}], etiquetas:[{de, a, t, c}]}
  estados: o => ({ tipo: 'estados', ...o }), // {nodos:[{n, z, fin}], arcos:[{de, a, t, fin}]}
  siete: items => ({ tipo: 'siete', items }),// [{seg:'1111110', et}]
  mux: o => ({ tipo: 'mux', ...o }),         // {t, entradas:[{n, v, c}], sel:[…], salida}
  flujo: items => ({ tipo: 'flujo', items }),// [{t, l:[renglones], c}]
});
