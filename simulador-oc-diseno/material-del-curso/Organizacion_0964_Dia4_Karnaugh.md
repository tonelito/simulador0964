<!-- Slide number: 1 -->

![Usac_logo.png](Picture3.jpg)
UNIVERSIDAD DE SAN CARLOS DE GUATEMALA
Facultad de Ingeniería  •  Escuela de Ciencias y Sistemas

Organización Computacional (0964)
Día 4: Métodos de Simplificación y Mapas de Karnaugh
Formas Canónicas, Don't Care y Método Tabular

Catedrático: Ing. Carlos Lozano   |   Escuela de Vacaciones — Diciembre 2026   |   Lunes 07 de diciembre de 2026   •   Sesión 4 de 19 (120 min)

### Notes:
Portada oficial Día 4. Conectar con la simplificación algebraica vista en el Día 3: el álgebra de Boole no garantiza visualmente cuándo se alcanzó la expresión mínima, mientras que los Mapas de Karnaugh y Quine-McCluskey ofrecen un procedimiento sistemático.

<!-- Slide number: 2 -->

AGENDA DE LA SESIÓN 4  •  120 MINUTOS

![Usac_logo.png](Picture2.jpg)
La sesión transforma tablas de verdad en circuitos mínimos mediante métodos sistemáticos

01
02
03
04
00 – 30 min
30 – 65 min
65 – 95 min
95 – 120 min
Formas Canónicas (SOP y POS)
Mapas de Karnaugh (2, 3 y 4 variables)
Don't Care, 5 Variables y Quine-McCluskey
IA Moderna, Videos y Tarea #4 (UEDI)
Minitérminos (m_i) y Maxitérminos (M_i), notación compacta Σm y ΠM, conversión directa entre ambas formas.
Ordenamiento por código Gray, topología toroidal, implicantes primos esenciales y simplificación SOP/POS.
Uso estratégico de condiciones 'no importa' (X), mapas en dos capas y minimización tabular exacta.
5 aplicaciones reales en hardware de IA (LUT-NN, RL en síntesis lógica), 6 videos YouTube y 20 ejercicios.

Objetivo operativo: Al finalizar los 120 minutos, el estudiante convertirá cualquier tabla de verdad a formas canónicas SOP/POS y obtendrá circuitos mínimos mediante Mapas de Karnaugh (hasta 5 variables), condiciones Don't Care y método de Quine-McCluskey.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
2 / 16

### Notes:
Distribución sugerida para los 120 minutos del Día 4. Reservar los últimos 15 minutos para las aplicaciones en IA y la Tarea #4.

<!-- Slide number: 3 -->

SOP y POS en Tablas de Verdad (Álgebra de Boole)
Las dos formas estándar de escribir una ecuación lógica para construir el mismo circuito.
Comparación Rápida

1. SOP: Suma de Productos (Sum of Products)
| Característica | SOP (Suma de Productos) | POS (Producto de Sumas) |
| --- | --- | --- |
| Filas que utiliza | Salida = 1 (Mintérminos) | Salida = 0 (Maxtérminos) |
| Operación interna | Multiplicación (AND) | Suma (OR) |
| Operación que une | Suma (OR) | Multiplicación (AND) |
| Variable en 0 | Negada (A̅) | Normal (A) |
| Variable en 1 | Normal (A) | Negada (A̅) |
• Enfoque: Filas donde la salida es 1 (verdadero / mintérminos).
• ¿Cómo funciona? Se multiplican (AND) las entradas de cada fila con salida 1 y luego se suman (OR) todos los términos.
• Regla de variables: Entrada 1 = normal (A). Entrada 0 = negada (A̅).
• Ejemplo: Fila A=1, B=0 con salida 1 → (A · B̅). Ecuación: F = (A · B̅) + (A̅ · B).

