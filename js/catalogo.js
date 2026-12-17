/* Catálogo: temas 1 a 5 (los temas 6 a 10 están en catalogo2.js). La pantalla de cada ejercicio se genera desde aquí.
   Campos: {id, et (etiqueta), v (valor inicial), tipo: texto|select|seg|expr, ops:[[valor, texto]], ayuda, si: d => visible}
   Un campo con fijo:1 conserva su valor al pulsar Limpiar. Ejemplos: [texto del botón, {datos}] */
(function () {
  const todas = Array.from({ length: 35 }, (_, i) => String(i + 2)), nom = { 2: '2 · binario', 8: '8 · octal', 16: '16 · hexadecimal', 10: '10 · decimal' };
  const bases = sin => [...['2', '8', '16', '10'], ...todas.filter(x => !nom[x])].filter(x => x !== sin).map(x => [x, nom[x] || x]);
  const b3 = ['2', '8', '16'].map(x => [x, nom[x]]);
  const prec = { id: 'prec', et: 'Dígitos fraccionarios', modo: 'numeric', v: '6', fijo: 1, ayuda: 'Se trunca si la fracción no termina' };
  const expr = v => ({ id: 'expr', et: 'Expresión F', v, tipo: 'expr' });
  const mins = v => ({ id: 'mins', et: 'Minitérminos Σm', v, ancho: 1, ayuda: 'También acepta ΠM(…) o una expresión' });
  const dc = v => ({ id: 'dc', et: 'Don’t care d (opcional)', v: v || '', ayuda: 'Ej.: 10, 11, 12, 13, 14, 15' });
  const juego = n => ({ id: 'juego', et: 'Nombres de variables', v: 'A', tipo: 'select', ops: n === 5 ? [['A', 'A, B, C, D, E'], ['W', 'V, W, X, Y, Z']] : [['A', 'A, B, C, D'], ['W', 'W, X, Y, Z']] });
  const nvars = (...l) => ({ id: 'n', et: 'Variables', v: '4', tipo: 'seg', ops: l.map(x => [x, x]) });
  const forma = v => ({ id: 'forma', et: 'Forma mínima', v, tipo: 'seg', ops: [['SOP', 'SOP'], ['POS', 'POS'], ['Ambas', 'Ambas']] });

  OC.temas = [
    { u: 1, n: '01', t: 'Sistemas numéricos', dia: 'Día 1', tarea: 'Tarea #1', tipos: [
      { id: '1A', t: 'Base r → decimal', corta: 'Expansión polinomial Σ dᵢ·rⁱ con potencias positivas y negativas, en cualquier base de 2 a 36.', muestra: '7354.264₈ → 3820.3515625₁₀',
        desc: 'Convierte un número de cualquier base de 2 a 36 a decimal, con o sin parte fraccionaria, usando la expansión polinomial.',
        campos: [{ id: 'num', et: 'Número', v: '7354.264' }, { id: 'base', et: 'Base origen (r)', v: '8', tipo: 'select', ops: bases('10') }],
        ejemplos: [['11010110.101101₂', { num: '11010110.101101', base: '2' }], ['7354.264₈', { num: '7354.264', base: '8' }], ['3FA9.C8E₁₆', { num: '3FA9.C8E', base: '16' }], ['4321.342₅', { num: '4321.342', base: '5' }], ['B7A.96₁₂', { num: 'B7A.96', base: '12' }]] },
      { id: '1B', t: 'Decimal → base r', corta: 'Divisiones sucesivas para la parte entera y multiplicaciones sucesivas para la fracción, con precisión elegida.', muestra: '683.8125₁₀ → 1010101011.1101₂',
        desc: 'Convierte un número decimal, con o sin parte fraccionaria, a cualquier base de 2 a 36. La parte entera se divide entre r y la fracción se multiplica por r.',
        campos: [{ id: 'num', et: 'Número decimal', modo: 'decimal', v: '683.8125' }, { id: 'base', et: 'Base destino (r)', v: '2', tipo: 'select', ops: bases('10') }, prec],
        ejemplos: [['683.8125 → 2', { num: '683.8125', base: '2', prec: '6' }], ['1947.43 → 8', { num: '1947.43', base: '8', prec: '6' }], ['45821.65625 → 16', { num: '45821.65625', base: '16', prec: '6' }], ['927.38 → 5', { num: '927.38', base: '5', prec: '5' }], ['2026.75 → 12', { num: '2026.75', base: '12', prec: '6' }]] },
      { id: '1C', t: 'Agrupamiento 2 ↔ 8 ↔ 16', corta: 'Grupos de 3 o 4 bits desde el punto, con relleno de ceros a la izquierda y a la derecha.', muestra: '6543.725₈ → D63.EA8₁₆',
        desc: 'Conversión directa entre binario, octal y hexadecimal sin pasar por base 10, usando el binario como puente.',
        campos: [{ id: 'num', et: 'Número', v: '6543.725' }, { id: 'de', et: 'Base origen', v: '8', tipo: 'select', ops: b3 }, { id: 'a', et: 'Base destino', v: '16', tipo: 'select', ops: b3 }],
        ejemplos: [['1011101011101.10111₂ → 16', { num: '1011101011101.10111', de: '2', a: '16' }], ['11010111001.0110111₂ → 8', { num: '11010111001.0110111', de: '2', a: '8' }], ['7E9D.4B8₁₆ → 8', { num: '7E9D.4B8', de: '16', a: '8' }], ['6543.725₈ → 16', { num: '6543.725', de: '8', a: '16' }], ['CAFE.9A₁₆ → 8', { num: 'CAFE.9A', de: '16', a: '8' }]] },
      { id: '1D', t: 'Base r → base s', corta: 'Cualquier par de bases: pasa por base 10, o por binario cuando ambas son potencias de 2.', muestra: '4321.342₅ → base 12',
        desc: 'Convierte entre dos bases cualesquiera. Usa base 10 como puente, o agrupamiento de bits si ambas son 2, 8 o 16.',
        campos: [{ id: 'num', et: 'Número', v: '4321.342' }, { id: 'de', et: 'Base origen (r)', v: '5', tipo: 'select', ops: bases() }, { id: 'a', et: 'Base destino (s)', v: '12', tipo: 'select', ops: bases() }, prec],
        ejemplos: [['4321.342₅ → 12', { num: '4321.342', de: '5', a: '12', prec: '6' }], ['B7A.96₁₂ → 8', { num: 'B7A.96', de: '12', a: '8', prec: '6' }], ['CAFE.9A₁₆ → 8', { num: 'CAFE.9A', de: '16', a: '8', prec: '6' }]] }] },
    { u: 1, n: '02', t: 'Complementos y signo', dia: 'Día 2', tarea: 'Tarea #2', tipos: [
      { id: '2A', t: 'Complemento r − 1 y r', corta: 'En cualquier base, respetando los n dígitos enteros y m fraccionarios del número.', muestra: '00489.070₁₀ → C₉ 99510.929 · C₁₀ 99510.930',
        desc: 'Calcula el complemento a la base disminuida (r − 1) y a la base (r). Escribe el número con todos sus ceros: forman parte de n y m.',
        campos: [{ id: 'num', et: 'Número N', v: '00489.070', ayuda: 'Los ceros de los extremos cuentan' }, { id: 'base', et: 'Base (r)', v: '10', tipo: 'select', ops: bases() }],
        ejemplos: [['00489.070₁₀', { num: '00489.070', base: '10' }], ['00101100.010100₂', { num: '00101100.010100', base: '2' }], ['7045.320₈', { num: '7045.320', base: '8' }], ['0F9A.C0₁₆', { num: '0F9A.C0', base: '16' }], ['4032.14₅', { num: '4032.14', base: '5' }]] },
      { id: '2B', t: 'Suma y resta con signo', corta: 'En n bits con C2 o C1: acarreos por columna, end-around carry y detección de overflow.', muestra: '(+47) − (+98), 8 bits → −51₁₀',
        desc: 'Opera dos enteros con signo en un registro de n bits. La resta se convierte en suma del complemento, y el simulador revisa acarreo y overflow.',
        campos: [{ id: 'm', et: 'Operando M', v: '+47' }, { id: 'op', et: 'Operación', v: '-', tipo: 'select', ops: [['-', 'M − N'], ['+', 'M + N']] }, { id: 'n', et: 'Operando N', v: '+98' }, { id: 'bits', et: 'Ancho del registro (n bits)', modo: 'numeric', v: '8', fijo: 1 }, { id: 'rep', et: 'Representación', v: 'C2', tipo: 'seg', ops: [['C2', 'Complemento a 2'], ['C1', 'Complemento a 1']] }],
        ejemplos: [['(+47) − (+98)', { m: '+47', op: '-', n: '+98', bits: '8', rep: 'C2' }], ['(−76) + (−65)', { m: '-76', op: '+', n: '-65', bits: '8', rep: 'C2' }], ['(+93) − (+41) en C1', { m: '+93', op: '-', n: '+41', bits: '8', rep: 'C1' }], ['(+84) − (+52)', { m: '+84', op: '-', n: '+52', bits: '8', rep: 'C2' }], ['(+52) − (+84)', { m: '+52', op: '-', n: '+84', bits: '8', rep: 'C2' }]] },
      { id: '2C', t: 'Interpretar patrón de bits', corta: 'Valor sin signo, signo-magnitud, C1 y C2 de un mismo patrón, más el rango de n bits.', muestra: '10011011₂ → 155 · −27 · −100 · −101',
        desc: 'Lee un mismo patrón de bits en las cuatro representaciones, o escribe un entero con signo en n bits y muestra el rango.',
        campos: [{ id: 'modo', et: '¿Qué quieres hacer?', v: 'patron', tipo: 'seg', ops: [['patron', 'Interpretar un patrón'], ['numero', 'Rango y número a bits']] }, { id: 'pat', et: 'Patrón de bits', modo: 'numeric', v: '1001 1011', si: d => d.modo !== 'numero' }, { id: 'num', et: 'Número con signo', v: '-2048', si: d => d.modo === 'numero' }, { id: 'bits', et: 'Ancho (n bits)', modo: 'numeric', v: '12', fijo: 1, si: d => d.modo === 'numero' }],
        ejemplos: [['1001 1011₂', { modo: 'patron', pat: '1001 1011' }], ['1011010111001010₂', { modo: 'patron', pat: '1011010111001010' }], ['−2048 en 12 bits', { modo: 'numero', num: '-2048', bits: '12' }]] }] },
    { u: 1, n: '03', t: 'Códigos binarios', dia: 'Día 2', tarea: 'Tarea #2', tipos: [
      { id: '3A', t: 'Codificar BCD · XS-3 · 2421', corta: 'Codifica un decimal en los tres códigos o valida una trama BCD marcando los cuartetos ilegales.', muestra: '947.58₁₀ → 1001 0100 0111.0101 1000',
        desc: 'Codifica un número decimal en BCD 8421, Exceso-3 y Aiken 2421, o revisa si una trama BCD es legal.',
        campos: [{ id: 'modo', et: '¿Qué quieres hacer?', v: 'cod', tipo: 'seg', ops: [['cod', 'Codificar un decimal'], ['val', 'Validar una trama BCD']] }, { id: 'num', et: 'Número decimal', modo: 'decimal', v: '947.58', si: d => d.modo !== 'val' }, { id: 'trama', et: 'Trama BCD', modo: 'numeric', v: '1001 1010 0101 1100', si: d => d.modo === 'val' }],
        ejemplos: [['947.58', { modo: 'cod', num: '947.58' }], ['Validar 1001 1010 0101 1100', { modo: 'val', trama: '1001 1010 0101 1100' }]] },
      { id: '3B', t: 'Suma BCD (+6)', h1: 'Suma BCD con corrección +6', corta: 'Suma década por década y aplica la corrección 0110 cuando la suma pasa de 9 o hay acarreo.', muestra: '786 + 459 → 0001 0010 0100 0101',
        desc: 'Suma dos números decimales codificados en BCD 8421. Cada década se suma en binario y se corrige con 0110 cuando el resultado no es un dígito válido. También opera en Exceso-3.',
        campos: [{ id: 'a', et: 'Número A (decimal)', modo: 'numeric', v: '786' }, { id: 'b', et: 'Número B (decimal)', modo: 'numeric', v: '459' }, { id: 'op', et: 'Operación y código', v: 'bcd', tipo: 'select', ops: [['bcd', 'A + B · BCD 8421'], ['xs3', 'A + B · Exceso-3'], ['xs3r', 'A − B · Exceso-3 con C₉']] }],
        ejemplos: [['786 + 459', { a: '786', b: '459', op: 'bcd' }], ['999 + 001', { a: '999', b: '001', op: 'bcd' }], ['8 + 5', { a: '8', b: '5', op: 'bcd' }], ['634 − 287 (XS-3)', { a: '634', b: '287', op: 'xs3r' }]] },
      { id: '3C', t: 'Binario ↔ Gray', corta: 'Conversión bit a bit con XOR en ambos sentidos, mostrando cada compuerta.', muestra: '10110110₂ → 11101101 Gray',
        desc: 'Convierte entre binario natural y código Gray aplicando XOR bit a bit.',
        campos: [{ id: 'bits', et: 'Palabra de bits', modo: 'numeric', v: '10110110' }, { id: 'dir', et: 'Sentido', v: 'bg', tipo: 'seg', ops: [['bg', 'Binario → Gray'], ['gb', 'Gray → Binario']] }],
        ejemplos: [['10110110₂ → Gray', { bits: '10110110', dir: 'bg' }], ['11010011 Gray → binario', { bits: '11010011', dir: 'gb' }]] },
      { id: '3D', t: 'ASCII con paridad', corta: 'Codifica una cadena en ASCII de 7 bits y añade el bit de paridad par o impar.', muestra: '"IA26" par → C9 41 B2 36₁₆',
        desc: 'Codifica cada carácter en ASCII de 7 bits y agrega el bit de paridad como MSB.',
        campos: [{ id: 'txt', et: 'Cadena de texto', v: 'IA26' }, { id: 'par', et: 'Paridad', v: 'par', tipo: 'seg', ops: [['par', 'Par'], ['impar', 'Impar']] }],
        ejemplos: [['"IA26" par', { txt: 'IA26', par: 'par' }], ['"A" impar', { txt: 'A', par: 'impar' }]] },
      { id: '3E', t: 'Distancia de Hamming', corta: 'XOR entre dos palabras y conteo de los bits que difieren.', muestra: '10110100 ⊕ 11100111 → d = 4',
        desc: 'Cuenta en cuántas posiciones difieren dos palabras binarias del mismo largo.',
        campos: [{ id: 'a', et: 'Palabra A', modo: 'numeric', v: '10110100' }, { id: 'b', et: 'Palabra B', modo: 'numeric', v: '11100111' }],
        ejemplos: [['10110100 y 11100111', { a: '10110100', b: '11100111' }]] }] },
    { u: 1, n: '04', t: 'Lógica y Boole', dia: 'Día 3', tarea: 'Tarea #3', tipos: [
      { id: '4A', t: 'Tabla de verdad', h1: 'Tabla de verdad desde una expresión', corta: 'Evalúa una expresión con columnas intermedias para cada subexpresión y obtiene Σm y ΠM.', muestra: "((X' + Y) ⊕ YZ')' → Σm(2,4,5,6)",
        desc: 'Escribe una función booleana y el simulador la descompone en subexpresiones, evalúa las 2ⁿ combinaciones y lee sus formas canónicas.',
        campos: [expr("((X' + Y) ⊕ (Y · Z'))'")],
        ejemplos: [["((X'+Y) ⊕ YZ')'", { expr: "((X' + Y) ⊕ (Y · Z'))'" }], ["(A ⊕ B)(C + D') + A'CD", { expr: "(A ⊕ B)(C + D') + A'CD" }], ['Alarma de 4 sensores', { expr: 'Z(S3,S2,S1,S0) = S3·S0 + S3·S2·S1 + S2·S1·S0 + S3·S2·S0 + S3·S1·S0' }], ['(A → B)(B → C)', { expr: '(A → B)(B → C)' }]] },
      { id: '4B', t: 'Simplificación algebraica', corta: 'Reduce paso a paso indicando la ley usada en cada línea: absorción, distributiva, De Morgan…', muestra: "A'BC + AB'C + ABC' + ABC → AB + BC + AC",
        desc: 'Reduce una expresión con los postulados y teoremas de Boole. Cada línea indica entre paréntesis la ley aplicada.',
        campos: [expr("A'BC + AB'C + ABC' + ABC")],
        ejemplos: [['Función mayoría', { expr: "A'BC + AB'C + ABC' + ABC" }], ["(W + X)(W + X')(W' + Y + Z)(W' + Y + Z')", { expr: "(W + X)(W + X')(W' + Y + Z)(W' + Y + Z')" }], ['(A + B)(B + C)(C + A)', { expr: '(A + B)(B + C)(C + A)' }], ['T3 4.1 · 8 minitérminos', { expr: "A'B'C'D' + A'B'C'D + A'BC'D + A'BCD + AB'C'D' + AB'C'D + ABC'D + ABCD" }], ["[(AB' + A'B)'(C + D')] + ABC + A'B'C", { expr: "[(A·B' + A'·B)' · (C + D')] + A·B·C + A'·B'·C" }], ["XY + X'Z + YZ", { expr: "XY + X'Z + YZ" }]] },
      { id: '4C', t: "De Morgan, F' y dual", corta: 'Rompe negaciones compuestas y obtiene el complemento y el dual de una función.', muestra: "X(Y' + Z) + X'YZ' → F' y Fᴰ",
        desc: 'Aplica De Morgan hasta que ninguna negación afecte a un paréntesis, y obtiene el complemento y el dual de la función.',
        campos: [expr("X(Y' + Z) + X'YZ'"), { id: 'que', et: '¿Qué quieres obtener?', v: 'todo', tipo: 'seg', ancho: 1, ops: [['todo', 'Todo'], ['negaciones', 'Romper negaciones'], ['comp', "Complemento F'"], ['dual', 'Dual Fᴰ']] }],
        ejemplos: [["X(Y' + Z) + X'YZ'", { expr: "X(Y' + Z) + X'YZ'", que: 'todo' }], ["[(A'+BC)'(D+E'F)' + (AD')']'", { expr: "[(A' + B·C)' · (D + E'·F)' + (A·D')']'", que: 'negaciones' }], ["x1 · x2' · x3", { expr: "x1·x2'·x3", que: 'comp' }]] },
      { id: '4D', t: 'Solo NAND / solo NOR', corta: 'Convierte una SOP a NAND-NAND o una POS a NOR-NOR y cuenta las compuertas.', muestra: 'AB + BC + AC → NAND-NAND',
        desc: 'Implementa una función usando exclusivamente compuertas NAND o NOR y cuenta cuántas hacen falta.',
        campos: [expr('AB + BC + AC'), { id: 'U', et: 'Compuerta', v: 'NAND', tipo: 'seg', ops: [['NAND', 'Solo NAND'], ['NOR', 'Solo NOR']] }, { id: 'ent', et: 'Entradas por compuerta', v: 'n', tipo: 'seg', ops: [['n', 'Las necesarias (2 niveles)'], ['2', 'Máximo 2']] }],
        ejemplos: [['AB + BC + AC', { expr: 'AB + BC + AC', U: 'NAND', ent: 'n' }], ['A ⊕ B con NAND', { expr: 'A ⊕ B', U: 'NAND', ent: '2' }], ["(A ⊕ B)' con NOR", { expr: "(A ⊕ B)'", U: 'NOR', ent: '2' }], ["(A+B)(C'+D) + A'B'", { expr: "(A + B)(C' + D) + A'B'", U: 'NAND', ent: '2' }], ['Paridad par de 3 bits', { expr: "(A ⊕ B ⊕ C)'", U: 'NAND', ent: '2' }], ["(A+B)(C+D)(A'+B'+C') con NOR", { expr: "(A+B)(C+D)(A'+B'+C')", U: 'NOR', ent: 'n' }]] }] },
    { u: 1, n: '05', t: 'Canónicas y Karnaugh', dia: 'Día 4', tarea: 'Tarea #4', tipos: [
      { id: '5A', t: 'Formas canónicas Σm / ΠM', corta: 'De una expresión o tabla a minitérminos y maxitérminos, con la tabla de verdad de respaldo.', muestra: "A'B + BC' + AC → Σm(2,3,5,6,7)",
        desc: 'Pasa de una expresión, de Σm o de ΠM a las dos formas canónicas, con la tabla de verdad como respaldo.',
        campos: [{ id: 'fun', et: 'Función', v: "A'B + BC' + AC", ayuda: 'Expresión, Σm(…) o ΠM(…)' }, { id: 'vars', et: 'Variables (para Σm o ΠM)', v: 'A, B, C', fijo: 1 }],
        ejemplos: [["A'B + BC' + AC", { fun: "A'B + BC' + AC", vars: 'A, B, C' }], ['ΠM(0,2,4,6,7)', { fun: 'ΠM(0, 2, 4, 6, 7)', vars: 'X, Y, Z' }], ['Primos de 3 bits', { fun: 'Σm(2, 3, 5, 7)', vars: 'A, B, C' }], ['Σm(1,3,4,7)', { fun: 'Σm(1, 3, 4, 7)', vars: 'A, B, C' }]] },
      { id: '5B', t: 'Mapa K de 2 a 4 variables', h1: 'Mapa de Karnaugh de 2 a 4 variables', corta: 'SOP y POS mínimas con orden Gray, implicantes primos, esenciales y condiciones don’t care.', muestra: "Σm(0,1,2,5,8,9,10) → B'C' + B'D' + A'C'D",
        desc: 'Ingresa minitérminos o maxitérminos, con o sin don’t care. El simulador llena el mapa, forma los grupos más grandes y separa los implicantes primos de los esenciales.',
        campos: [mins('0, 1, 2, 5, 8, 9, 10'), dc(), juego(4), nvars('2', '3', '4'), forma('Ambas')],
        ejemplos: [['Σm(0,2,4,5,6,7,8,10,13,15)', { mins: '0, 2, 4, 5, 6, 7, 8, 10, 13, 15', dc: '', juego: 'A', n: '4', forma: 'Ambas' }], ['ΠM(0,1,2,3,4,8,12,14,15)', { mins: 'ΠM(0, 1, 2, 3, 4, 8, 12, 14, 15)', dc: '', juego: 'A', n: '4', forma: 'POS' }], ['Σm(0,2,5,7,8,10,13) + d(1,6,15)', { mins: '0, 2, 5, 7, 8, 10, 13', dc: '1, 6, 15', juego: 'A', n: '4', forma: 'Ambas' }], ['Σm(0,1,3,7,8,12,14,15)', { mins: '0, 1, 3, 7, 8, 12, 14, 15', dc: '', juego: 'A', n: '4', forma: 'SOP' }], ['BCD → 2421, bit Y₃', { mins: '5, 6, 7, 8, 9', dc: '10, 11, 12, 13, 14, 15', juego: 'A', n: '4', forma: 'SOP' }], ['3 variables: Σm(0,2,5,7)', { mins: '0, 2, 5, 7', dc: '', juego: 'A', n: '3', forma: 'SOP' }]] },
      { id: '5C', t: 'Mapa K de 5 variables', h1: 'Mapa de Karnaugh de 5 variables', corta: 'Dos capas A = 0 y A = 1 con adyacencia entre capas y don’t care.', muestra: 'Σm(1,5,7,13,15,…) + d(0,4,16,20)',
        desc: 'Dos mapas de 4 × 4, uno por cada valor de la primera variable. Los grupos que ocupan la misma posición en ambas capas eliminan esa variable.',
        campos: [mins('1, 5, 7, 13, 15, 17, 21, 23, 29, 31'), dc('0, 4, 16, 20'), juego(5), forma('SOP')],
        ejemplos: [['T4 3.4 · 14 minitérminos', { mins: '0, 2, 4, 6, 9, 11, 13, 15, 17, 21, 25, 27, 29, 31', dc: '', juego: 'A', forma: 'SOP' }], ['T4 3.5 · con d(0,4,16,20)', { mins: '1, 5, 7, 13, 15, 17, 21, 23, 29, 31', dc: '0, 4, 16, 20', juego: 'A', forma: 'SOP' }]] },
      { id: '5D', t: 'Quine-McCluskey', corta: 'Agrupa por peso, empareja términos que difieren en 1 bit y resuelve la tabla de cobertura.', muestra: 'Σm(0,1,2,5,6,7,8,9,10,14)',
        desc: 'Método tabular completo: agrupar por peso, emparejar los términos que difieren en un bit y resolver la tabla de cobertura.',
        campos: [mins('0, 1, 2, 5, 6, 7, 8, 9, 10, 14'), dc(), juego(5), nvars('3', '4', '5')],
        ejemplos: [['Σm(0,1,2,5,6,7,8,9,10,14)', { mins: '0, 1, 2, 5, 6, 7, 8, 9, 10, 14', dc: '', juego: 'A', n: '4' }], ['Σm(1,3,4,5,9,10,11) + d(6,8)', { mins: '1, 3, 4, 5, 9, 10, 11', dc: '6, 8', juego: 'A', n: '4' }], ['Mayoría Σm(3,5,6,7)', { mins: '3, 5, 6, 7', dc: '', juego: 'A', n: '3' }]] }] },
  ];
  OC.punto = id => id.slice(0, -1) + '.' + id.slice(-1);                 // '10A' → '10.A'
  /* valores iniciales de una pantalla; un campo de ondas guarda varias señales */
  OC.iniciales = t => Object.assign({}, ...t.campos.map(c => typeof c.v === 'object' ? c.v : { [c.id]: c.v }));
  OC.tipo = id => { for (const tema of OC.temas) { const t = tema.tipos.find(x => x.id === id); if (t) return { ...t, tema }; } };
})();
