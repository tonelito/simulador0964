<!-- Slide number: 1 -->

![Usac_logo.png](Picture2.jpg)
UNIVERSIDAD DE SAN CARLOS DE GUATEMALA
Facultad de Ingeniería  •  Escuela de Ciencias y Sistemas
Organización Computacional (0964)

Día 1: Presentación del Curso, Bases Numéricas y Conversiones
Catedrático: Ing. Carlos Lozano   |   Escuela de Vacaciones — Diciembre 2026
Miércoles 02 de diciembre de 2026   •   Sesión 1 de 19 (120 minutos)

### Notes:
Diapositiva de portada editable. Para futuras sesiones (Días 2 a 19), actualice únicamente el subtítulo del tema y la fecha/número de sesión.
Fuente: Programa oficial del curso Organización Computacional (Código 0964), USAC.

<!-- Slide number: 2 -->

AGENDA DE LA SESIÓN 1  •  120 MINUTOS

![Usac_logo.png](Picture2.jpg)
La sesión de 120 minutos integra el encuadre del curso y la base numérica digital

BLOQUE 01  •  0 – 20 min

BLOQUE 02  •  20 – 50 min

BLOQUE 03  •  50 – 90 min

BLOQUE 04  •  90 – 120 min
Encuadre del Curso
Programa oficial 0964, calendario de 19 sesiones, ponderación de zona y reglas del curso.
Sistemas Posicionales
Bases 2, 8, 10 y 16. Notación polinomial, pesos posicionales, bit más y menos significativo.
Métodos de Conversión
Divisiones sucesivas entre base r y agrupamiento directo binario ↔ octal / hexadecimal.
Taller Guiado y Cierre
Resolución de ejercicios en clase, errores frecuentes y asignación de práctica (Cap. 1 Mano).

Objetivo de hoy: Al finalizar la sesión, el estudiante convertirá cantidades enteras entre las bases 2, 8, 10 y 16 con precisión.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
2 / 15

### Notes:
Mantener estricto control del tiempo: los primeros 20 minutos son suficientes para establecer reglas claras y pasar directamente a la Unidad 1 (Bases Numéricas).
Plantilla reutilizable: modifique los 4 bloques de tiempo según el tema del día.

<!-- Slide number: 3 -->

MAPA CURRICULAR  •  ESCUELA DE VACACIONES DICIEMBRE 2026

![Usac_logo.png](Picture2.jpg)
Tres unidades progresivas llevan de la compuerta lógica a la arquitectura Von Neumann

UNIDAD 1  •  Días 1 al 8 (16 horas)
Lógica Combinacional

UNIDAD 2  •  Días 9 al 14 (12 horas)
Lógica Secuencial

UNIDAD 3  •  Días 15 al 19 (10 horas)
Transferencia entre Registros
▸  Bases numéricas y códigos binarios
▸  Complementos en base r y (r - 1)
▸  Álgebra de Boole y compuertas lógicas
▸  Mapas de Karnaugh y simplificación
▸  Bloques MSI: sumadores, MUX, decodificadores
▸  Feedback digital y principio de memoria
▸  Latches SR y Flip-Flops (JK, D, T)
▸  Diagramas de tiempo y de estado (Mealy/Moore)
▸  Síntesis de circuitos secuenciales síncronos
▸  Contadores, registros MSI/LSI y familias TTL/CMOS
▸  Concepto e importancia de L.T.R.
▸  Microoperaciones y macrooperaciones
▸  Buses de datos y herramientas L.T.R.
▸  Diseño de ruta de datos y control
▸  CPU básico en tecnología Von Neumann
Distribución de las 19 sesiones efectivas (38 horas netas — sin asuetos 1, 24, 25 y 31 de diciembre):
Unidad 1: 8 sesiones (42%)
Unidad 2: 6 sesiones (32%)
Unidad 3 + Final: 5 sesiones (26%)

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
3 / 15

### Notes:
Fuente: Contenido oficial de las Unidades 1, 2 y 3 del Programa_de_Curso_0964.pdf.
Recordar a los estudiantes que la modalidad intensiva de diciembre cubre el mismo contenido semestral en 19 días hábiles de 120 minutos.