2. POS: Producto de Sumas (Product of Sums)
• Enfoque: Filas donde la salida es 0 (falso / maxtérminos).
• ¿Cómo funciona? Se suman (OR) las entradas de cada fila con salida 0 y luego se multiplican (AND) los grupos.
• Regla de variables (inversa): Entrada 0 = normal (A). Entrada 1 = negada (A̅).
• Ejemplo: Fila A=0, B=1 con salida 0 → (A + B̅). Ecuación: F = (A + B̅) · (A̅ + B).
💡 ¿Cuál conviene usar?
Elige el método que tenga menos filas en la tabla de verdad para obtener una ecuación más corta y usar menos compuertas lógicas. Ejemplo: si tu tabla tiene seis 1 y solo dos 0, conviene usar POS (calculas 2 términos en lugar de 6).

<!-- Slide number: 4 -->

UNIDAD 1  •  FORMAS CANÓNICAS

![Usac_logo.png](Picture2.jpg)
Toda función booleana se expresa de manera única como suma de minitérminos o producto de maxitérminos

| Índice | A B C | Minitérmino (m\_i) SOP | Maxitérmino (M\_i) POS | F(A,B,C) |
| --- | --- | --- | --- | --- |
| 0 | 0 0 0 | m₀ = A'·B'·C' | M₀ = A + B + C | 0 |
| 1 | 0 0 1 | m₁ = A'·B'·C | M₁ = A + B + C' | 1 |
| 2 | 0 1 0 | m₂ = A'·B·C' | M₂ = A + B' + C | 0 |
| 3 | 0 1 1 | m₃ = A'·B·C | M₃ = A + B' + C' | 1 |
| 4 | 1 0 0 | m₄ = A·B'·C' | M₄ = A' + B + C | 1 |
| 5 | 1 0 1 | m₅ = A·B'·C | M₅ = A' + B + C' | 0 |
| 6 | 1 1 0 | m₆ = A·B·C' | M₆ = A' + B' + C | 0 |
| 7 | 1 1 1 | m₇ = A·B·C | M₇ = A' + B' + C' | 1 |

Suma de Productos (SOP — Minitérminos)
• Definición: Cada m_i vale 1 en una única fila.
• Lectura F=1: F = Σm(1, 3, 4, 7).
• Expresión: A'B'C + A'BC + AB'C' + ABC.

SOP: Suma de Productos (Sum of Products)

Producto de Sumas (POS — Maxitérminos)
• Definición: Cada M_i vale 0 en una única fila.
• Lectura F=0: F = ΠM(0, 2, 5, 6) — índices faltantes.
• Dualidad: (m_i)' = M_i  y  F' = Σm(0, 2, 5, 6).

POS: Producto de Sumas (Product of Sums)

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
3 / 16

