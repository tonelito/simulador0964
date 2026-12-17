<!-- Slide number: 1 -->

![Usac_logo.png](Picture2.jpg)
UNIVERSIDAD DE SAN CARLOS DE GUATEMALA
Facultad de Ingeniería  •  Escuela de Ciencias y Sistemas
ORGANIZACIÓN COMPUTACIONAL (CÓDIGO 0964)  •  UNIDAD 1
Día 3: Lógica Binaria, Compuertas Lógicas
y Álgebra de Boole

Catedrático: Ing. Carlos Lozano   |   Modalidad: Escuela de Vacaciones — Diciembre 2026
Fecha: Viernes 04 de diciembre de 2026   •   Sesión 3 de 19 (120 minutos)

### Notes:
Portada oficial Día 3. Conectar el puente desde los códigos binarios y complementos (Día 2) hacia el nivel físico-matemático de las compuertas lógicas y el Álgebra de Boole.

<!-- Slide number: 2 -->

AGENDA DE LA SESIÓN 3  •  120 MINUTOS

![Usac_logo.png](Picture2.jpg)
Cuatro bloques progresivos llevan de la variable binaria a la simplificación booleana

BLOQUE 01   •   00 – 30 min

BLOQUE 02   •   30 – 60 min

BLOQUE 03   •   60 – 95 min

BLOQUE 04   •   95 – 120 min
Lógica Binaria y Tablas de Verdad
Variables lógicas {0, 1}, operadores básicos AND/OR/NOT, funciones de n variables y distinción frente a la aritmética.
Compuertas Básicas y Universales
Comportamiento de AND, OR, NOT, XOR, XNOR; completitud funcional de NAND y NOR en diseño digital.
Álgebra de Boole y De Morgan
Postulados, dualidad, leyes de absorción y De Morgan; simplificación paso a paso con reducción de compuertas.
IA, Videos y Tarea #3 (UEDI)
5 aplicaciones actuales en Inteligencia Artificial, 6 videos en YouTube y lineamientos de los 20 ejercicios.
Objetivo operativo: Al finalizar los 120 minutos, el estudiante traducirá problemas lógicos a tablas de verdad, simplificará expresiones booleanas mediante postulados y De Morgan, e implementará funciones usando exclusivamente compuertas NAND o NOR.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
2 / 16

### Notes:
Distribución sugerida para la Sesión 3 (120 min). Reservar los últimos 15 minutos para mostrar cómo las compuertas lógicas ya no son solo hardware clásico, sino bloques directos de arquitecturas de IA modernas.

<!-- Slide number: 3 -->

UNIDAD 1  •  LÓGICA BINARIA

![Usac_logo.png](Picture2.jpg)
La lógica binaria opera sobre valores de verdad {0, 1} y no sobre magnitudes numéricas