<!-- Slide number: 4 -->

REGLAMENTO DEL CURSO  •  PONDERACIÓN Y TEXTOS

![Usac_logo.png](Picture2.jpg)
La zona acumula 75 puntos y exige constancia diaria en parciales y laboratorio

| Actividad de Evaluación | Fecha / Frecuencia | Punteo |
| --- | --- | --- |
| 3 Exámenes Parciales (15 pts c/u) | Días 8(11Dic), 13(18Dic) y 17(28Dic) | 45 pts |
| Exámenes Cortos y Tareas | Continuo en clase | 04 pts |
| Laboratorio del Curso | Prácticas y proyecto | 26 pts |
| Examen Final Acumulativo | Día 19 (Mié 30/Dic) | 25 pts |
| TOTAL DEL CURSO | Zona 75 + Final 25 | 100 pts |

BIBLIOGRAFÍA OFICIAL DEL PROGRAMA
LIBRO DE TEXTO
Mano, M. Morris — “Lógica digital y diseño de computadores”
Editorial McGraw-Hill, 1ra Edición.
LIBRO DE REFERENCIA
Taub & Schilling — “Diseño Digital”
Editorial Hispano-Europea, 1ra Edición.
Nota: El ritmo intensivo implica un parcial cada 4 o 5 días hábiles. La asistencia y entrega puntual de tareas y laboratorio son determinantes.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
4 / 15

### Notes:
Fuente: Tabla de ponderación y bibliografía oficial de Programa_de_Curso_0964.pdf.
Aclarar horarios de laboratorio y canales de comunicación con auxiliares.

<!-- Slide number: 5 -->

![Usac_logo.png](Picture1.jpg)
UNIDAD 1  •  LÓGICA COMBINACIONAL
Bases Numéricas y Conversiones entre Sistemas

Fundamento matemático para representar, operar y codificar información en circuitos digitales.

### Notes:
Separador de unidad reutilizable. Cambiar el número de unidad y título según corresponda.

<!-- Slide number: 6 -->

UNIDAD 1  •  SISTEMAS POSICIONALES

![Usac_logo.png](Picture2.jpg)
Cuatro sistemas posicionales estructuran la representación de datos en electrónica digital

| Sistema | Base (r) | Símbolos Válidos | Uso Principal en Hardware | Equivalente (13₁₀) |
| --- | --- | --- | --- | --- |
| Binario | 2 | 0, 1 | Estados físicos de voltaje (Alto/Bajo) en compuertas | 1101₂ |
| Octal | 8 | 0, 1, 2, 3, 4, 5, 6, 7 | Agrupación compacta de palabras de 3 bits | 15₈ |
| Decimal | 10 | 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 | Interfaz humana y entrada/salida estándar | 13₁₀ |
| Hexadecimal | 16 | 0–9 y A, B, C, D, E, F | Direcciones de memoria, registros y bytes (4 bits) | D₁₆ |
Regla de oro: En cualquier sistema base r, existen exactamente r símbolos distintos, cuyo valor máximo individual es (r - 1).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
6 / 15

### Notes:
Destacar por qué hexadecimal es el lenguaje cotidiano en Organización Computacional: un dígito hexadecimal representa exactamente 4 bits (un nibble) y dos dígitos representan 1 byte (8 bits).

<!-- Slide number: 7 -->

UNIDAD 1  •  CONVERSIÓN BASE R A DECIMAL

![Usac_logo.png](Picture2.jpg)
Cada dígito multiplica su valor por una potencia creciente de la base r

Notación Polinomial:   N₁₀  =  dₙ₋₁·rⁿ⁻¹  +  ···  +  d₂·r²  +  d₁·r¹  +  d₀·r⁰
1
Peso: 2³ = 8
1 × 8 = 8
1
Peso: 2² = 4
1 × 4 = 4
0
Peso: 2¹ = 2
0 × 2 = 0
1
Peso: 2⁰ = 1
1 × 1 = 1
MSB (Bit más significativo)
LSB (Bit menos significativo)
Suma de productos:   8 + 4 + 0 + 1  =  13₁₀     (por lo tanto, 1101₂ = 13₁₀)

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
7 / 15