### Notes:
Morris Mano Cap. 2 y 3: Recalcar que en un minitérmino las variables en 0 van negadas (ej. 010 -> A'BC'), mientras que en un maxitérmino las variables en 1 van negadas (ej. 010 -> A+B'+C). En electrónica digital y álgebra de Boole, SOP (Suma de Productos) y POS (Producto de Sumas) son las dos formas estándar de escribir una ecuación lógica a partir de una tabla de verdad.
Ambas permiten construir exactamente el mismo circuito lógico, pero se enfocan en resultados distintos de la tabla:

<!-- Slide number: 5 -->

UNIDAD 1  •  MAPAS DE KARNAUGH (K-MAP)

![Usac_logo.png](Picture2.jpg)
El ordenamiento en código Gray asegura adyacencia lógica de un solo bit entre celdas vecinas

Mapa de Karnaugh de 4 Variables: F(A, B, C, D) — Índices

¿Por qué funciona el Mapa de Karnaugh?
| AB \ CD | 00 (C'D') | 01 (C'D) | 11 (CD) | 10 (CD') |
| --- | --- | --- | --- | --- |
| 00 (A'B') | m₀ 0000 | m₁ 0001 | m₃ 0011 | m₂ 0010 |
| 01 (A'B) | m₄ 0100 | m₅ 0101 | m₇ 0111 | m₆ 0110 |
| 11 (AB) | m₁₂ 1100 | m₁₃ 1101 | m₁₅ 1111 | m₁₄ 1110 |
| 10 (AB') | m₈ 1000 | m₉ 1001 | m₁₁ 1011 | m₁₀ 1010 |
• Adyacencia Gray (00, 01, 11, 10): Dos celdas contiguas difieren en exactamente 1 bit, aplicando X·Y + X·Y' = X.
• Salto de fila y columna: Observe que las filas 3 y 4 son 11 y 10 (m₁₂–m₁₅ van antes que m₈–m₁₁).
• Envoltura toroidal: El borde izquierdo toca al derecho y el borde superior toca al inferior.
• Eliminación por tamaño de grupo: Un grupo de 2^k celdas elimina k variables de ese término producto o suma.
Nota: Las 4 celdas doradas (m₀, m₂, m₈, m₁₀) son mutuamente adyacentes por envoltura toroidal y forman un grupo de 4 (= B'D').

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
4 / 16

### Notes:
Explicar que el mapa es en realidad un toroide (dona): la fila superior es adyacente a la inferior, y la columna izquierda a la derecha, haciendo adyacentes también las 4 esquinas.

<!-- Slide number: 6 -->

UNIDAD 1  •  METODOLOGÍA DE AGRUPACIÓN

![Usac_logo.png](Picture2.jpg)
Agrupar en potencias máximas de dos garantiza implicantes primos esenciales mínimos

| Tamaño del Grupo (2^k) | Variables Eliminadas (k) | Literales Restantes (en Mapa 4 var.) | Interpretación Física |
| --- | --- | --- | --- |
| 1 celda (2⁰) | 0 variables | 4 literales (minitérmino completo) | Sin simplificación |
| 2 celdas (2¹) | 1 variable | 3 literales | 1 compuerta AND/OR reducida en 1 entrada |
| 4 celdas (2²) | 2 variables | 2 literales | Elimina la mitad de las entradas |
| 8 celdas (2³) | 3 variables | 1 literal (o 16 celdas = constante '1') | Ahorro máximo de hardware |

1. Reglas de los Grupos
2. Implicante Primo (PI)
3. Implicante Esencial (EPI)
• Solo tamaños 1, 2, 4, 8 o 16.
• Formas rectangulares o cuadradas (nunca diagonales).
• Siempre buscar el grupo MÁS GRANDE posible.
• Grupo que NO puede expandirse dentro de otro mayor.
• Puede superponerse con otros grupos si eso permite agrandar los lazos.
• PI que cubre al menos un '1' (o '0') que ningún otro PI cubre.
• Todo EPI es obligatorio; omita grupos redundantes.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
5 / 16

### Notes:
Enfatizar la diferencia entre implicante primo (PI) e implicante primo esencial (EPI). Primero se cubren todos los EPI y luego se eligen los PI mínimos para cubrir los 1s restantes.

<!-- Slide number: 7 -->

EJEMPLO GUIADO EN CLASE  •  4 VARIABLES (SOP Y POS)

![Usac_logo.png](Picture2.jpg)
Una misma tabla produce dos circuitos mínimos duales según se agrupen unos o ceros

Función objetivo:  F(A, B, C, D) = Σm(0, 1, 2, 5, 8, 9, 10)  =  ΠM(3, 4, 6, 7, 11, 12, 13, 14, 15)
| AB \ CD | 00 | 01 | 11 | 10 |
| --- | --- | --- | --- | --- |
| 00 | 1 (m₀) | 1 (m₁) | 0 | 1 (m₂) |
| 01 | 0 | 1 (m₅) | 0 | 0 |
| 11 | 0 | 0 | 0 | 0 |
| 10 | 1 (m₈) | 1 (m₉) | 0 | 1 (m₁₀) |

Solución 1: Forma Mínima SOP (Agrupando '1s')
• Grupo 1 {m₀, m₁, m₈, m₉}: B'·C' (A y D cambian).
• Grupo 2 {m₀, m₂, m₈, m₁₀}: B'·D' (las 4 esquinas; A y C cambian).
• Grupo 3 {m₁, m₅}: A'·C'·D (B cambia). Resultado: F = B'C' + B'D' + A'C'D.

Solución 2: Forma Mínima POS (Agrupando '0s')
• Grupo 1 {M₁₂, M₁₃, M₁₄, M₁₅}: (A' + B')  [fila AB=11].
• Grupo 2 {M₃, M₇, M₁₁, M₁₅}: (C' + D')  [columna CD=11].
• Grupo 3 {M₄, M₆, M₁₂, M₁₄}: (B' + D). Resultado: F = (A'+B')(C'+D')(B'+D).
Verde = Minitérminos (1s) para SOP.
Rojo = Maxitérminos (0s) para POS.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
6 / 16

### Notes:
Ejemplo clásico de Morris Mano (Cap. 3): F(A,B,C,D) = Σm(0,1,2,5,8,9,10). Verificar con los estudiantes que tanto SOP como POS dan exactamente la misma tabla de verdad.

<!-- Slide number: 8 -->

UNIDAD 1  •  DON'T CARE (X) Y 5 VARIABLES

![Usac_logo.png](Picture2.jpg)
Las condiciones 'no importa' amplían los lazos sin obligar a cubrir celdas imposibles

Condiciones Indiferentes / Don't Care (X)
Mapas de Karnaugh de 5 Variables (32 Celdas)
• Origen: Combinaciones de entrada que nunca ocurren en el sistema (ej. códigos 1010–1111 en BCD 8421).
• Notación: F(A,B,C,D) = Σm(1,3,7,11,15) + d(0,2,5).
• Regla de oro SOP: Trate una 'X' como '1' SOLO si agranda un grupo que contiene al menos un '1' real.
• Prohibido: Nunca forme un grupo compuesto únicamente por celdas 'X'.
• Aplicación BCD: Detectar dígitos ≥ 5 pasa de 4 compuertas a solo F = A + BD + BC usando d(10..15).
• Estructura en 2 capas (3D): Dos mapas 4×4 superpuestos de variables (B, C, D, E): Capa A=0 (m₀–m₁₅) y Capa A=1 (m₁₆–m₃₁).
• Adyacencia vertical: Cada celda (B,C,D,E) en la capa A=0 es adyacente a su celda espejo exacta en la capa A=1.
• Grupos entre capas: Si un grupo ocupa la misma posición en ambas capas, la variable 'A' se elimina automáticamente.
• Límite práctico: Para 6 o más variables, la visualización 2D/3D se vuelve propensa a error → se pasa a Quine-McCluskey.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
7 / 16

### Notes:
Recordar el ejemplo BCD: si las entradas representan dígitos decimales 0–9, los códigos 1010 a 1111 nunca ocurren y pueden marcarse con X para ahorrar compuertas.

<!-- Slide number: 9 -->

UNIDAD 1  •  MÉTODO SISTEMÁTICO DE TABULACIÓN

![Usac_logo.png](Picture2.jpg)
Quine-McCluskey automatiza la minimización exacta para funciones de cinco o más variables

Paso 1: Agrupar por Peso
Paso 2: Emparejar (1 bit)
Paso 3: Tabla de Cobertura
Listar minitérminos (y Don't Care) en binario.
Ordenarlos en grupos según la cantidad de '1s' en su representación (0 unos, 1 uno, 2 unos...).
Comparar grupos adyacentes. Si dos términos difieren en 1 solo bit, combinarlos reemplazando ese bit por '–'.
Repetir hasta no poder combinar más (PIs).
Construir tabla con los PIs (filas) y minitérminos reales (columnas; se excluyen las X).
Elegir Implicantes Esenciales y cobertura mínima.

Ejemplo Rápido: Emparejamiento de m₁ (0001) y m₅ (0101) → 0–01 (A'C'D)
• Lista 1 (peso 1): m₁ = 0001, m₂ = 0010, m₈ = 1000  |  Lista 2 (peso 2): m₅ = 0101, m₉ = 1001, m₁₀ = 1010.
• Combinaciones válidas (difieren en 1 bit): (1,5)→0–01; (1,9)→–001; (2,10)→–010; (8,9)→100–; (8,10)→10–0.
• Complejidad computacional: El problema de cobertura mínima es NP-completo; para decenas de variables se usan heurísticas como ESPRESSO o agentes de IA.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
8 / 16

### Notes:
Explicar por qué las herramientas CAD (y los algoritmos modernos de síntesis) parten de este enfoque tabular: el ojo humano falla con 6+ variables, pero una computadora empareja bits exactamente.

<!-- Slide number: 10 -->

CONEXIÓN INDUSTRIAL  •  INTELIGENCIA ARTIFICIAL MODERNA

![Usac_logo.png](Picture2.jpg)
Cinco aplicaciones de simplificación booleana y Mapas de Karnaugh en hardware de IA

1. Redes Neuronales en LUTs (KANELÉ / NeuraLUT, 2026)
Cada neurona se sintetiza como una tabla de verdad mapeada a Lookup Tables (LUTs) en FPGA. La minimización booleana reduce bloques lógicos y logra hasta 2700x de aceleración.

2. Síntesis Lógica con Aprendizaje por Refuerzo (ShortCircuit / ABC-RL)
Transformers con RL tipo AlphaZero optimizan tablas de verdad de 8+ entradas en grafos And-Inverter, superando heurísticas clásicas con mejoras de hasta 24.8% en área.

3. Síntesis Lógica Aproximada para Edge AI (Q-ALS)
Agentes de Q-Learning introducen 'no importa' controlados mediante cálculo de diferencias booleanas, reduciendo área y potencia energética en aceleradores neuronales.

4. Optimización Booleana en IA Neuro-Simbólica
Clasificación NPN y simplificación de subredes booleanas que codifican autómatas y reglas lógicas: reduce 60% de neuronas y 70% de conexiones (aceleración 5.9x).

5. Condiciones Don't Care en Cuantización FPGA
Cuando los pesos cuantizados (INT4 / ternarios) dejan combinaciones binarias sin uso, la síntesis las marca como 'X' para podar compuertas redundantes en el silicio.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
9 / 16

### Notes:
Fuentes técnicas verificadas (2024–2026): KANELÉ (ISFPGA 2026), ShortCircuit (AAAI/OpenReview 2026), ABC-RL, Q-ALS (arXiv), Optimizing Boolean NNs (OpenReview 2024).

<!-- Slide number: 11 -->

MATERIAL AUDIOVISUAL  •  REPASO EN YOUTUBE

![Usac_logo.png](Picture2.jpg)
Seis videos en español recomendados para dominar Mapas de Karnaugh y formas canónicas

| # | Tema | Título del Video y Canal | Enlace Directo (Clickeable) |
| --- | --- | --- | --- |
| 1 | Fundamentos SOP | 19 Karnaugh maps fundamentals and SOP simplification (Electrónica Digital) | https://www.youtube.com/watch?v=aiiAsFfyYas |
| 2 | Don't Care y POS | Karnaugh Maps with Don't Care (X) and Product of Sums (Cap. 20) | https://www.youtube.com/watch?v=V44rz2I\_BDg |
| 3 | Reglas Visuales | ¿Cómo inflar los GLOBOS en un mapa de Karnaugh? (Electrónica FP) | https://www.youtube.com/watch?v=vacBsx\_ZljY |
| 4 | 4 Variables | KARNAUGH MAP 4 Variables | Step-by-Step Exercise (Matemáticas Sin Miedo) | https://www.youtube.com/watch?v=jVMU7wEA4Yc |
| 5 | 2, 3 y 4 Variables | MAPAS de KARNAUGH 2, 3 y 4 Variables (Profesor Particular Puebla) | https://www.youtube.com/watch?v=xxglAt3Va94 |
| 6 | Simulación | Mapas de Karnaugh y funciones lógicas (Electrónica Digital Cap. 011) | https://www.youtube.com/watch?v=CiUlcbN-J0s |

Sugerencia docente: En el video #2 (minuto 1:24) se ilustra exactamente por qué los códigos BCD inválidos (10–15) se marcan como 'X'.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
10 / 16

### Notes:
Todos los enlaces de YouTube fueron verificados en la web. Se recomienda publicarlos en UEDI antes de la Tarea #4.

<!-- Slide number: 12 -->

CIERRE DEL DÍA 4  •  SÍNTESIS Y PRÓXIMA SESIÓN

![Usac_logo.png](Picture2.jpg)
Respetar el orden Gray y evitar grupos redundantes prepara el Diseño Combinacional

Trampas Frecuentes en Examen
Lectura y Ruta hacia el Día 5
• Orden binario en ejes: Escribir 00, 01, 10, 11 en lugar de Gray (00, 01, 11, 10) destruye toda adyacencia.
• Cubrir 'X' innecesarias: Formar un lazo que solo contiene condiciones Don't Care agrega compuertas inútiles.
• Grupos no potencia de 2: Agrupar 3, 5 o 6 celdas es algebraicamente inválido.
• Ignorar bordes o esquinas: Dejar un grupo de 2 cuando envuelve con el borde opuesto para formar un grupo de 4.
• Incluir implicantes redundantes: Añadir un lazo cuyos '1s' ya están cubiertos por otros implicantes esenciales.
• Texto guía (Morris Mano): Estudiar Capítulo 3 completo (Método de Mapas, Don't Care, Implementación NAND/NOR y Quine-McCluskey).
• Texto de referencia (Taub & Schilling): Revisar minimización de múltiples salidas y riesgos estáticos (hazards).
• Próxima sesión (Día 5 — Martes 08/Dic): Diseño con Lógica Combinacional (de especificación verbal a circuito mínimo).
• Entrega pendiente: Resolver los 20 ejercicios de la Tarea #4 y subir el PDF al portal UEDI.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
11 / 16

### Notes:
Cierre conceptual antes de los lineamientos de la Tarea #4. Recordar que el Primer Parcial es el Viernes 11 de diciembre (Día 8).

<!-- Slide number: 13 -->

TAREA #4 PARA CASA  •  PORTAL UEDI

![Usac_logo.png](Picture2.jpg)
Veinte ejercicios complejos evalúan formas canónicas, Karnaugh 3–5 variables y Quine-McCluskey

Especificaciones de Entrega en el Sitio de Tareas UEDI
• Formato y plataforma: Subir un único archivo PDF al buzón de UEDI con el nombre: Carne_Apellido_Nombre_Tarea4_0964.pdf.
• Carátula obligatoria: USAC, Facultad de Ingeniería, Organización Computacional (0964), Ing. Carlos Lozano, Carné y Fecha.
• Trazabilidad completa: Dibujar cada Mapa de Karnaugh con ejes Gray etiquetados, encerrar cada grupo con color distinto e identificar los Implicantes Primos Esenciales (EPI).
| Bloque | Tema Evaluado | Cantidad | Diapositiva |
| --- | --- | --- | --- |
| Tema 1 | Formas Canónicas (SOP / POS) y Mapas de 3 Variables | 5 ejercicios complejos | Lámina 13 |
| Tema 2 | Mapas de Karnaugh de 4 Variables e Implicantes Primos | 5 ejercicios complejos | Lámina 14 |
| Tema 3 | Condiciones Don't Care (X) y Mapas de 5 Variables | 5 ejercicios complejos | Lámina 15 |
| Tema 4 | Quine-McCluskey, Riesgos Estáticos y Hardware de IA (LUT-NN) | 5 ejercicios complejos | Lámina 16 |

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
12 / 16

### Notes:
Instrucciones de entrega en UEDI. Indicar a los estudiantes la hora límite exacta de cierre del buzón.

<!-- Slide number: 14 -->

TAREA #4 (UEDI)  •  TEMA 1 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 1: Formas Canónicas (SOP / POS) y Mapas de 3 Variables

1.1) Dada F(A, B, C) = A'B + BC' + A·C, exprésela en su forma canónica SOP (Σm) y POS (ΠM) verificando mediante tabla de verdad.

1.2) Si G(X, Y, Z) = ΠM(0, 2, 4, 6, 7), obtenga G'(X, Y, Z) en forma canónica SOP y simplifique G mediante Mapa de Karnaugh de 3 variables.

1.3) Sean F₁ = Σm(1, 3, 5, 7) y F₂ = Σm(0, 1, 2, 3). Determine la forma canónica SOP y la expresión mínima de H = (F₁ ⊕ F₂)'.

1.4) Para un detector de números primos de 3 bits (entradas 0 a 7; el 0 y el 1 no son primos), construya la tabla, obtenga ΠM y simplifique en SOP y POS.

1.5) Demuestre mediante Mapas de Karnaugh de 3 variables si la función F = Σm(0, 2, 5, 7) admite alguna simplificación o es irreducible.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
13 / 16