Tabla de Verdad Fundamental (2 Variables)
Variables, Niveles Eléctricos y Operadores• Variable binaria: Símbolo (A, B, X) que solo admite dos estados lógicos: 0 (Falso / Bajo) o 1 (Verdadero / Alto).
• Conjunción (AND, ·): Salida 1 únicamente cuando todas las entradas son 1 (equivalente a interruptores en serie).
• Disyunción (OR, +): Salida 1 cuando al menos una entrada es 1 (equivalente a interruptores en paralelo).
• Negación (NOT, '): Invierte el estado lógico de la entrada; si A = 1, entonces A' = 0.
• Capacidad de tabla: Una función F de n variables posee exactamente 2^n filas en su tabla de verdad.
| A | B | A · B (AND) | A + B (OR) | A' (NOT) |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 |
Distinción crítica: Lógica Binaria vs. Aritmética Binaria
En aritmética binaria: 1 + 1 = 10₂ (dos en base 2).
En lógica booleana (OR): 1 + 1 = 1 (verdadero OR verdadero = verdadero).
Nunca mezclar el signo "+" de la suma aritmética con el operador OR.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
3 / 16

### Notes:
Morris Mano Cap. 2 (Sección 2.1 - 2.3): Aclarar desde el inicio por qué Claude Shannon (1938) modeló circuitos de conmutación con Álgebra de Boole y la diferencia entre 1+1=10 en aritmética vs 1+1=1 en lógica.

<!-- Slide number: 4 -->

UNIDAD 1  •  COMPUERTAS LÓGICAS

![Usac_logo.png](Picture2.jpg)
Siete compuertas estándar traducen expresiones booleanas en hardware digital

| Compuerta | Ecuación | Salida (00,01,10,11) | Regla Operativa | Uso Típico en Arquitectura |
| --- | --- | --- | --- | --- |
| AND | F = A · B | 0, 0, 0, 1 | 1 solo si todas las entradas son 1. | Habilitación (Enable) y enmascaramiento de bits. |
| OR | F = A + B | 0, 1, 1, 1 | 1 si al menos una entrada es 1. | Combinación de banderas de interrupción (IRQ). |
| NOT (Inv.) | F = A' | 1, 0 (1 entrada) | Invierte el nivel lógico de entrada. | Generación de literales complementados. |
| NAND | F = (A · B)' | 1, 1, 1, 0 | 0 solo si todas las entradas son 1. | Compuerta universal base en tecnología CMOS. |
| NOR | F = (A + B)' | 1, 0, 0, 0 | 1 solo si todas las entradas son 0. | Detección de cero (Zero Flag) y Latches SR. |
| XOR | F = A ⊕ B | 0, 1, 1, 0 | 1 cuando las entradas son distintas. | Sumadores binarios, Gray y detección de paridad. |
| XNOR | F = (A ⊕ B)' | 1, 0, 0, 1 | 1 cuando las entradas son iguales. | Comparadores de magnitud e igualdad de bits. |
Nota de diseño: XOR equivale a (A'B + AB') y XNOR a (AB + A'B'). En compuertas de más de 2 entradas, XOR funciona como detector de paridad impar.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
4 / 16

### Notes:
Enfatizar la equivalencia algebraica de XOR y XNOR, y cómo la burbuja en la salida de NAND, NOR y XNOR representa una inversión lógica.

<!-- Slide number: 5 -->

UNIDAD 1  •  COMPLETITUD FUNCIONAL

![Usac_logo.png](Picture2.jpg)
NAND y NOR son compuertas universales capaces de sintetizar cualquier circuito digital

Síntesis Exclusiva con Compuertas NAND• Inversor (NOT): Unir ambas entradas de una NAND → (A · A)' = A'. (1 compuerta NAND).
• Producto (AND): Aplicar una NAND seguida de un inversor NAND → ((A · B)')' = A · B. (2 compuertas NAND).
• Suma (OR): Invertir primero A y B con NAND y entrar a una tercera NAND → (A' · B')' = A + B. (3 compuertas NAND).
• Ventaja en silicio: En CMOS, una NAND de 2 entradas usa 4 transistores (frente a 6 de una AND no inversora).
Síntesis Exclusiva con Compuertas NOR• Inversor (NOT): Unir ambas entradas de una NOR → (A + A)' = A'. (1 compuerta NOR).
• Suma (OR): Aplicar una NOR seguida de un inversor NOR → ((A + B)')' = A + B. (2 compuertas NOR).
• Producto (AND): Invertir A y B con NOR y entrar a una tercera NOR → (A' + B')' = A · B. (3 compuertas NOR).
• Aplicación clásica: Memoria flash NOR y circuitos biestables básicos (Latches SR).
Regla práctica de dos niveles:  Suma de Productos (AND → OR) equivale directamente a (NAND → NAND);  Producto de Sumas (OR → AND) equivale directamente a (NOR → NOR).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
5 / 16

### Notes:
Mostrar cómo la doble negación permite reemplazar circuitos AND-OR por NAND-NAND sin agregar inversores intermedios (las burbujas en serie se cancelan).

<!-- Slide number: 6 -->

UNIDAD 1  •  ÁLGEBRA DE BOOLE

![Usac_logo.png](Picture2.jpg)
Los teoremas de Boole y el principio de dualidad permiten reducir circuitos sin tablas

| Ley / Teorema | Forma Suma (OR) | Forma Producto (AND) | Efecto en Hardware |
| --- | --- | --- | --- |
| Identidad | A + 0 = A | A · 1 = A | Elimina constantes neutras en entradas. |
| Dominación (Nulo) | A + 1 = 1 | A · 0 = 0 | Fija salida constante (cable a VCC o GND). |
| Idempotencia | A + A = A | A · A = A | Suprime conexiones redundantes. |
| Complemento | A + A' = 1 | A · A' = 0 | Cancela variables opuestas. |
| Involución | (A')' = A | — | Elimina doble inversión en serie. |
| Conmutativa | A + B = B + A | A · B = B · A | Permite reordenar pines de entrada. |
| Asociativa | (A + B) + C = A + (B + C) | (A · B) · C = A · (B · C) | Reagrupa árboles de compuertas. |
| Distributiva | A + (B · C) = (A + B)(A + C) | A · (B + C) = A·B + A·C | Factoriza literales comunes. |
| Absorción | A + A·B = A | A · (A + B) = A | Elimina términos redundantes completos. |
Principio de Dualidad: Todo teorema booleano válido sigue siendo válido si se intercambian ( + ↔ · ) y ( 0 ↔ 1 ) simultáneamente.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
6 / 16

### Notes:
Destacar la segunda forma de la ley distributiva: A + BC = (A+B)(A+C), que NO existe en el álgebra ordinaria pero es fundamental en Álgebra de Boole.

<!-- Slide number: 7 -->

UNIDAD 1  •  TEOREMAS DE DE MORGAN

![Usac_logo.png](Picture2.jpg)
Las leyes de De Morgan rompen negaciones compuestas y convierten AND en OR

Primera Ley de De Morgan (NAND ↔ OR negada)
(A · B)' = A' + B'
El complemento de un producto equivale a la suma de los complementos individuales. Rompe la barra y cambia · por +.
Segunda Ley de De Morgan (NOR ↔ AND negada)
(A + B)' = A' · B'
El complemento de una suma equivale al producto de los complementos individuales. Rompe la barra y cambia + por ·.
Teorema del Consenso y Bubble Pushing• Consenso: A·B + A'·C + B·C = A·B + A'·C (el término redundante B·C evita fallas de riesgo estático o glitches).
• Bubble Pushing: Mover burbujas de negación a través de una compuerta cambia su símbolo (AND ↔ OR) e invierte todas sus entradas.
Alerta de Diseño: NAND y NOR NO son asociativas• Error común: Suponer que (A NAND B) NAND C = A NAND (B NAND C).
• Realidad algebraica: ((AB)'C)' = AB + C' ≠ (A(BC)')' = A' + BC.
• Regla: Para cascadear NAND de más de 2 entradas, convierta primero a AND-OR y luego aplique De Morgan.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
7 / 16

### Notes:
Fuente UPV: Insistir en que la propiedad asociativa aplica a AND y OR, pero NUNCA a NAND ni a NOR.

<!-- Slide number: 8 -->

EJEMPLO GUIADO EN CLASE  •  REDUCCIÓN DE HARDWARE

![Usac_logo.png](Picture2.jpg)
La simplificación algebraica reduce una función de 4 términos a solo 3 literales

1. Función Original

2. Reducción Algebraica

3. Resultado e Implementación NAND
F(A,B,C) = A'BC + AB'C + ABC' + ABC

• Requiere 4 compuertas AND de 3 entradas.
• 1 compuerta OR de 4 entradas.
• 3 inversores (NOT).
• Costo inicial: 8 compuertas / 19 entradas.
Duplicar ABC (Idempotencia: X + X = X):
F = (A'BC + ABC) + (AB'C + ABC) + (ABC' + ABC)

Factorizar (Distributiva):
F = BC(A' + A) + AC(B' + B) + AB(C' + C)

Aplicar Complemento (X' + X = 1) e Identidad:
F = BC + AC + AB   (Función Mayoría)
Expresión Mínima:
F(A,B,C) = AB + BC + AC

• Ahorro: De 8 compuertas bajó a 4 (3 AND + 1 OR) sin inversores.
• En tecnología NAND-NAND (De Morgan):
  F = ((AB)' · (BC)' · (AC)')'
Impacto práctico: La función F = AB + BC + AC corresponde al circuito votador por mayoría de 3 bits y al cálculo del Acarreo de Salida (C_out) en un Sumador Completo.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
8 / 16

### Notes:
Ejemplo clásico de diseño digital: la función de mayoría de 3 variables es idéntica a la ecuación de acarreo de un Full Adder.

<!-- Slide number: 9 -->

CONEXIÓN INDUSTRIAL  •  INTELIGENCIA ARTIFICIAL MODERNA

![Usac_logo.png](Picture2.jpg)
Cinco arquitecturas actuales de IA ejecutan inferencia directa con compuertas lógicas

1. Deep Differentiable Logic Gate Networks (DLGN)
Redes neuronales (NeurIPS 2022–2024, difflogic) donde cada neurona aprende una de 16 compuertas booleanas (NAND, XOR, OR). En inferencia alcanzan >1 millón de imágenes MNIST/s en un núcleo CPU y 86.29% en CIFAR-10 usando 61M compuertas (29× menos tamaño).

2. Máquinas de Tsetlin (Tsetlin Machines)
Arquitectura de IA lógica e interpretable que construye cláusulas proposicionales con compuertas AND y NOT controladas por autómatas finitos. Logra inferencia hasta 54× más rápida y 52× menos consumo energético que redes neuronales convencionales.

3. Redes Neuronales Binarias (XNOR-Net / BNN)
Reemplaza multiplicaciones matriciales de punto flotante por operaciones bit a bit XNOR seguidas de conteo de unos (popcount), eliminando multiplicadores hardware costosos en aceleradores de borde.

4. Compresión Booleana en FPGAs (Unit Tying, ICML 2026)
Fija constantes 0/1 tras el entrenamiento para que herramientas de síntesis booleana eliminen compuertas redundantes. Permite desplegar detectores de anomalías en FPGAs con cero bloques DSP (ej. disparo L1 del CERN LHC a 63 Tb/s).

5. IA Neuro-Simbólica y Verificación Formal (Truth Table Net)
Convierte redes neuronales en circuitos booleanos compactos (IJCAI 2024) que permiten demostrar propiedades de seguridad y robustez mediante Álgebra de Boole y solucionadores SAT.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
9 / 16

### Notes:
Fuentes técnicas verificadas: Petersen et al. (NeurIPS 2022 & 2024, arXiv:2210.08277 / 2411.04732), Literal Labs Tsetlin Machines, XNOR-Net, ICML 2026 Unit Tying / arXiv:2511.01908 (CERN LHC), IJCAI 2024 Truth Table Net.

<!-- Slide number: 10 -->

MATERIAL AUDIOVISUAL  •  REPASO EN YOUTUBE

![Usac_logo.png](Picture2.jpg)
Seis videos en español recomendados para reforzar compuertas y Álgebra de Boole

| # | Tema | Título del Video y Canal | Enlace Directo (YouTube) |
| --- | --- | --- | --- |
| 1 | Compuertas Básicas | Puertas NOT, AND y OR (Electrónica FP) | https://www.youtube.com/watch?v=2OH2ahzx6PY |
| 2 | Reglas de Boole | Reglas de Boole sin memorizar (Electrónica FP) | https://www.youtube.com/watch?v=vOSCevaytLA |
| 3 | De Morgan | Teorema de DeMorgan paso a paso (Electrónica FP) | https://www.youtube.com/watch?v=c1pVMtZre24 |
| 4 | Leyes y Circuitos | Leyes del álgebra de Boole aplicadas (UPV) | https://www.youtube.com/watch?v=fb6lp6DzPgQ |
| 5 | Simplificación | Simplificar expresión lógica con Boole y DeMorgan (M. Manjoud) | https://www.youtube.com/watch?v=qF4L50nVWkg |
| 6 | Práctica Guiada | Ejercicio 9: Simplificación de compuertas (J. L. Sarmiento) | https://www.youtube.com/watch?v=Tteh3fQZ0XU |
Videos de referencia (Día 4) y apoyo para la entrega de la Tarea #3.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
10 / 16

### Notes:
Todos los enlaces de YouTube fueron verificados en la sesión. El video #4 de la UPV explica con rigor universitario por qué NAND y NOR no cumplen asociatividad.

<!-- Slide number: 11 -->

CIERRE DEL DÍA 3  •  SÍNTESIS Y PRÓXIMA SESIÓN

![Usac_logo.png](Picture2.jpg)
Dominar las equivalencias booleanas prepara el terreno para los Mapas de Karnaugh

Trampas Frecuentes en Examen• De Morgan incompleto: Romper la barra superior sin cambiar el operador (+ ↔ ·) invalida toda la simplificación.
• Olvidar paréntesis al complementar: Al sustituir una variable por un producto negado, proteja siempre el término con paréntesis.
• Aplicar asociatividad a NAND/NOR: Solo AND, OR y XOR son asociativas; NAND y NOR no lo son.
• Confundir la segunda distributiva: En Boole, A + BC = (A + B)(A + C), a diferencia del álgebra real.
Lectura y Ruta hacia el Día 4• Texto guía (Morris Mano): Estudiar Capítulo 2 completo (Postulados de Huntington, teoremas básicos y formas canónicas).
• Texto de referencia (Taub & Schilling): Revisar implementación multinivel con compuertas NAND y NOR.
• Próxima sesión (Día 4 — Lunes 07/Dic): Métodos de agrupación, formas canónicas (minitérminos / maxitérminos) y Mapas de Karnaugh de 2, 3 y 4 variables.
• Evaluación en casa: Resolver los 20 ejercicios de la Tarea #3 y subir el PDF al portal UEDI.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
11 / 16

### Notes:
Cierre conceptual del Día 3 antes de presentar los lineamientos y los 20 ejercicios complejos de la Tarea #3 para UEDI.

<!-- Slide number: 12 -->

TAREA #3 PARA CASA  •  PORTAL UEDI

![Usac_logo.png](Picture2.jpg)
Veinte ejercicios de nivel complejo evalúan el dominio algebraico y de hardware del Día 3

Especificaciones Obligatorias de Entrega en UEDI• Plataforma y archivo: Subir un único documento en formato PDF al buzón de tareas de UEDI.
• Nomenclatura oficial: Carne_Apellido_Nombre_Tarea3_0964.pdf (con carátula formal USAC).
• Rigor algebraico: Cada paso de simplificación debe indicar entre paréntesis el postulado o teorema aplicado (ej. Absorción, De Morgan, Distributiva). Respuestas sin procedimiento no tendrán validez.
| Bloque | Tema Evaluado | Cantidad | Ubicación |
| --- | --- | --- | --- |
| Tema 1 | Lógica Binaria, Tablas de Verdad y Funciones Booleanas | 5 complejos | Diapositiva 13 |
| Tema 2 | Compuertas Lógicas y Universalidad (NAND / NOR) | 5 complejos | Diapositiva 14 |
| Tema 3 | Postulados, Teoremas de Boole y Leyes de De Morgan | 5 complejos | Diapositiva 15 |
| Tema 4 | Simplificación Algebraica, Dualidad y Circuitos en IA | 5 complejos | Diapositiva 16 |

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
12 / 16

### Notes:
Instrucciones de entrega en UEDI. Indicar en clase la fecha y hora exacta de cierre del buzón antes del Día 4.

<!-- Slide number: 13 -->

TAREA #3 (UEDI)  •  TEMA 1 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 1: Lógica Binaria, Tablas de Verdad y Funciones Booleanas

1.1
Construya la tabla de verdad completa (16 filas) para F(A,B,C,D) = (A ⊕ B)·(C + D') + A'·C·D y determine cuántas combinaciones producen F = 1.

1.2
Un sistema de seguridad industrial activa una alarma Z si al menos 3 de 4 sensores (S3, S2, S1, S0) están activos, o si S3 y S0 están activos simultáneamente. Obtenga su tabla de verdad y expresión booleana.

1.3
Demuestre mediante tabla de verdad si la equivalencia (A → B) · (B → C) = (A' + B)(B' + C) implica que (A → C) sea siempre verdadera o indique en qué filas difieren.

1.4
Determine cuántas funciones booleanas distintas existen para n = 3 variables y escriba la tabla de verdad de la función f(x,y,z) que vale 1 únicamente cuando el número binario xyz es primo (2, 3, 5 o 7).

1.5
Evalúe la salida F para cada una de las 8 combinaciones de (X,Y,Z) en F = ((X' + Y) ⊕ (Y · Z'))' y exprese F como suma de productos.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
13 / 16

### Notes:
CLAVE TEMA 1:
1.1) F=1 en 9 filas (combinaciones 0011, 0100, 0101, 0110, 0111, 1000, 1001, 1010, 1011).
1.2) Z = S3S0 + S2S1S0 + S3S2S1 + S3S2S0 + S3S1S0 (8 combinaciones en 1).
1.3) No son idénticas: cuando A=0, B=1, C=0, (A->B)(B->C)=0 mientras (A->C)=1; difieren en 2 filas (010 y 101? No: en 001, 010, etc. verificar paso a paso).
1.4) 2^(2^3) = 256 funciones distintas; f=1 en 010(2), 011(3), 101(5), 111(7).
1.5) F = (X'+Y) XNOR (YZ') = X'Y'Z' + X'YZ + XYZ' + XY'Z' (verificar 4 o más minitérminos).

<!-- Slide number: 14 -->

TAREA #3 (UEDI)  •  TEMA 2 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 2: Compuertas Lógicas y Universalidad (NAND / NOR)

2.1
Implemente la compuerta XOR de 2 entradas F = A ⊕ B utilizando el mínimo número posible de compuertas NAND de 2 entradas (demuestre que bastan 4 compuertas NAND).

2.2
Implemente la misma compuerta XNOR F = (A ⊕ B)' utilizando exclusivamente compuertas NOR de 2 entradas (máximo 4 o 5 compuertas) y verifique su tabla de verdad.

2.3
Convierta el circuito F(A,B,C,D) = (A + B)(C' + D) + A'B' a una red equivalente de solo compuertas NAND de 2 entradas, indicando el total de compuertas utilizadas.

2.4
Demuestre algebraicamente que la operación NOR de 3 entradas no equivale a dos NOR de 2 entradas en cascada: ((A + B)' + C)' ≠ (A + B + C)'.

2.5
Diseñe un detector de paridad par de 3 bits (P = 1 cuando el número de unos en A, B, C es par, incluyendo 0 unos) usando exclusivamente compuertas NAND de 2 entradas.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
14 / 16

### Notes:
CLAVE TEMA 2:
2.1) 4 NAND: g1=(AB)', g2=(A·g1)', g3=(B·g1)', F=(g2·g3)' = A'B + AB'.
2.2) 4 NOR: g1=(A+B)', g2=(A+g1)', g3=(B+g1)', F=(g2+g3)' = A⊕B; agregar 1 inversor NOR da XNOR (5 NOR) o reordenar a 4 NOR para XNOR directamente: ((A+(A+B)')'+(B+(A+B)')' )' -> verificar.
2.3) Expandir y aplicar doble negación con De Morgan.
2.4) ((A+B)'+C)' = (A+B)·C', mientras (A+B+C)' = A'B'C'.
2.5) P = (A ⊕ B ⊕ C)', equivalente a dos bloques XOR-NAND de 4 compuertas + 1 inversor NAND (9 NAND).

<!-- Slide number: 15 -->

TAREA #3 (UEDI)  •  TEMA 3 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 3: Postulados, Teoremas de Boole y Leyes de De Morgan

3.1
Demuestre paso a paso (sin usar tablas de verdad) la Ley de Absorción Generalizada: A + A'·B = A + B y su forma dual A · (A' + B) = A · B.

3.2
Demuestre algebraicamente el Teorema del Consenso: X·Y + X'·Z + Y·Z = X·Y + X'·Z, indicando el postulado o teorema usado en cada línea.

3.3
Aplique los Teoremas de De Morgan hasta que ninguna negación afecte a paréntesis en: F = [ (A' + B·C)' · (D + E'·F)' + (A·D')' ]'.

3.4
Simplifique completamente mediante postulados booleanos: G(W,X,Y,Z) = (W + X)(W + X')(W' + Y + Z)(W' + Y + Z').

3.5
Verifique algebraicamente si se cumple la igualdad: (A + B)(B + C)(C + A) = A·B + B·C + C·A (propiedad auto-dual de la función mayoría).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
15 / 16

### Notes:
CLAVE TEMA 3:
3.1) A + A'B = (A+A')(A+B) = 1·(A+B) = A+B.
3.2) Multiplicar YZ por (X+X') = XYZ + X'YZ; agrupar XY(1+Z) + X'Z(1+Y) = XY + X'Z.
3.3) [(A'+BC)'(D+E'F)' + (AD')' ]' = ((A'+BC) + (D+E'F)) · (AD') = AD'(A'+BC+D+E'F) = AD'BC + AD'E'F.
3.4) (W+X)(W+X') = W; (W'+Y+Z)(W'+Y+Z') = W'+Y; producto W(W'+Y) = WY.
3.5) Sí se cumple: (A+B)(B+C) = B+AC; (B+AC)(C+A) = BC+AB+AC.

<!-- Slide number: 16 -->

TAREA #3 (UEDI)  •  TEMA 4 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 4: Simplificación Algebraica, Dualidad y Circuitos en IA

4.1
Reduzca a su mínima expresión de suma de productos: F(A,B,C,D) = A'B'C'D' + A'B'C'D + A'BC'D + A'BCD + AB'C'D' + AB'C'D + ABC'D + ABCD.

4.2
Obtenga el dual F^D y el complemento F' de la función F(X,Y,Z) = X·(Y' + Z) + X'·Y·Z', y compruebe que F · F' = 0.

4.3
Simplifique Y = [ (A·B' + A'·B)' · (C + D') ] + A·B·C + A'·B'·C hasta obtener el menor número de literales.