### Notes:
Recalcar los conceptos de MSB (Most Significant Bit) y LSB (Least Significant Bit), ya que serán fundamentales en aritmética binaria, complementos y diseño de sumadores.

<!-- Slide number: 8 -->

UNIDAD 1  •  ESTRATEGIAS DE CONVERSIÓN

![Usac_logo.png](Picture2.jpg)
Las divisiones sucesivas y el agrupamiento de bits agilizan toda conversión

MÉTODO A: Decimal → Base r
Para partes enteras (ej. 10 → 2, 8 ó 16)

MÉTODO B: Binario ↔ Octal / Hex
Conversión directa por potencias de 2
1. Dividir: Divida el número entero decimal entre la base destino r.
2. Registrar: Anote el residuo obtenido (estará entre 0 y r - 1).
3. Repetir: Tome el cociente entero y vuelva a dividir entre r hasta llegar a cociente 0.
4. Leer: Ordene los residuos del último al primero (de abajo hacia arriba).
Regla Octal (2³): Agrupe los bits en bloques de 3 de derecha a izquierda.
Regla Hex (2⁴): Agrupe los bits en bloques de 4 de derecha a izquierda.
Relleno: Si el bloque izquierdo queda incompleto, agregue ceros a la izquierda.
Sustitución: Reemplace cada bloque por su dígito octal (0–7) o hexadecimal (0–F).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
8 / 15

### Notes:
Explicar que para convertir entre Octal y Hexadecimal lo más seguro es pasar primero por Binario como puente intermedio (Octal → Binario → Hexadecimal).

<!-- Slide number: 9 -->

EJEMPLO GUIADO EN CLASE  •  PLANTILLA REUTILIZABLE

![Usac_logo.png](Picture2.jpg)
Tres pasos sistemáticos convierten cualquier entero decimal a binario y hexadecimal

Problema modelo: Convertir el número decimal  45₁₀  a su representación en Binario (Base 2) y Hexadecimal (Base 16).
| Paso 1: División (÷ 2) | Cociente | Residuo |
| --- | --- | --- |
| 45 ÷ 2 | 22 | 1 (LSB) |
| 22 ÷ 2 | 11 | 0 |
| 11 ÷ 2 | 5 | 1 |
| 5 ÷ 2 | 2 | 1 |
| 2 ÷ 2 | 1 | 0 |
| 1 ÷ 2 | 0 | 1 (MSB) |

PASO 2: Lectura y Conversión a Hexadecimal
• Lectura de residuos (abajo → arriba):  101101₂
• Agrupando en 4 bits (rellenar izquierda):  0010  |  1101
• Equivalente Hexadecimal:  0010₂ = 2₁₆  y  1101₂ = 13₁₀ = D₁₆

PASO 3: Respuesta y Verificación Rápida
45₁₀  =  101101₂  =  2D₁₆
Comprobación:  (2 × 16¹) + (13 × 16⁰)  =  32 + 13  =  45₁₀  ✓

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
9 / 15

### Notes:
Esta diapositiva funciona como plantilla de ejercicio resuelto. Duplíquela en futuras clases para presentar ejemplos paso a paso de Mapas de Karnaugh, diseño secuencial o microoperaciones.

<!-- Slide number: 10 -->

CIERRE DEL DÍA 1  •  RECOMENDACIONES Y PRÁCTICA

![Usac_logo.png](Picture2.jpg)
Evitar errores de lectura en residuos y preparar complementos consolida el Día 1

TRAMPAS COMUNES Y TIPS DE EXAMEN