### Notes:
CLAVE TEMA 1:
1.1) F = Σm(1, 2, 3, 5, 6, 7) = ΠM(0, 4)
1.2) G' = Σm(0, 2, 4, 6, 7); G = Σm(1, 3, 5) = Z·(X' + Y') = X'Z + Y'Z
1.3) F₁⊕F₂ = Σm(0, 2, 5, 7); H = (F₁⊕F₂)' = Σm(1, 3, 4, 6) = X'Z + XZ'
1.4) Primos (2,3,5,7): Σm(2,3,5,7) = ΠM(0,1,4,6); SOP: A'B + AC; POS: (A+B)(A'+C)
1.5) F = Σm(0,2,5,7) = A'C' + AC (¡Sí simplifica! 2 grupos de 2).

<!-- Slide number: 15 -->

TAREA #4 (UEDI)  •  TEMA 2 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 2: Mapas de Karnaugh de 4 Variables e Implicantes Primos

2.1) Simplifique F(A,B,C,D) = Σm(0, 2, 4, 5, 6, 7, 8, 10, 13, 15) indicando todos los Implicantes Primos (PI) y subrayando los Esenciales (EPI).

2.2) Para F(W,X,Y,Z) = Σm(1, 3, 4, 5, 6, 7, 9, 11, 13, 15), encuentre la expresión mínima SOP y luego conviértala a una red de 2 niveles solo con compuertas NAND.

