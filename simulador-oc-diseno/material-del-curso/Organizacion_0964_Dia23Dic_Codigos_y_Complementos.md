<!-- Slide number: 1 -->

UNIVERSIDAD DE SAN CARLOS DE GUATEMALA
Facultad de Ingeniería  •  Escuela de Ciencias y Sistemas

![Usac_logo.png](Picture4.jpg)
Organización Computacional (0964)
Día 2: Códigos Binarios y Complementos
en Base r y Base (r − 1)

Catedrático: Ing. Carlos Lozano
Modalidad: Escuela de Vacaciones — Diciembre 2026
Fecha: Jueves 03 de diciembre de 2026   •   Sesión 2 de 19 (120 minutos)

### Notes:
Portada oficial Día 2. Conectar brevemente con las conversiones vistas en el Día 1 antes de introducir complementos, aritmética con signo, códigos binarios y su aplicación actual en Inteligencia Artificial.

<!-- Slide number: 2 -->

AGENDA DE LA SESIÓN 2  •  120 MINUTOS

![Usac_logo.png](Picture2.jpg)
La sesión integra complementos aritméticos, códigos digitales y su rol en la IA

01
02
03
04
00 – 35 min
35 – 65 min
65 – 95 min
95 – 120 min
Complementos Base r y (r − 1)
Números con Signo y Overflow
Códigos BCD, Gray y ASCII
IA, Videos y Tarea #2 (UEDI)

Definición formal, cálculo rápido en binario, octal, decimal y hexadecimal; sustracción sin préstamo.
Signo-magnitud vs. Complemento a 1 y a 2; rangos en n bits y detección de desbordamiento en hardware.
Códigos pesados y no pesados, suma BCD con corrección (+6), transiciones de 1 bit en Gray y paridad.
5 aplicaciones reales en Inteligencia Artificial, recursos en YouTube y lineamientos de los 20 ejercicios.

Objetivo operativo: Al finalizar los 120 minutos, el estudiante calculará complementos en cualquier base, ejecutará restas con signo detectando overflow y codificará datos en BCD, Gray y ASCII.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
2 / 16

### Notes:
Distribución sugerida para los 120 minutos del Día 2. Reservar los últimos 10 minutos para explicar los 5 ejemplos en IA y los 20 ejercicios de la Tarea #2 en UEDI.

<!-- Slide number: 3 -->

UNIDAD 1  •  COMPLEMENTOS ARITMÉTICOS

![Usac_logo.png](Picture2.jpg)
Los complementos transforman la resta hardware en una suma con acarreo controlado

Complemento a la Base Disminuida: (r − 1)
Complemento a la Base: (r)

C_{r-1}(N) = (r^n − r^(−m)) − N
C_r(N) = r^n − N = C_{r-1}(N) + r^(−m)
• Parámetros: n = dígitos enteros, m = dígitos fraccionarios de N en base r.
• Regla práctica: Restar cada dígito individualmente del dígito máximo (r − 1).
• En Base 10 (C9): Cada dígito d se reemplaza por (9 − d).
• En Base 2 (C1): Invertir cada bit (0 → 1 y 1 → 0) mediante compuerta NOT.
• Particularidad: Produce doble representación del cero (+0 y −0).
• Definición: Si N = 0, su complemento a r es 0; si N ≠ 0, equivale a r^n − N.
• Método 1: Calcular C_{r-1}(N) y sumar 1 en la posición menos significativa (r^−m).
• Método 2 (Binario rápido): Copiar bits de derecha a izquierda hasta el primer '1' e invertir los demás.
• Ventaja clave: Cero único (0000...0), simplificando la ALU del procesador.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
3 / 16

### Notes:
Morris Mano Cap. 1: Enfatizar que para números con parte fraccionaria, sumar '1' al complemento (r-1) significa sumar r^(-m) en la última columna fraccionaria, NO en la columna de las unidades.

<!-- Slide number: 4 -->

UNIDAD 1  •  CÁLCULO EN MÚLTIPLES BASES

![Usac_logo.png](Picture2.jpg)
La misma regla algebraica aplica a decimal, binario, octal y hexadecimal