PRÁCTICA SUGERIDA Y PRÓXIMA SESIÓN
⚠  Invertir el orden de los residuos: El primer residuo obtenido es siempre el bit menos significativo (LSB). Léalo de abajo hacia arriba.
⚠  Agrupar de izquierda a derecha: En binario → octal/hex, siempre agrupe de derecha a izquierda a partir del punto decimal.
⚠  Símbolos fuera de base: Un número como 289₈ es inválido porque el dígito 8 y 9 no existen en base 8.
▸  Lectura recomendada:
Morris M. Mano — Capítulo 1: Sistemas Binarios (secciones 1.1 a 1.4).
▸  Práctica en casa:
Realizar 5 conversiones completas entre bases 10, 2, 8 y 16 (incluyendo verificación polinomial).
▸  Día 2 (Jueves 03/Dic):
Códigos binarios (BCD, Gray) y aritmética con complementos en base r y base disminuida (r - 1).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
10 / 15

### Notes:
Cierre de la sesión 1. Recordar a los estudiantes traer calculadora básica (o practicar cálculo manual, ya que en los parciales se evalúa el procedimiento completo).

<!-- Slide number: 11 -->

TAREA EN CASA #1  •  ENTREGA EN PLATAFORMA UEDI

![image.png](Picture2.jpg)
Ejercicios del Día 1

4 TEMAS EVALUADOS
Bases, Conversiones y Álgebra de Bases
20 EJERCICIOS
5 Problemas Complejos por Tema
PORTAL UEDI
Entrega Digital en Formato PDF hecho a mano
Criterios de Resolución y Rigor
• Procedimiento completo obligatorio: mostrar divisiones, multiplicaciones fraccionarias y agrupamientos de bits.
• Precisión fraccionaria: calcular hasta 6 dígitos después del punto o indicar período exacto si es recurrente.
• Notación estricta: indicar siempre la base como subíndice en cada resultado final (ej. 1011.01₂).
• Prohibido entregar únicamente respuestas directas de calculadora; respuesta sin desarrollo vale 0 pts.
Especificaciones de Subida a UEDI
• Formato único: un solo archivo PDF legible (elaborado a mano escaneado en alta resolución o en LaTeX/Word).
• Nomenclatura: Carne_ApellidoNombre_Tarea1_0964.pdf (ej. 202401234_PerezJuan_Tarea1_0964.pdf).
• Carátula formal: incluir nombre completo, carné, sección, fecha y nombre del catedrático (Ing. Carlos Lozano).
• Plazo de entrega: subir al buzón de Tareas en UEDI antes de iniciar la sesión del Día 2 (120 min previos).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
11 / 15

### Notes:
Notas para el Ing. Carlos Lozano: Esta lámina introduce la Tarea #1 (20 ejercicios complejos: 5 por cada tema visto en el Día 1) y establece las reglas formales de entrega en UEDI. Puede ajustar la fecha/hora exacta del buzón en UEDI según su horario de clase.

<!-- Slide number: 12 -->

TAREA #1  •  TEMA 1 DE 4: SISTEMAS POSICIONALES Y EXPANSIÓN POLINOMIAL

![image.png](Picture2.jpg)
Cinco ejercicios de conversión desde bases estándar y no estándar a decimal

| # | Enunciado del Ejercicio (Nivel Complejo) | Criterio de Resolución en UEDI |
| --- | --- | --- |
| 1.1 | Convierta a base 10 mediante expansión polinomial completa: 11010110.101101₂ | Desglosar potencias de 2⁷ a 2⁻⁶; expresar resultado decimal exacto. |
| 1.2 | Convierta a base 10 el número octal con parte fraccionaria: 7354.264₈ | Aplicar potencias positivas y negativas de 8 (hasta 8⁻³). |
| 1.3 | Convierta a base 10 el número hexadecimal: 3FA9.C8E₁₆ | Sustituir A–F por 10–15 y redondear a 6 decimales si aplica. |
| 1.4 | Convierta a base 10 desde un sistema quinario (base 5): 4321.342₅ | Evaluar Σ dᵢ · 5ⁱ con i desde 3 hasta -3. |
| 1.5 | Convierta a base 10 desde sistema duodecimal (base 12, donde A=10, B=11): B7A.96₁₂ | Manejar dígitos duodecimales y potencias de 12⁻¹ y 12⁻². |
Nota docente: Exigir la escritura explícita del polinomio expandido Σ dᵢ · rⁱ antes de sumar los términos.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
12 / 15