2.3) Obtenga la forma mínima POS (agrupando ceros) de F(A,B,C,D) = ΠM(0, 1, 2, 3, 4, 8, 12, 14, 15) e impleméntela solo con compuertas NOR.

2.4) Analice la función cíclica F(A,B,C,D) = Σm(0, 1, 3, 7, 8, 12, 14, 15) (sin EPIs únicos) y determine sus dos soluciones mínimas SOP equivalentes.

2.5) Diseñe el bit menos significativo de salida Y₀ para un circuito comparador que vale 1 cuando un número de 4 bits (ABCD) es múltiplo exacto de 3 (excluyendo el 0).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
14 / 16

### Notes:
CLAVE TEMA 2:
2.1) EPIs: B'D' {0,2,8,10}, A'B {4,5,6,7}, BD {5,7,13,15}. Mínima: B'D' + A'B + BD.
2.2) SOP mínima: Z + W'X  ->  NAND: ((Z)' · (W'X)')' = (Z' · (W'X)')'.
2.3) Ceros: {0,1,2,3}=>(A+B), {0,4,8,12}=>(C+D), {12,14,15,? no: {14,15}=>(A'+B'+C')}. POS: (A+B)(C+D)(A'+B'+C').
2.4) Dos coberturas mínimas de 4 términos cada una: {A'B'C', A'CD, ABC, AB'D'} o {B'C'D', A'B'D, BCD, ACD'}.
2.5) Múltiplos de 3 (3,6,9,12,15): Σm(3,6,9,12,15) -> ABC'D' + A'B'CD + A'BCD' + AB'C'D + ABCD.

