# GRID RUSH.IO v154 — Apex Fix

## Subir a GitHub

Esta copia de la v154 conserva las texturas, el sonido y los modelos originales. El archivo más grande ocupa 10,35 MiB.

1. Descomprime el ZIP. Abre la carpeta que contiene `package.json`.
2. En la raíz del repositorio, elige **Add file → Upload files**. Arrastra los ocho archivos juntos al recuadro de carga. Todos deben quedar en el mismo nivel.
3. Comprueba que aparecen los nombres de la tabla. Crea una rama para probar los cambios antes de incorporarlos a `main`, especialmente si el alojamiento se actualiza automáticamente.
4. Actualiza el servidor y la página en el mismo despliegue. Si el servicio ya ejecuta `npm start`, conserva ese comando y sus variables de entorno.
5. Al abrir la web, comprueba que se ve la v154, que aparece el monoplaza y que puedes iniciar una carrera. Si ya tenías una partida abierta, recarga la página.

| Archivo | Contenido |
| --- | --- |
| `GridRush_v39_Multiplayer.html` | Entrada del juego y simulación de la v154. Mantén el nombre para que el servidor la encuentre. |
| `monoplazas.js` | Geometrías y pinturas de las escuderías |
| `vistas.js` | Vistas de los autos para los modos gráficos de respaldo |
| `escenarios.js` | Modelos del entorno, materiales, iluminación y logos |
| `server.js` | Servidor con las rutas de los recursos, salas y clasificación |
| `accounts.js` | Cuentas opcionales |
| `package.json` | Dependencias y comandos de inicio |
| `LEEME.md` | Esta guía |

Sube los archivos descomprimidos. Conserva la configuración privada del servicio fuera del repositorio. El ZIP y la versión autónoma son descargas alternativas. Usa solo una versión del HTML en la raíz del proyecto.

## Jugar en solitario

Mantén los tres archivos de recursos junto a `GridRush_v39_Multiplayer.html` y abre el HTML desde la carpeta descomprimida. También puedes ejecutar el servidor local. Para jugar con otras personas se necesita el servidor.

1. Pulsa el casco para editar tu nombre.
2. Cambia de escudería con las flechas o con la tarjeta de la izquierda. Arrastra el auto para girarlo.
3. Elige el circuito en la tarjeta que muestra su trazado.
4. Pulsa **¡Correr!** y espera la señal de salida.

| Control | Función |
| --- | --- |
| W o flecha arriba | Acelerar |
| A y D o flechas laterales | Girar |
| S o flecha abajo | Frenar o retroceder |
| Espacio | Frenar a fondo |
| C | Alternar cámara cercana y clásica en 3D |
| V | Cambiar de perspectiva |
| M | Silenciar o activar todo el sonido |
| P o Esc | Abrir la pausa en solitario |

El botón de ajustes reúne los controles de cámara, mapa, iluminación, sonido y calidad. En pantallas táctiles usa los controles en pantalla. La vista cercana requiere WebGL. Si el navegador usa el modo de respaldo en 2.5D, la distancia de la cámara 3D queda desactivada.

## Ejecutar el servidor del juego

Usa Node.js 20 o posterior. Desde la carpeta descomprimida, ejecuta los dos comandos siguientes.

```sh
npm install
npm start
```