### Notes:
CLAVE DE RESPUESTAS — TEMA 1 (Expansión Polinomial a Base 10):
1.1) 11010110.101101₂ = 214 + (0.5 + 0.125 + 0.0625 + 0.015625) = 214.703125₁₀
1.2) 7354.264₈ = 7(512)+3(64)+5(8)+4 + 2/8 + 6/64 + 4/512 = 3820.3515625₁₀
1.3) 3FA9.C8E₁₆ = 3(4096)+15(256)+10(16)+9 + 12/16 + 8/256 + 14/4096 = 16297.78466796875₁₀
1.4) 4321.342₅ = 4(125)+3(25)+2(5)+1 + 3/5 + 4/25 + 2/125 = 586.776₁₀
1.5) B7A.96₁₂ = 11(144)+7(12)+10 + 9/12 + 6/144 = 1678.791666...₁₀ (1678 + 19/24)

<!-- Slide number: 13 -->

TAREA #1  •  TEMA 2 DE 4: CONVERSIONES DESDE DECIMAL A BASE R

![image.png](Picture2.jpg)
Cinco ejercicios de divisiones sucesivas y multiplicación fraccionaria

| # | Enunciado del Ejercicio (Nivel Complejo) | Criterio de Resolución en UEDI |
| --- | --- | --- |
| 2.1 | Convierta a binario (base 2) el número decimal mixto: 683.8125₁₀ | Divisiones sucesivas ÷2 (entero) y multiplicaciones ×2 (fracción). |
| 2.2 | Convierta a octal (base 8) con 6 dígitos fraccionarios de precisión: 1947.43₁₀ | Divisiones ÷8 y multiplicaciones ×8; truncar en el 6.º dígito. |
| 2.3 | Convierta a hexadecimal (base 16): 45821.65625₁₀ | Mostrar residuos 10–15 como A–F y verificar parte fraccionaria. |
| 2.4 | Convierta 927.38₁₀ a base 5 (parte entera exacta y 5 dígitos fraccionarios). | Aplicar el método general de base r = 5 en ambas partes. |
| 2.5 | Convierta 2026.75₁₀ a base 12 (duodecimal, usando A=10 y B=11). | Divisiones sucesivas ÷12 y multiplicación fraccionaria ×12. |
Nota docente: Recordar que los residuos enteros se leen de abajo hacia arriba y los enteros fraccionarios de arriba hacia abajo.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
13 / 15

### Notes:
CLAVE DE RESPUESTAS — TEMA 2 (Decimal a Base r):
2.1) 683.8125₁₀ = 1010101011.1101₂
2.2) 1947.43₁₀ = 3633.334121₈ (aprox. a 6 dígitos fraccionarios; exacto periódico)
2.3) 45821.65625₁₀ = B2FD.A8₁₆
2.4) 927.38₁₀ = 12202.14222₅ (aprox. a 5 dígitos fraccionarios)
2.5) 2026.75₁₀ = 120A.9₁₂ (2026 = 1*1728 + 2*144 + 0*12 + 10; 0.75*12 = 9)

<!-- Slide number: 14 -->

TAREA #1  •  TEMA 3 DE 4: AGRUPAMIENTO DIRECTO DE BITS

![image.png](Picture2.jpg)
Cinco ejercicios de conversión directa entre binario, octal y hexadecimal