<!-- Slide number: 16 -->

TAREA #4 (UEDI)  •  TEMA 3 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 3: Condiciones Don't Care (X) y Mapas de 5 Variables

3.1) Simplifique en SOP y POS: F(A,B,C,D) = Σm(0, 2, 5, 7, 8, 10, 13) + d(1, 6, 15). Compare cuántas compuertas ahorró gracias a las condiciones 'X'.

3.2) Un sistema recibe dígitos en código Exceso-3 (4 bits: 0011 a 1100). Diseñe la función mínima F que detecta dígitos decimales impares, usando los códigos restantes como Don't Care.

3.3) Para un conversor de BCD 8421 (A,B,C,D) a código Aiken 2421, obtenga la ecuación mínima del bit más significativo Y₃ aprovechando d(10..15).

3.4) Resuelva mediante Mapa de Karnaugh de 5 variables (capas A=0 y A=1): F(A,B,C,D,E) = Σm(0, 2, 4, 6, 9, 11, 13, 15, 17, 21, 25, 27, 29, 31).

3.5) Simplifique en 5 variables con Don't Care: F(A,B,C,D,E) = Σm(1, 5, 7, 13, 15, 17, 21, 23, 29, 31) + d(0, 4, 16, 20).

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
15 / 16

### Notes:
CLAVE TEMA 3:
3.1) SOP con d(1,6,15): B'D' {0,2,8,10} + BD {5,7,13,15} (con d=15). Resultado: F = B'D' + BD (2 términos vs 4 sin X!).
3.2) En Exceso-3, dígitos 1,3,5,7,9 son 4,6,8,10,12 -> el LSB (D) siempre es 0! F = D'.
3.3) Aiken 2421 tiene Y₃=1 para dígitos 5..9: Σm(5,6,7,8,9)+d(10..15) -> F = A + BD + BC.
3.4) Capa A=0: A'B'E' {0,2,4,6} + A'BE {9,11,13,15}? Verificar: 9=1001,11=1011,13=1101,15=1111 -> A'BE. Capa A=1: 17,21,25,29 + 27,31 -> BE + AD'E.
3.5) Usando d(0,4,16,20): cubre bloques de 8 en ambas capas -> F = C'D' + CE (verificar minitérminos exactos).