| Base (r) | Número Original (N) | n / m | Complemento (r − 1) | Complemento (r) |
| --- | --- | --- | --- | --- |
| Base 10 | 012398₁₀ | n=6, m=0 | C₉ = 987601₁₀ | C₁₀ = 987602₁₀ |
| Base 10 | 54.670₁₀ | n=2, m=3 | C₉ = 45.329₁₀ | C₁₀ = 45.330₁₀ |
| Base 2 | 1011000₂ | n=7, m=0 | C₁ = 0100111₂ | C₂ = 0101000₂ |
| Base 2 | 0.0110₂ | n=0, m=4 | C₁ = 0.1001₂ | C₂ = 0.1010₂ |
| Base 8 | 3450₈ | n=4, m=0 | C₇ = 4327₈ | C₈ = 4330₈ |
| Base 16 | 2A0F₁₆ | n=4, m=0 | C₁₅ = D5F0₁₆ | C₁₆ = D5F1₁₆ |

Advertencia de examen: Los ceros a la izquierda SÍ forman parte de n (ej. 012398₁₀ tiene n = 6, su C₉ empieza en 9).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
4 / 16

### Notes:
Recalcar el ejemplo de 012398_10 y 0.0110_2. En el ejemplo hexadecimal 2A0F_16, recordar que F=15, por lo que C15 se obtiene restando cada dígito de 15 (F): F-2=D, F-A=5, F-0=F, F-F=0.

<!-- Slide number: 5 -->

UNIDAD 1  •  ARITMÉTICA CON SIGNO EN n BITS

![Usac_logo.png](Picture2.jpg)
El Complemento a 2 domina el hardware moderno por su cero único y rango asimétrico

Signo y Magnitud
Complemento a 1 (C₁)
Complemento a 2 (C₂)
• Bit MSB: 0 = (+), 1 = (−).
• Rango n=8: −127 a +127.
• Cero doble: 00000000 y 10000000.
• Hardware complejo: requiere sumador y restador separados según signos.
• Negativo: invertir todos los bits.
• Rango n=8: −127 a +127.
• Cero doble: 00000000 y 11111111.
• Aritmética: requiere suma de acarreo circular (end-around carry).
• Negativo: invertir bits + 1.
• Rango n=8: −128 a +127 (asimétrico).
• Cero único: solo 00000000.
• Estándar universal en CPUs, GPUs y cuantización INT8 de IA.

REGLA DE DETECCIÓN DE OVERFLOW (DESBORDAMIENTO) EN COMPLEMENTO A 2
1) Solo puede ocurrir overflow cuando ambos operandos tienen el MISMO signo.
2) Existe overflow si al sumar dos positivos el resultado tiene MSB = 1, o si al sumar dos negativos el resultado tiene MSB = 0 (equivale a: C_in(MSB) XOR C_out(MSB) = 1).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
5 / 16

### Notes:
Explicar la diferencia entre Acarreo (Carry) y Desbordamiento (Overflow). En aritmética sin signo, Carry=1 indica overflow. En Complemento a 2 con signo, Carry=1 puede ser completamente normal (ej. +5 + (-3) = +2 genera Carry=1 que se descarta sin overflow).

<!-- Slide number: 6 -->

EJEMPLO GUIADO EN CLASE  •  SUSTRACCIÓN EN HARDWARE

![Usac_logo.png](Picture2.jpg)
El acarreo final indica si el resultado es positivo o requiere recomplementación

Caso A: M ≥ N  →  (+84) − (+52) en 8 bits
Caso B: M < N  →  (+52) − (+84) en 8 bits
M = +84  →  0101 0100₂
N = +52  →  0011 0100₂
C₂(N)    →  1100 1100₂  (−52)

Suma:       0101 0100
          + 1100 1100
          ───────────
          [1] 0010 0000₂
M = +52  →  0011 0100₂
N = +84  →  0101 0100₂
C₂(N)    →  1010 1100₂  (−84)

Suma:       0011 0100
          + 1010 1100
          ───────────
          [0] 1110 0000₂

Acarreo = 1 → Se descarta el bit 9.
Resultado: 0010 0000₂ = +32₁₀ (Positivo, sin overflow).
Acarreo = 0 → Resultado negativo en C₂.
C₂(1110 0000) = 0010 0000₂ → Valor: −32₁₀.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
6 / 16

### Notes:
Mostrar que si se usara Complemento a 1 en lugar de Complemento a 2: en el Caso A el acarreo 1 se sumaría al LSB (end-around carry), y en el Caso B no habría acarreo pero el resultado estaría en C1.

<!-- Slide number: 7 -->

UNIDAD 1  •  CÓDIGOS DECIMALES CODIFICADOS EN BINARIO