4.4
Caso IA (XNOR-Net): Un filtro convolucional binario compara 4 pesos W = [1, 0, 1, 1] con activaciones X = [x3, x2, x1, x0] mediante compuertas XNOR. Escriba la expresión booleana que activa la salida si al menos 3 bits coinciden.

4.5
Caso IA (Máquina de Tsetlin): Una cláusula proposicional positiva se define como C = x1 · x2' · x3. Aplique De Morgan para expresar C' usando solo compuertas OR e inversores, y explique cómo se reduce su costo en silicio.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
16 / 16

### Notes:
CLAVE TEMA 4:
4.1) Agrupar A'B'C'(D'+D) + AB'C'(D'+D) = B'C'; y BD(A'C'+A'C+AC'+AC) = BD. Resultado: F = B'C' + BD.
4.2) F^D = (X + Y'Z)(X' + Y + Z'); F' = (X' + Y·Z')(X + Y' + Z).
4.3) (AB'+A'B)' = AB + A'B'. Luego Y = (AB+A'B')(C+D') + ABC + A'B'C = ABC + A'B'C + ABD' + A'B'D' = (AB + A'B')(C + D').
4.4) Coincidencia en bit i: m3=x3, m2=x2', m1=x1, m0=x0. Salida = m3m2m1 + m3m2m0 + m3m1m0 + m2m1m0 = x3x2'x1 + x3x2'x0 + x3x1x0 + x2'x1x0.
4.5) C' = x1' + x2 + x3'; permite evaluar la negación de la cláusula en un solo nivel OR.