| # | Enunciado del Ejercicio (Nivel Complejo) | Criterio de Resolución en UEDI |
| --- | --- | --- |
| 3.1 | Convierta directamente a hexadecimal sin pasar por base 10: 1011101011101.10111₂ | Agrupar de 4 en 4 desde el punto; rellenar con ceros en extremos. |
| 3.2 | Convierta directamente a octal sin pasar por base 10: 11010111001.0110111₂ | Agrupar en tríos desde el punto binario hacia ambos lados. |
| 3.3 | Convierta de hexadecimal a binario y luego a octal: 7E9D.4B8₁₆ | Expandir cada dígito hex a 4 bits y reagrupar en bloques de 3 bits. |
| 3.4 | Convierta de octal a binario y luego a hexadecimal: 6543.725₈ | Expandir cada dígito octal a 3 bits y reagrupar en cuartetos. |
| 3.5 | Convierta de hexadecimal a octal usando binario como puente: CAFE.9A₁₆ | Mostrar claramente los dos agrupamientos (4 bits → 3 bits). |
Trampa de examen: En la parte fraccionaria los ceros de relleno se añaden a la DERECHA; en la parte entera, a la IZQUIERDA.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
14 / 15

### Notes:
CLAVE DE RESPUESTAS — TEMA 3 (Agrupamiento Directo sin Base 10):
3.1) 1011101011101.10111₂ -> 0001 0111 0101 1101 . 1011 1000 = 175D.B8₁₆
3.2) 11010111001.0110111₂ -> 011 010 111 001 . 011 011 100 = 3271.334₈
3.3) 7E9D.4B8₁₆ = 0111111010011101.010010111000₂ = 77235.227₈
3.4) 6543.725₈ = 110101100011.111010101₂ = D63.EA8₁₆
3.5) CAFE.9A₁₆ = 1100101011111110.10011010₂ = 145376.464₈

<!-- Slide number: 15 -->

TAREA #1  •  TEMA 4 DE 4: ECUACIONES DE BASE Y RETOS DE ARQUITECTURA

![image.png](Picture2.jpg)
Cinco problemas integradores de análisis algebraico y hardware digital

| # | Enunciado del Ejercicio (Nivel Complejo) | Criterio de Resolución en UEDI |
| --- | --- | --- |
| 4.1 | Halle la base desconocida r (r > 0) que satisface la igualdad: (234)ᵣ = (94)₁₀ | Plantear 2r² + 3r + 4 = 94, resolver cuadrática y descartar r ≤ 0. |
| 4.2 | Determine el valor entero de la base b si se cumple: (121)ᵦ + (34)ᵦ = (131)₈ | Convertir ambos lados a decimal y verificar que b > max(dígitos). |
| 4.3 | Ordene de menor a mayor convirtiendo a una base común: 2F.8₁₆ , 57.4₈ , 101111.11₂ , 47.625₁₀ | Justificar el orden comparando los equivalentes exactos en base 10. |
| 4.4 | Un bus de direcciones de 24 bits apunta desde 0x000000 hasta la última dirección. Exprese la dirección máxima en hexadecimal, octal y decimal. | Calcular 2²⁴ - 1 y representar en las tres bases solicitadas. |
| 4.5 | Una palabra de 16 bits almacena el patrón 1011010111001010₂. Indique su valor en hexadecimal, octal y decimal sin signo. | Aplicar agrupamiento de 4 y 3 bits + expansión polinomial. |
Aplicación en Ingeniería: Las direcciones de memoria y registros de CPU se inspeccionan siempre en hexadecimal por su relación 4:1 con el binario.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
15 / 15

### Notes:
CLAVE DE RESPUESTAS — TEMA 4 (Ecuaciones de Base y Retos de Arquitectura):
4.1) 2r² + 3r - 90 = 0 -> (2r + 15)(r - 6) = 0 -> r = 6 (base 6).
4.2) (b²+2b+1) + (3b+4) = 89 -> b² + 5b - 84 = 0 -> (b+12)(b-7) = 0 -> b = 7.
4.3) 2F.8₁₆=47.5₁₀ ; 57.4₈=47.5₁₀ ; 101111.11₂=47.75₁₀ ; 47.625₁₀ -> 2F.8₁₆ = 57.4₈ < 47.625₁₀ < 101111.11₂.
4.4) 2²⁴ - 1 = 0xFFFFFF₁₆ = 77777777₈ = 16,777,215₁₀.
4.5) 1011010111001010₂ = B5CA₁₆ = 132712₈ = 46,538₁₀.