![Usac_logo.png](Picture2.jpg)
Los códigos BCD preservan la exactitud decimal sacrificando densidad de bits

| Dígito | BCD 8421 | Exceso-3 | Aiken 2421 |
| --- | --- | --- | --- |
| 0 | 0000 | 0011 | 0000 |
| 1 | 0001 | 0100 | 0001 |
| 2 | 0010 | 0101 | 0010 |
| 3 | 0011 | 0110 | 0011 |
| 4 | 0100 | 0111 | 0100 |
| 5 | 0101 | 1000 | 1011 |
| 6 | 0110 | 1001 | 1100 |
| 7 | 0111 | 1010 | 1101 |
| 8 | 1000 | 1011 | 1110 |
| 9 | 1001 | 1100 | 1111 |

Propiedades Estructurales
• BCD 8421: Código pesado; los códigos 1010 a 1111 son inválidos (6 estados sin uso).
• Exceso-3: No pesado y autocomplementario (el C₁ del código equivale al C₉ del dígito).
• Aiken 2421: Código pesado y autocomplementario; útil en aritmética decimal.

Regla de Suma en BCD 8421 (Corrección +6)
Ejemplo: 8 + 5 = 13 en BCD
  1000 (8) + 0101 (5) = 1101 (13 > 9 → Inválido)
  Sumar 0110 (+6): 1101 + 0110 = 0001 0011 (1  3)
Regla: Si la suma de 4 bits es > 9 o genera acarreo C_out = 1, sumar 0110₂ para saltar los 6 estados prohibidos.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
7 / 16

### Notes:
Destacar por qué se suma 6 (0110): porque entre 1001 (9) y 1111 (15) hay 6 combinaciones no válidas en BCD; al sumar 6 se fuerza el acarreo hacia la siguiente década decimal.

<!-- Slide number: 8 -->

UNIDAD 1  •  CÓDIGOS REFLEJADOS Y ALFANUMÉRICOS

![Usac_logo.png](Picture2.jpg)
El código Gray evita errores transitorios de múltiples bits; ASCII añade paridad

Código Gray (Distancia de Hamming = 1)
Código ASCII (7 bits) y Detección de Errores
• Propiedad crítica: Entre dos números consecutivos solo cambia exactamente 1 bit.
• Problema que resuelve: En binario natural 011 (3) → 100 (4) cambian 3 bits a la vez; un desfase mecánico leería valores erróneos.
• Binario → Gray: G_{n-1} = B_{n-1} ; G_i = B_{i+1} XOR B_i.
• Gray → Binario: B_{n-1} = G_{n-1} ; B_i = B_{i+1} XOR G_i.
• Estándar ASCII: 7 bits codifican 128 caracteres (control 0–31, imprimibles 32–127).
• Ejemplos clave: '0' = 48 (0x30), 'A' = 65 (0x41), 'a' = 97 (0x61).
• Bit de Paridad (8.º bit): Agrega redundancia para detectar errores de transmisión de 1 bit.
• Paridad Par vs. Impar: El total de unos en los 8 bits debe ser par o impar respectivamente.

Ejemplo de conversión (3 bits):
  Binario: 000, 001, 010, 011, 100, 101, 110, 111
  Gray:    000, 001, 011, 010, 110, 111, 101, 100
  (Note el salto 3→4: 010 ↔ 110, solo cambia el MSB)

Ejemplo: Carácter 'A' = 1000001₂ (tiene 2 unos)
  • Con Paridad Par:   01000001₂  (total = 2 unos)
  • Con Paridad Impar: 11000001₂  (total = 3 unos)

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
8 / 16

### Notes:
Explicar la diferencia entre código reflectante (Gray) y código de detección de errores. Mencionar que el bit de paridad detecta errores simples (1, 3, 5 bits invertidos), pero no errores dobles.

<!-- Slide number: 9 -->

CONEXIÓN INDUSTRIAL  •  INTELIGENCIA ARTIFICIAL MODERNA

![Usac_logo.png](Picture2.jpg)
Cinco aplicaciones directas de códigos binarios y complementos en sistemas de IA