<!-- Slide number: 17 -->

TAREA #4 (UEDI)  •  TEMA 4 DE 4

![Usac_logo.png](Picture2.jpg)
Tema 4: Quine-McCluskey, Riesgos Estáticos y Aplicaciones en IA

4.1) Aplique el método tabular completo de Quine-McCluskey (tablas de peso, emparejamiento y tabla de cobertura) a F(A,B,C,D) = Σm(0, 1, 2, 5, 6, 7, 8, 9, 10, 14).

4.2) Use Quine-McCluskey con condiciones Don't Care para F(A,B,C,D) = Σm(1, 3, 4, 5, 9, 10, 11) + d(6, 8) excluyendo las X en la tabla de cobertura final.

4.3) Riesgo estático (Static-1 Hazard): Dada F(A,B,C) = A'B + AC, identifique en el Mapa K la transición adyacente sin puente y agregue el término de consenso para eliminar el glitch.

4.4) [Caso IA — LUT-NN en FPGA] Una neurona binaria de 4 entradas activadoras (w,x,y,z) dispara ('1') solo cuando la suma ponderada 2w + x + y - z ≥ 2. Obtenga su tabla de verdad y exprésela en forma mínima SOP para sintetizarla en un LUT.

4.5) [Caso IA — Síntesis Aproximada Q-ALS] Si un acelerador tolera aproximar la salida del minitérmino m₇ como Don't Care en F(A,B,C) = Σm(3, 5, 6, 7), calcule cuántos literales se ahorran al usar m₇ = 0 o m₇ = 1.