Abre [el juego local](http://localhost:8080/) en el navegador. El puerto predeterminado es 8080 y se puede ajustar con `PORT`. Para comprobar las salas localmente, abre el juego en dos ventanas como invitado, crea una partida privada y entra desde la otra usando el código. Las partidas públicas y privadas requieren que los jugadores se conecten al mismo servidor.

La cuenta de piloto y el progreso persistente usan PostgreSQL a través de la variable de entorno `DATABASE_URL`. El servidor admite invitados sin base de datos. El paquete no incluye credenciales ni configura servicios externos.

## Posiciones y Mónaco en la v154

- **Clasificación.** El juego sigue el tramo que estabas recorriendo antes de salir de pista. Al volver contrasta la distancia recorrida con el sentido de marcha y corrige el avance de forma gradual. Los demás pilotos pueden adelantarte si pierdes tiempo.
- **Vueltas.** El contador conserva los controles validados. Una salida normal que cruza un control intermedio permite seguir avanzando. Solo se inicia una vuelta nueva al cruzar la meta hacia delante con los controles en orden. Retroceder y volver a pasar por la línea no suma una vuelta extra.
- **Reincorporación.** Si tomas un atajo que te lleva a otra sección, el aviso «Vuelve al trazado» indica que debes retomar el tramo amarillo del minimapa. El auto permanece bajo tu control.
- **Mónaco.** La dirección tiene mayor recorrido a baja velocidad en las curvas más cerradas. Frena antes de entrar, sobre todo si llueve. Los rivales reducen la velocidad antes del vértice y dejan más espacio en el interior de las horquillas. Se suavizaron los desniveles y se retiraron los pianos que se levantaban o invadían el otro lado de la pista.
- **Salas.** El cliente envía el avance corregido al servidor. Para que el cambio se aplique a todos, usa la página y los recursos de este paquete y recarga el juego en todos los dispositivos. Se mantiene el protocolo 98.

## Aceleración y sonido de la v153

### Al volante

Mantén presionado el acelerador desde la parrilla. El coche empezará a moverse con la señal de salida. El pedal virtual aplica la potencia de forma progresiva con el teclado y con la pantalla táctil. Puedes dosificar el gas con pulsaciones cortas a la salida de una curva. Al soltar, el motor deja de empujar de inmediato.

La tracción limita la salida, especialmente con lluvia, derrape o fuera del asfalto. El empuje depende de la marcha y de las revoluciones. La resistencia del aire aumenta con la velocidad. Los rivales usan la misma curva y mantienen sus perfiles de piloto. La transmisión automática de ocho marchas sincroniza el sonido con las interrupciones de par. Se conservan los frenos, la inercia al soltar el acelerador, la dirección y las reglas del rebufo.

| Prueba en recta plana | v152 | v153 |
| --- | ---: | ---: |
| 0 a 100 km/h en seco | 0,78 s | 2,40 s |
| 0 a 200 km/h en seco | 1,73 s | 4,53 s |
| 0 a 250 km/h en seco | 2,31 s | 6,32 s |
| 0 a 100 km/h con lluvia | 0,81 s | 2,96 s |
| Velocidad máxima en seco | 279 km/h | 279 km/h |

Los tiempos se midieron en la simulación del juego, a 60 pasos por segundo, con acelerador a fondo, sin rebufo ni limitación de invitado. La pendiente, el tráfico y el agarre influyen en cada circuito. Es una calibración de conducción arcade.

### Audio

- Toca o pulsa una tecla para activar el audio. Abre **Audio** en el garaje. **Oír circuito** reproduce la pista seleccionada. Las flechas recorren los temas sin cambiar tu carrera.
- La música parte al 22 %. Si el navegador conserva los ajustes de la v152, se respeta cualquier nivel inferior, incluido el silencio. La v153 guarda sus propios ajustes de música, motores y efectos.
- Pulsa **Música activa** para apagar solo la música. **Música apagada** recupera el último nivel. La tecla **M** y el altavoz silencian o reactivan toda la mezcla.
- Desde la pista, elige el engranaje y **Ajustar audio**. En solitario se pausa la conducción mientras ajustas el sonido. En línea la carrera continúa.
- Durante la cuenta atrás se despeja el audio para que se oiga el semáforo. La música cede espacio a los cambios, las frenadas, los adelantamientos y los impactos. Al entrar en rebufo o superar los 224 km/h a fondo se refuerza la percusión en el siguiente bloque musical disponible. El ritmo aumenta desde la cuarta vuelta y vuelve a subir en la última.
- Para que todos los pilotos usen la misma aceleración, abre la v153 en todos los equipos y recarga las pestañas antiguas. Se conserva el protocolo 98 del servidor y el sistema de posiciones.

### Música y créditos

Los 16 arreglos electrónicos y orquestales adaptan motivos de partituras históricas de dominio público. El juego cambia la instrumentación, el registro, el tempo, la armonización y el ritmo según la escena. El navegador sintetiza la música en estéreo, sin grabaciones musicales ni descargas externas. La pantalla de audio identifica el tema y la fuente de cada adaptación.

| Escena | Obra | Autor o tradición | Fuente | BPM iniciales |
| --- | --- | --- | --- | ---: |
| Garaje | Claro de luna · Presto agitato | L. van Beethoven | Op. 27 n.º 2 · III · Cappi, 1802 | 128 |
| Sala online | Habanera | Georges Bizet | Carmen · I · Choudens, 1875 | 132 |
| Monza | Guillermo Tell | Gioachino Rossini | Final de la obertura · Troupenas, 1829 | 158 |
| Montecarlo | El lago de los cisnes | Piotr I. Chaikovski | Op. 20 · Escena, acto II · Jurgenson, 1895 | 152 |
| Silverstone | Marte · Los planetas | Gustav Holst | Op. 32 · I · Goodwin & Tabb, 1921 | 156 |
| Spa | En la gruta del rey de la montaña | Edvard Grieg | Peer Gynt · Op. 46, IV · manuscrito, 1888 | 161 |
| São Paulo | Brejeiro | Ernesto Nazareth | Tango brasileiro · Fontes & Cia., 1893 | 150 |
| Suzuka | Sakura Sakura | Tradicional japonesa | Sōkyokushū · Ministerio de Educación, Tokio, 1888 | 154 |
| Spielberg | Sinfonía n.º 40 | W. A. Mozart | K. 550 · I · Breitkopf & Härtel, 1880 | 159 |
| Sakhir | Alla turca | W. A. Mozart | Sonata K. 331 · III · Artaria, hacia 1784 | 156 |
| Montreal | Dies irae | Secuencia gregoriana | Graduale Romanum · edición vaticana, 1908 | 151 |
| Austin | When Johnny Comes Marching Home | Louis Lambert | Henry Tolman & Co., 1863 | 158 |
| Detroit | Sinfonía n.º 5 | L. van Beethoven | Op. 67 · I · Breitkopf & Härtel, 1862 | 160 |
| Nürburgring | Tocata en re menor | J. S. Bach | BWV 565 · Breitkopf & Härtel, 1867 | 164 |
| Imola | El verano · Presto | Antonio Vivaldi | RV 315 · III · Le Cène, 1725 | 162 |
| Resultados | Himno a la alegría | L. van Beethoven | Sinfonía n.º 9 · IV · Schott, 1826 | 137 |

## Interfaz de la v151

Para ver el paisaje de la portada, elige **Italian Speed Ring** con luz de día y usa la cámara cercana en 3D. Al salir de la parrilla verás el cartel del piloto y el castillo. Las tribunas, las vallas publicitarias y los árboles incorporan nuevos detalles. Las dos pistas italianas comparten el panorama de las colinas y el viaducto.

- Busca tu fila amarilla en la clasificación a la izquierda. Las diferencias se estiman en segundos según el momento en que el líder pasó por el mismo punto. Cuando faltan muestras, el tablero indica metros aproximados o vueltas de diferencia.
- El panel derecho muestra tu posición. El punto amarillo marca tu auto en el mapa del circuito.
- El arco de colores indica las revoluciones del motor. Debajo están la velocidad y la marcha. A la izquierda se muestra el estado del auto o del asfalto. **REBUFO** se ilumina cuando aprovechas la estela de otro piloto. Las cuatro barras turquesa indican qué fracción de la velocidad máxima actual llevas.
- Pulsa el reloj para abrir la pausa en solitario. Abajo a la izquierda están los botones de cámara, clasificación completa y ajustes. En pantallas táctiles, las flechas sirven para girar y los pedales de la derecha para frenar y acelerar. Usa MAX para frenar a fondo.
- Se conservan las siete vueltas, las 13 pistas, las 20 escuderías, la conducción, las colisiones, la clasificación de carrera, el sonido y el servidor de la v150.

## Monoplazas de la v150

- Las cuatro ruedas conservan el mismo radio en el plano de giro. Las llantas llevan ocho radios, un aro metálico y un centro de color. Puedes arrastrar el auto en el garaje para verlas de perfil.
- Las 20 escuderías usan sus emblemas en los costados, el número del auto en la nariz y las siglas en el alerón trasero. El encuadre del garaje se ajusta al girar el monoplaza.
- Dos salidas integradas en el difusor emiten llamas al subir de marcha y cerca de la velocidad máxima. La intensidad varía con la velocidad y las llamas se apagan al frenar. La preferencia de movimiento reducido del sistema modera el efecto.
- La vista WebGL calcula las llamas en 3D. La vista 2.5D y el garaje de respaldo usan imágenes renderizadas del modelo actualizado. En estas vistas de respaldo, los giros se muestran en ángulos discretos.
- Se conservan los trazados, los escenarios de la v149, las físicas, las colisiones, las posiciones, el sonido, las cuentas y el protocolo de las salas.

## Escenarios de la v149

En el selector, cada trazado aparece sobre una vista de su paisaje. En pista, los pórticos, la vegetación, las tribunas y las banderas llevan los colores de la sede. El paisaje se adapta a la iluminación y a la lluvia. Los edificios y las vistas son interpretaciones arcade de cada región.

| Circuito del menú | Sede | Qué buscar al correr |
| --- | --- | --- |
| Italian Speed Ring | Monza, Italia | Castillo en la colina, cipreses, villas y viaducto |
| Riviera Street Circuit | Montecarlo, Mónaco | Hotel de la Riviera, palmeras y laderas junto al puerto |
| British Racing Park | Silverstone, Reino Unido | Gran rueda panorámica, torre del reloj y casas rurales |
| Ardennes Circuit | Ardenas, Bélgica | Bosques de coníferas, campanario y escultura de esferas metálicas |
| São Paulo Raceway | São Paulo, Brasil | Puente atirantado, palmeras y barrios de colores |
| Sakura Circuit | Suzuka, Japón | Monte Fuji, pagodas, portales torii y cerezos en flor |
| Austrian Mountain Ring | Spielberg, Austria | Cumbres nevadas, cabañas alpinas y teleféricos |
| Desert International Circuit | Sakhir, Baréin | Dunas, palmeras, torres gemelas y torre del circuito |
| Island Racing Circuit | Montreal, Canadá | Arces otoñales, puente colgante y cúpula geodésica |
| Texas Grand Circuit | Austin, Estados Unidos | Mesetas, cactus y torre de observación roja |
| Motor City Street Circuit 1985 | Detroit, Estados Unidos | Torres cilíndricas, puente y fábricas junto al río |
| Eifel Grand Prix Ring 1985 | Nürburg, Alemania | Castillos en las colinas y bosques de abetos |
| San Marino Heritage Circuit 1985 | Imola, Italia | Fortalezas, campanarios y tejados de arcilla |

La vista 3D de WebGL muestra las banderas ondeando. Si activas la preferencia de movimiento reducido del sistema, las banderas quedan quietas. La vista de respaldo 2.5D simplifica los detalles lejanos y la vista cenital usa siluetas.

La actualización visual conserva la conducción, los trazados, las zonas de colisión, los sonidos y la clasificación de la v148. El servidor y el protocolo de las salas siguen siendo los de la v148.

## Cambios de la v148

- El cronometraje usa la misma línea central suavizada que los rivales. Sigue la trayectoria por sectores y comprueba el sentido de los cruces de meta. Los empates en pista mantienen el orden anterior dentro de un margen de 0,68 unidades del trazado. Al terminar decide el tiempo de llegada.
- En escritorio la tabla incluye al líder y a los rivales cercanos en la clasificación. Las diferencias se expresan en metros estimados desde el líder según la escala del velocímetro. La flecha en tu fila indica los puestos ganados o perdidos. P junto al nombre de un rival indica su posición.
- Las ruedas giran con la velocidad y la dirección en WebGL. La carrocería responde a la frenada, la aceleración, los virajes, los contactos y los bordillos. La cámara de respaldo 2.5D usa una animación simplificada. Se respeta la preferencia de movimiento reducido en los efectos de carrocería.
- Los motores rivales conservan su canal al adelantarte. La mezcla ajusta intensidad, tono y posición estéreo según el movimiento de los autos. Se han retocado los cambios, bordillos, derrapes, golpes, lluvia, túneles y la señal de largada.
- El servidor ordena a los pilotos desde un instante común de carrera y separa los tiempos finales de la interpolación de red. Para usar estos cambios en salas hay que instalar juntos la página, los recursos y el servidor incluidos en este ZIP.

Se mantienen las 13 pistas, las 20 escuderías, las siete vueltas, las copas y las cuentas opcionales. El paquete contiene el código de ejecución y los recursos locales. Se conserva el protocolo 98.
 
Los créditos de los trazados y el texto de la licencia MIT se conservan dentro del juego. En solitario se consultan desde el perfil del piloto.