1. Cuantización INT8 / INT4 en C₂
2. Acumuladores 32-bit y Overflow
3. Gray en SNN y Visión 3D
LLMs y Edge AI comprimen pesos de FP16 a enteros con signo de 8 bits [−128, +127] en Complemento a 2, reduciendo hasta 75% la memoria y permitiendo usar el mismo sumador hardware.
En NPUs y Tensor Cores, los productos escalares INT8 se acumulan en registros C₂ de 32 bits para evitar desbordamientos antes de recuantizar la activación.
Elimina el 'acantilado de Hamming' en hardware neuromórfico (SpiNNaker) y evita saltos erróneos al proyectar patrones de luz estructurada 3D en robótica.

4. Codificación One-Hot en ML y FPGAs
5. Distancia de Hamming en HD-CAM
Representación binaria de un único bit activo ('1') por clase o estado; estándar para vectores categóricos en redes neuronales y máquinas de estado en FPGAs.
Memorias asociativas tolerantes a fallos usan códigos One-Hot o Gray para medir similitud aproximada bit a bit en clasificadores de secuencias genéticas y búsqueda rápida.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
9 / 16

### Notes:
Fuentes técnicas verificadas: MathWorks (INT8 Quantization), SemiAnalysis (Two's Complement in AI Hardware), arXiv 2026 (Spiking Neural Networks & Gray Code), AllAboutCircuits (One-Hot vs Gray), arXiv HD-CAM.

<!-- Slide number: 10 -->

MATERIAL AUDIOVISUAL  •  REPASO EN YOUTUBE

![Usac_logo.png](Picture2.jpg)
Seis videos en español recomendados para reforzar complementos y códigos del Día 2

| # | Tema | Título del Video y Canal | Enlace Directo |
| --- | --- | --- | --- |
| 1 | C₁ y C₂ | Cómo Expresar un Número Negativo en Binario (Germán Gutiérrez) | https://www.youtube.com/watch?v=flXd199QR5c |
| 2 | C₁ y C₂ | Complemento a 1 y complemento a 2 (TV UnADM) | https://www.youtube.com/watch?v=hPgBDtlrDZc |
| 3 | Operaciones | Complemento a 1 y a 2 - Electrónica Digital | https://www.youtube.com/watch?v=1ke225uXKoI |
| 4 | BCD y Gray | Electrónica Digital I: Código BCD y Código GRAY | https://www.youtube.com/watch?v=LnQFsWT44Yw |
| 5 | Códigos | Circuitos Lógicos - Código BCD, Gray y ASCII | https://www.youtube.com/watch?v=AHm-ZZQXSp8 |
| 6 | Gray / Hardware | Código Gray: Transiciones de 1 bit y sensores rotativos | https://www.youtube.com/watch?v=ZPkotAUWYiA |

Material de apoyo para la resolución de la Tarea #2.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
10 / 16

### Notes:
Todos los enlaces de YouTube fueron verificados. El video #1 cubre paso a paso la conversión de negativo a decimal y viceversa; los videos #4, #5 y #6 refuerzan BCD, Exceso-3, Gray y ASCII.

<!-- Slide number: 11 -->

CIERRE DEL DÍA 2  •  SÍNTESIS Y PRÓXIMA SESIÓN

![Usac_logo.png](Picture2.jpg)
Evitar confundir acarreo con overflow y dominar los códigos prepara el Álgebra de Boole

Trampas Frecuentes en Examen
Lectura y Ruta hacia el Día 3
• Omitir ceros a la izquierda: Cambiar el ancho de palabra n altera por completo el complemento a r o (r − 1).
• Confundir Carry con Overflow: En C₂, un acarreo final C_out = 1 al sumar signos opuestos NO es error.
• Olvidar la corrección +6 en BCD: Dejar resultados entre 1010 y 1111 sin sumar 0110 invalida la suma decimal.
• Mezclar Binario y Gray: Convertir un número usando pesos 8-4-2-1 cuando está codificado en Gray.
• Texto guía (Morris Mano): Repasar Capítulo 1 (Secciones 1.5 a 1.8: Complementos, números con signo y códigos binarios).
• Texto de referencia (Taub & Schilling): Revisar representación en códigos reflejados y detección de errores.
• Próxima sesión (Día 3 — Viernes 04/Dic): Lógica binaria, Compuertas Lógicas (AND, OR, NOT, NAND, NOR, XOR) y Postulados del Álgebra de Boole.
• Actividad pendiente: Completar los 20 ejercicios de la Tarea #2 y subirlos al portal UEDI.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
11 / 16

### Notes:
Cierre conceptual del Día 2 antes de presentar los lineamientos y los 20 ejercicios complejos de la Tarea #2 para UEDI.

<!-- Slide number: 12 -->

TAREA #2 PARA CASA  •  PORTAL UEDI

![Usac_logo.png](Picture2.jpg)
Veinte ejercicios de nivel complejo evalúan el dominio integral del Día 2

| Bloque | Tema Evaluado | Ejercicios | Diapositiva |
| --- | --- | --- | --- |
| Tema 1 | Complementos en Base r y Base (r − 1) | 5 complejos | Lámina 13 |
| Tema 2 | Aritmética con Signo y Detección de Overflow | 5 complejos | Lámina 14 |
| Tema 3 | Códigos BCD, Exceso-3, 2421 y Suma Decimal | 5 complejos | Lámina 15 |
| Tema 4 | Código Gray, ASCII, Paridad y Cuantización IA | 5 complejos | Lámina 16 |
Especificaciones de Entrega en UEDI
• Plataforma: Subir un único archivo en formato PDF al buzón de tareas de UEDI.
• Nomenclatura: Carne_Apellido_Nombre_Tarea2_0964.pdf.
• Carátula formal: Universidad, Facultad, Curso (0964), Catedrático (Ing. Carlos Lozano), Carné y Fecha.
• Procedimiento obligatorio: Mostrar cada paso de complemento, acarreo, corrección +6 o XOR; respuestas sin procedimiento no tendrán validez.
• Notación estricta: Indicar siempre el ancho en bits (n) y los subíndices de base o código.

Total: 20 ejercicios de nivel ingeniería.
Se recomienda verificar los resultados con la tabla de potencias y reglas de paridad.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
12 / 16

### Notes:
Instrucciones de entrega en UEDI. Recuerde indicar a los estudiantes la hora límite de cierre del buzón en el portal.

<!-- Slide number: 13 -->

TAREA #2 (UEDI)  •  TEMA 1 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 1: Complementos en Base r y Base Disminuida (r − 1)

1.1) Calcule el complemento a 9 y complemento a 10 de N = 00489.070₁₀ (respete los ceros iniciales y finales exactos: n = 5, m = 3).