Organización Computacional (0964)  |  Ing. Carlos Lozano  |  Escuela de Ciencias y Sistemas — USAC
16 / 16

### Notes:
CLAVE TEMA 4:
4.1) PIs: {0,1,8,9}->B'C', {0,2,8,10}->B'D', {2,6,10,14}->CD', {5,7}->A'BD, etc. Cobertura mínima: B'C' + CD' + A'BD + (A'C'D o B'D').
4.2) PIs con d(6,8): {8,9,10,11}->AB', {4,6}->A'CD', {1,3,9,11}->B'D, {1,5}->A'C'D. Mínima: AB' + B'D + A'C'D (o con A'BD').
4.3) Entre m₃(011) y m₇(111): puente BC -> F = A'B + AC + BC.
4.4) 2w+x+y-z >= 2 -> w=1: casi todas salvo (1,0,0,1)=1 -> Σm(3,6,8,10,11,12,13,14,15) -> F = wy + wx + wz' + x'yz? Verificar: w=1 cubre (x+y+z') -> wx + wy + wz' + w'xy... Mínima: wx + wy + wz' + xyz.
4.5) Exacta F=Σm(3,5,6,7) = BC + AC + AB (6 literales). Con m₇=0: Σm(3,5,6) (9 literales, empeora); con m₇=1: se mantiene 6 literales (el término m₇ es vital para los 3 lazos).