1.2) Obtenga el complemento a 1 y complemento a 2 de N = 00101100.010100₂ (ancho fijo n = 8, m = 6) usando el método directo.

1.3) Determine el complemento a 7 y complemento a 8 de N = 7045.320₈ y verifique sumando N + C₈(N).

1.4) Encuentre el complemento a 15 y complemento a 16 de N = 0F9A.C0₁₆ (n = 4, m = 2).

1.5) En base r = 5, calcule el complemento a 4 y el complemento a 5 de N = 4032.14₅. Demuestre que C₅(N) + N = 5⁴.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
13 / 16

### Notes:
CLAVE TEMA 1:
1.1) C9 = 99510.929_10 ; C10 = 99510.930_10
1.2) C1 = 11010011.101011_2 ; C2 = 11010011.101100_2
1.3) C7 = 0732.457_8 ; C8 = 0732.460_8 (Suma = 10000.000_8)
1.4) C15 = F065.3F_16 ; C16 = F065.40_16
1.5) C4 = 0412.30_5 ; C5 = 0412.31_5 (4032.14_5 + 0412.31_5 = 10000.00_5 = 5^4)

<!-- Slide number: 14 -->

TAREA #2 (UEDI)  •  TEMA 2 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 2: Aritmética Binaria con Signo y Detección de Overflow

2.1) En registros de 8 bits con signo en Complemento a 2, realice (+47) − (+98) mediante suma de complemento. Indique acarreo final y valor decimal.

2.2) En registros de 8 bits en Complemento a 2, ejecute (−76) + (−65). Determine si existe overflow y explique qué ocurre con C_in(MSB) y C_out(MSB).

2.3) Realice (+93) − (+41) en 8 bits utilizando Complemento a 1 (incluya la suma del acarreo circular / end-around carry).

2.4) Dado el patrón de 8 bits 1001 1011₂, interprete su valor decimal si representa: a) Sin signo, b) Signo-Magnitud, c) C₁, d) C₂.

2.5) Determine el rango exacto (mínimo y máximo) de un registro de 12 bits en Complemento a 2 y exprese −2048₁₀ en binario de 12 bits.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
14 / 16

### Notes:
CLAVE TEMA 2:
2.1) 00101111 + 10011110 = 11001101_2 (C_out=0, sin overflow) -> C2(11001101) = 00110011 = -51_10.
2.2) (-76)=10110100, (-65)=10111111 -> Suma = [1] 01110011 (+115). SÍ hay overflow (-141 < -128): C_in(MSB)=0, C_out(MSB)=1.
2.3) 01011101 + 11010110 = [1] 00110011 -> +1 (end-around) = 00110100_2 = +52_10.
2.4) a) 155, b) -27, c) -100, d) -101.
2.5) Rango: [-2048, +2047]. -2048_10 en 12 bits C2 = 1000 0000 0000_2.

<!-- Slide number: 15 -->

TAREA #2 (UEDI)  •  TEMA 3 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 3: Códigos BCD 8421, Exceso-3, Aiken 2421 y Suma Decimal

3.1) Codifique el número 947.58₁₀ simultáneamente en: a) BCD 8421, b) Exceso-3, y c) Código Aiken 2421.

3.2) Efectúe la suma en BCD 8421 de 786₁₀ + 459₁₀ mostrando explícitamente en qué décadas ocurre corrección (+0110) y por qué.

3.3) Realice la resta decimal 634₁₀ − 287₁₀ utilizando el método del complemento a 9 en código Exceso-3 (demuestre la autocomplementariedad).

3.4) Valide si la trama BCD 1001 1010 0101 1100₂ es legal; identifique los cuartetos inválidos y explique por qué existen 6 estados prohibidos.

3.5) Construya la suma en BCD de 999₁₀ + 001₁₀ de 12 bits y trace la propagación completa del acarreo década por década.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
15 / 16

### Notes:
CLAVE TEMA 3:
3.1) BCD: 1001 0100 0111 . 0101 1000 | XS-3: 1100 0111 1010 . 1000 1011 | 2421: 1111 0100 1101 . 1011 1110.
3.2) 786+459=1245: Unidades 6+9=15 (1111>9 -> +6 = 0101 + C=1); Decenas 8+5+1=14 (1110>9 -> +6 = 0100 + C=1); Centenas 7+4+1=12 (1100>9 -> +6 = 0010 + C=1) -> 0001 0010 0100 0101.
3.3) C9(287)=712 (invertir bits de XS-3 de 287). 634 + 712 = 1346 -> +1 (end-around) = 347_10.
3.4) Inválidos: 1010 (10) y 1100 (12). Solo se usan 10 de 16 estados posibles con 4 bits.
3.5) Cada década suma 9+1=10 (1010>9), corrige +6 -> 0000 con C=1 hacia la siguiente década -> 0001 0000 0000 0000.

<!-- Slide number: 16 -->

TAREA #2 (UEDI)  •  TEMA 4 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 4: Código Gray, ASCII, Paridad y Cuantización en IA

4.1) Convierta el número binario B = 10110110₂ a Código Gray de 8 bits aplicando compuertas XOR paso a paso.

4.2) Convierta el Código Gray G = 11010011_Gray a Binario natural de 8 bits y exprese su valor en decimal sin signo y en hexadecimal.

4.3) Codifique la cadena "IA26" en ASCII de 8 bits añadiendo el bit MSB de Paridad Par a cada carácter (indique el resultado en hexadecimal).

4.4) Calcule la distancia de Hamming entre A = 10110100₂ y B = 11100111₂. Explique por qué un código Gray de 4 bits garantiza distancia 1 en transiciones.

4.5) (Caso IA) Un peso neuronal en INT8 (C₂) vale q = −120₁₀ y el gradiente acumulado suma Δ = −15₁₀. Calcule la suma binaria en 8 bits y demuestre el overflow si no se usa un acumulador de 32 bits.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
16 / 16

### Notes:
CLAVE TEMA 4:
4.1) B=10110110 -> G = 1 1101101_Gray (11101101).
4.2) G=11010011 -> B = 10011101_2 = 157_10 = 9D_16.
4.3) 'I'=49_16 (01001001, 3 unos -> Par=1 -> C9_16); 'A'=41_16 (2 unos -> Par=0 -> 41_16); '2'=32_16 (3 unos -> Par=1 -> B2_16); '6'=36_16 (4 unos -> Par=0 -> 36_16).
4.4) A XOR B = 01010011 -> 4 bits distintos (Distancia de Hamming = 4).
4.5) -120 = 10001000_2; -15 = 11110001_2. Suma 8 bits = [1] 01111001 = +121_10 (signo invertido por overflow, C_in(MSB)=0 != C_out(MSB)=1). En 32 bits da -135_10.
