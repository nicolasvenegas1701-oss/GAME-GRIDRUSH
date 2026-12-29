# GRID RUSH.IO v201 · Inmersión durante la carrera

Con la v200.4 separada, extrae GridRush_v201_2_Juego.zip en la raíz y reemplaza los archivos. En una instalación completa extrae los dos paquetes juntos. Conserva el nombre GridRush_v39_Multiplayer.html. Reinicia Node y recarga la página. El HTML independiente es para pruebas locales y no hace falta subirlo.

En la vista 3D WebGL se acumula suciedad, se desgasta la banda de rodadura y los discos se encienden bajo frenada intensa. Los discos se aprecian mejor de costado. El casco sigue los giros y los alerones vibran a alta velocidad. El aire caliente se aprecia en seco en calidad alta o intermedia. La preferencia de movimiento reducido desactiva estas animaciones. Los restos de goma aumentan en las curvas y las frenadas dejan hasta 480 segmentos dobles por carrera. Los efectos son locales y visuales. No cambian la conducción ni las estadísticas.

# GRID RUSH.IO v200.4 · Sonido del ERS

Esta edición añade pequeñas descargas al sonido del ERS y mantiene su nivel medio. No cambia la física ni requiere nuevas dependencias o migraciones.

## Instalación en GitHub

Si ya tienes la v200.3 separada, descomprime solo GridRush_v200.4_2_Juego.zip. Para una instalación completa, extrae ambos paquetes en la misma carpeta. Sube el contenido a la raíz del repositorio y reemplaza los archivos anteriores. Conserva el nombre GridRush_v39_Multiplayer.html que utiliza server.js. No subas los ZIP ni el HTML independiente de prueba.

En Render conserva la configuración y las variables de entorno actuales. Despliega el commit si el despliegue automático está desactivado. Recarga la página y prueba el ERS acelerando en recta con E o con la zona ERS del acelerador táctil.

## Versiones anteriores

# GRID RUSH.IO v200.3 · Impulso eléctrico

Con la v200.2 instalada basta extraer GridRush_v200.3_2_Juego.zip en la raíz, sustituir los archivos, reiniciar Node y recargar la página. Para una instalación nueva, extrae los dos paquetes v200.3 juntos.

Acelera en pista a partir de 45 km/h y mantén E o la zona ERS del acelerador táctil. Los arcos y el sonido corresponden al despliegue del jugador local. El volumen depende de Efectos. La preferencia de movimiento reducido deja un resplandor y líneas fijas. Sin cambios de física, batería o red.

# GRID RUSH.IO v200.2 · Entornos de carrera

Si ya instalaste la v200.1, extrae solo GridRush_v200.2_2_Juego.zip en la raíz, reemplaza los archivos de la versión anterior, reinicia el servidor Node y recarga la página. Para una instalación nueva, extrae ambos paquetes v200.2 en la misma carpeta. No cambian la base de datos ni las dependencias.

Los panoramas se generan por pista y clima. El follaje bajo comparte la textura de las tribunas. Se conservan el QR de las salas privadas, los trazados, los límites de pista y los puntos de colisión. Para revisar los detalles, prueba el puerto de Mónaco, las pagodas de Suzuka y las dunas de Sakhir.

## Historial de versiones

# GRID RUSH.IO v200.1 · Invitaciones por QR

Si ya tienes la v200, extrae solo GridRush_v200.1_2_Juego.zip en la raíz y sustituye los archivos anteriores. Para una instalación nueva extrae ambos paquetes juntos. Reinicia el servicio Node y vuelve a cargar el juego. No hay cambios de base de datos ni dependencias de ejecución nuevas.

1. Crea una sala privada y pulsa QR junto a Copiar código.
2. Muestra la imagen a los jugadores o usa Copiar enlace. Compartir aparece si el navegador lo admite.
3. Al escanear, el jugador puede escribir su nombre de invitado o usar Mi cuenta. Pulsa Entrar a la sala para confirmar.

Se genera el QR localmente. El enlace incluye el origen del juego, el código y un identificador aleatorio de esa sala. No incluye la contraseña, sesión ni clave del jugador. Quien reciba el enlace podrá intentar entrar, igual que con el código manual. El QR se puede reutilizar mientras la misma sala vuelva a estar disponible en el lobby. No reserva una plaza y deja de servir al cerrarse la sala.

Usa la URL pública de tu servidor, accesible desde los teléfonos. Un enlace localhost apunta al dispositivo que lo abre. El QR no está disponible en salas públicas, colas de emparejamiento ni durante la carrera. El chat de la v200 mantiene sus restricciones.

El generador incluido en el HTML está basado en QRCode for JavaScript. Conserva LICENCIA-QR.txt junto al proyecto.

# GRID RUSH.IO v200 · Amigos e invitaciones

Si ya tienes la v199, extrae solamente GridRush_v200_2_Juego.zip y sustituye los archivos de la raíz del proyecto. En una instalación nueva extrae los dos ZIP juntos. Conserva DATABASE_URL y reinicia el servicio Node en una instancia. La cuenta de PostgreSQL debe poder crear tablas e índices. Los datos de versiones anteriores se conservan.

## Amigos

Inicia sesión y abre Amigos desde Inicio. Añade a otro piloto por el nombre exacto de su cuenta. Puedes aceptar, rechazar o cancelar solicitudes, eliminar amigos y desbloquear pilotos desde Privacidad. El contador incluye solicitudes e invitaciones. El panel se actualiza automáticamente y tiene un botón para actualizar de inmediato.

Crea una sala privada desde Amigos o abre Amigos en una sala privada ya creada. Pulsa Invitar junto al nombre. El destinatario puede pulsar Entrar desde su panel sin escribir códigos. La invitación es individual y caduca en dos minutos o al iniciar la carrera. El jugador debe salir de cualquier otra sala para entrar.

## Chat rápido

Solo los jugadores con cuenta presentes en una sala privada pueden usarlo antes de la carrera. El canal Grupo se dirige a los participantes registrados de la sala. Los susurros están desactivados inicialmente. Para usarlos, ambos amigos deben habilitarlos en Privacidad y estar en la misma sala. En Chat de sala, selecciona el destinatario y pulsa una de las doce frases. Si el destinatario deja de estar disponible, se cierra la pestaña de chat.

No se permite texto libre. No hay mensajes globales, chat público ni buzón de mensajes privados. El servidor acepta identificadores de frases y comprueba el canal y la relación entre jugadores. Las frases permanecen en memoria como máximo dos minutos y se eliminan al comenzar la carrera. Bloquear elimina la amistad y evita el contacto social, pero no impide coincidir en una carrera o entrar con el código de sala.

## Pruebas

Con Node 22.13+ o 24, ejecuta npm run check y npm test en la raíz. Las pruebas de cuentas utilizan SQLite temporal. social.cjs prueba las rutas con sesiones simuladas y salas locales sin abrir un puerto.

# GRID RUSH.IO v199 · Misiones

Si ya tienes v198, extrae únicamente GridRush_v199_2_Juego.zip en la raíz del proyecto y sustituye los archivos anteriores. En una instalación nueva extrae los dos ZIP en la misma carpeta. Conserva DATABASE_URL y reinicia el servidor Node. El servidor necesita permisos de creación de tablas e índices en PostgreSQL. No hace falta borrar datos anteriores.

## Panel de piloto → Misiones

Solo para cuentas. El número rojo incluye todos los premios pendientes. Puedes cobrar un premio individual o usar Cobrar todo para recoger ambas pestañas, incluidos los pendientes del período anterior. El servidor calcula las cantidades y acredita cada premio una sola vez. Los Grid Dollars se suman a la billetera y la experiencia al nivel de piloto. No cambian los puntos de liga.

- Diarias. Finaliza una carrera online, registra una vuelta válida y cumple un objetivo rotativo. Las tres misiones con su bono entregan 60 GD y 135 XP.
- Semanales. Finaliza seis carreras online, termina en tres circuitos distintos, registra siete vueltas válidas y marca tiempos de Contrarreloj en cuatro circuitos distintos. El quinto objetivo rota entre top 5, podios y posiciones ganadas. Con el bono suman 300 GD y 610 XP.
- La renovación diaria ocurre a las 00:00 UTC. Las semanales cambian el lunes a la misma hora. Los premios se mantienen un período adicional para cobrarlos. El bono se habilita al completar el grupo.
- Las carreras online cuentan por su fecha de salida una vez guardado el resultado final. Los abandonos y las carreras locales con IA no cuentan. En Contrarreloj se usa la hora de registro de la vuelta válida. Las posiciones ganadas se calculan desde el puesto de salida hasta la meta. Se incluyen resultados válidos ya guardados de los períodos vigentes y anteriores.

Ejecuta npm run check y npm test con Node 22.13+ o 24 para repetir las pruebas locales sin tocar la base de producción.

# GRID RUSH.IO v198 · Ligas

Si tienes los recursos v196 o v197, descomprime solo GridRush_v198_2_Juego.zip en la raíz del proyecto y sustituye los archivos anteriores. Para una instalación nueva, descomprime ambos ZIP en la misma carpeta. Conserva DATABASE_URL. Reinicia el servicio Node con npm start. Usa una instancia y PostgreSQL para las cuentas. Las tablas de ligas se crean al acceder al progreso, sin borrar resultados antiguos.

## Competitivo
Entra con tu cuenta y pulsa Competitivo. Hay hasta 20 pilotos reales con rendimiento de serie. Las salas buscan inicialmente una diferencia máxima de 450 PL y amplían el margen en 450 PL cada 15 segundos. Al confirmar dos pilotos comienza la cuenta atrás de 30 segundos. Salir de la cola antes de la cuenta regresiva en pista no cuesta PL. Si el anfitrión abandona en carrera, otro piloto toma su lugar como anfitrión.

Los puntos de liga (PL) empiezan en 0. El servidor compara la proporción de rivales superados con la esperada según los PL de cada oponente. Con dos pilotos de igual puntuación se ganan 44 PL al vencer y se pierden 24 al terminar segundo. Un abandono, desconexión sin finalizar, inactividad o llegada fuera de plazo resta 45 PL, sin bajar de 0. Hay 90 segundos de margen tras la primera llegada y un límite total de 20 minutos. La carrera se liquida una vez al cerrarse. Los puntos de carrera anteriores siguen su propio sistema y requieren dos llegadas válidas. Las comprobaciones de tiempos son básicas y la simulación del movimiento sigue en el cliente.

## Perfil y temporadas
Bronce desde 0, Plata 500, Oro 1000, Platino 1500, Diamante 2000, Maestro 2500 y Leyenda 3000. Las dos carreras posteriores a cada ascenso protegen el umbral al finalizar. Un abandono consume la protección de esa carrera y aplica la penalización. Al iniciar otro mes UTC se conserva el 65 % de la última temporada jugada, redondeado hacia abajo. La fecha de salida define la temporada. Se muestran hasta 24 temporadas y los últimos ocho cambios.

El país es opcional, público y declarado por el jugador. El filtro usa el país actual. El ranking mensual muestra hasta 50 pilotos por puntuación de liga. Histórico conserva los puntos de carrera.

Al completar una carrera se habilitan los premios acumulativos según la mejor liga alcanzada. En Tienda → Mi colección se pueden equipar siete títulos, dos cascos, unas llantas y tres pinturas con efectos animados. Las pinturas reutilizan la carrocería, el motor y los accesorios de las ediciones Fénix, Púlsar y Anubis.

## Comprobación local
Con Node 22.13+ o 24, ejecuta npm run check y npm test en la carpeta extraída. Las pruebas usan una base de datos temporal en memoria y salas simuladas.

# GRID RUSH.IO v197 · Contrarreloj
Descomprime ambos paquetes en una carpeta y sube el contenido a la raíz. Si ya tienes los recursos v196, actualiza solo el segundo paquete. Reinicia el servidor con npm start. Usa una instancia con PostgreSQL. Las tablas se crean al acceder al progreso. Cada nuevo intento reemplaza al anterior de la misma cuenta. El intento vence a los 15 minutos y se pierde al reiniciar el servidor.

Desde Solo, pulsa Contrarreloj. Una vuelta, tres sectores, auto de serie, de día en seco. Morado indica récord mundial de sector, verde mejora personal, amarillo tiempo más lento y rojo vuelta inválida. El delta compara tu tiempo con el del fantasma a igual distancia. El invitado conserva su mejor tiempo mientras la pestaña siga abierta. Con cuenta se guardan tiempos y trayectorias, visibles como fantasmas para otros jugadores. El reto cambia el lunes a las 00:00 UTC. La validación comprueba muestras, recorrido y tiempos plausibles, sin simular toda la física en el servidor.

# GRID RUSH.IO v196 — DRS y ERS

DRS automático en rectas secas al acelerar desde 115 km/h cerca de otro auto. ERS desde 45 km/h con E o deslizando hacia arriba sobre GAS. Ocho segundos de carga inicial. Recuperación al frenar o soltar el acelerador.


## Crea a tu piloto

Abre **Mi cuenta → Crear piloto** o **Tienda → Piloto → Crear piloto**. Elige uno de los dos modelos 3D y personalízalo gratis. Ambos admiten las mismas opciones. Al cambiar de modelo se conservan los rasgos que hayas seleccionado, los colores y el equipo. Los rasgos iniciales que no hayas tocado se adaptan al nuevo modelo.

**Ver base** permite girar el cuerpo sin cabeza en pose T. **Ver piloto** recupera la vista personalizada. Esta vista es temporal y solo cambia el modelo al elegir Hombre o Mujer. Para guardar el personaje con los brazos extendidos, selecciona **Pose T** entre las poses y guarda los cambios.

Las dos bases y las dos cabezas se modelaron en el motor del juego a partir de las referencias visuales aprobadas. La cabeza, el casco y los diseños son independientes.

En **Rostro → Piel**, elige **Rush** o **Solaris** para aplicar la cara, los colores, el pelo y los detalles del personaje. Conservas tu cuerpo, tu pose, tu dorsal, tu traje y la configuración del casco. Si el casco está puesto, el editor lo oculta mientras trabajas en el rostro. Para mostrar la cara en el perfil y el podio, elige **Casco → Forma → Descubierto**. Pulsa **Guardar local** o **Guardar piloto** al terminar. **Restablecer** recupera la última versión guardada.

Al empezar con un perfil nuevo, el cuerpo masculino propone Rush y el femenino propone Solaris. Cuando eliges expresamente un rostro, queda fijado aunque cambies de cuerpo. Los perfiles anteriores conservan los valores guardados.

| Sección | Qué puedes cambiar |
| --- | --- |
| Base | Hombre o mujer y ocho poses, incluida la pose T. La pose con el casco en la mano descubre el rostro. |
| Rostro | 16 tonos de piel o color libre, pecas y otras marcas, mandíbula, pómulos, nariz, labios, forma, tamaño, separación y color de ojos, cejas, pestañas, expresión y pendientes. |
| Pelo | 12 opciones, incluidos moño alto, degradado, bob corto y sin pelo. Color, mechas, barba, color de barba y accesorios. |
| Traje | Colores principal, lateral y de franja, patrón, tejido, emblema, tinta, dorsal de 00 a 99 y posición del dorsal. |
| Equipo | Modelos y colores de guantes y botas, hebilla y suelas. |
| Casco | Uso en perfil y podio, diseño, acabado, alerón, pintura de carcasa y bandas, color y acabado de la visera. |

- Arrastra el modelo o usa las flechas del teclado con la vista enfocada. El botón de giro avanza 45° por pulsación. **Acercar** muestra el rostro o la pieza que estás editando.
- El círculo multicolor abre el selector de color del dispositivo. La flecha circular recupera el tono vinculado al equipo, el color del pelo o el valor predeterminado indicado en cada campo.
- El editor acerca el rostro y muestra el casco automáticamente en sus respectivas secciones. En **Casco → Forma → Perfil y podio** eliges cómo se muestra el piloto al guardar. **Poner casco** y **Quitar casco** también cambian ese ajuste.
- **Al azar** propone cambios de rostro y pelo. Mantiene el modelo, el equipo, la pose y el número.
- Si vienes de la v158, la complexión curvilínea se abre con el modelo mujer y las otras tres con el modelo hombre. Se mantienen los rasgos elegidos, el equipo y los colores. Puedes cambiar la base y guardar el resultado en cualquier momento.
- **Restablecer** recupera lo último que guardaste. Cerrar con la X o Escape descarta la edición. **Guardar piloto** conserva una apariencia por cuenta. Los perfiles de la v157 conservan sus diez selecciones y reciben valores iniciales para las piezas nuevas.
- Un invitado puede usar **Guardar local** si el navegador admite almacenamiento local. La apariencia es independiente de la cuenta. Al cambiar de dispositivo, navegador o ubicación del HTML autónomo, el navegador podría no recuperar esos datos.
- Al equipar un traje, se recuperan sus dos colores principales. Equipar un casco aplica su diseño y sus colores. Equipar una visera cambia su color. Las demás decisiones del editor se mantienen. Puedes volver a editar las piezas sin perder compras.
- La figura completa se ve en el editor, en la tienda y en el podio. La sala usa un retrato. En pista el piloto lleva casco y el monoplaza utiliza una versión simplificada de la pintura y la visera. El dorsal personal va en el traje y el auto conserva el número oficial de su escudería. Los ajustes estéticos no cambian la física.



## Monoplazas especiales

En **Tienda → Monoplaza → Ediciones**, arrastra la vista para girar el auto. **Oír motor** reproduce una aceleración breve respetando el silencio y el nivel de Motores. **Probar en pista** inicia una carrera individual sin coste ni premios en el circuito seleccionado. La prueba dura esa carrera. Al reiniciar o volver al menú se recupera la configuración de la cuenta. Solo se prueba el monoplaza seleccionado, con el resto del equipo que ya usabas.

| Edición | Motor | Efecto | Precio | Pintura anterior |
| --- | --- | --- | ---: | --- |
| Fénix | V8 volcánico | Alas desplegables y brasas | 95 GD | Mandarina |
| Boreal | Turbina polar | Cristales y copos de nieve | 130 GD | Glaciar |
| Púlsar | Impulsor de plasma | Rotores gemelos y anillos de neón | 165 GD | Pulso |
| Cobra | Bóxer de competición | Capucha expansible y estela verde | 190 GD | Lima ácida |
| Anubis | V12 del desierto | Disco solar y destellos dorados | 300 GD | Carbono y oro |

Las ediciones añaden carrocerías animadas al chasis de tu escudería. Conservan la física, las colisiones y el rendimiento. El sonido se obtiene procesando las grabaciones de motor del juego con capas, filtros y curvas de reproducción distintas. Son perfiles artísticos. **Escudería** sigue disponible gratis. Los compradores de las cinco pinturas de la v156 ya poseen la edición equivalente. Sus identificadores, precios pagados y selecciones se conservan.

La vista 3D con WebGL ofrece los modelos animados y efectos completos. Para cuidar el rendimiento, la geometría adicional aparece en los autos cercanos y las partículas se reducen según la calidad. La preferencia del sistema de reducir movimiento limita animaciones. La vista 2D y los dispositivos sin WebGL muestran versiones simplificadas de los autos. El editor del piloto también funciona sin WebGL con una vista giratoria por software.

## Tienda, colección y mejoras

Usa la versión del ZIP para guardar compras. Puedes ver el catálogo como invitado. Para comprar, pulsa **Tienda → Iniciar sesión** o entra desde el casco del menú y elige **Mi cuenta**. Guarda el código de recuperación en privado si creas una cuenta.

- **Piloto** permite combinar traje y título. Se ven en el perfil y en la sala. Los títulos comprados también aparecen en el podio.
- **Casco** permite cambiar la pintura y la visera por separado. El retrato ilustra la combinación. En pista se aplica al modelo 3D del casco.
- **Monoplaza** ofrece ediciones y llantas para las 20 escuderías. Arrastra el auto para girarlo. La vista 2D y las miniaturas usan una aproximación de los colores.
- **Mejoras** ofrece tres niveles por componente. Selecciona una pieza y un nivel para comparar el efecto y consultar el precio. Para comprar el nivel siguiente necesitas tener el anterior. Los porcentajes indican el efecto total del nivel elegido.
- **Mi colección** muestra lo que ya tienes. Cambia de diseño, vuelve a la pieza de serie o equipa un nivel inferior gratis. Las compras quedan vinculadas a la cuenta, incluso al cambiar de escudería.
- Puedes combinar varias vistas previas antes de comprar. Confirma cada artículo por separado. Una compra equipa solo esa pieza. Cerrar la tienda descarta las vistas previas. El botón del saldo muestra los ingresos, los gastos y el historial.

| Mejora | Nivel 1, 75 GD | Nivel 2, 165 GD | Nivel 3, 290 GD |
| --- | ---: | ---: | ---: |
| Respuesta al acelerar | +4 % | +8 % | +12 % |
| Recuperación del agarre en lluvia | +3 % | +6 % | +9 % |
| Empuje del motor | +1,5 % | +3 % | +4,5 % |
| Fuerza de los frenos | +2 % | +4 % | +6 % |

Las mejoras se activan en solitario y en salas privadas, incluidas las copas privadas. Todas las salas públicas y búsquedas automáticas usan las prestaciones de serie. El límite de velocidad del auto se conserva. Los diseños se ven en todos los modos. Al entrar a una sala el servidor fija el equipo para esa sesión. Si quieres cambiarlo, hazlo antes de entrar.

**Grid Dollars (GD)** es la moneda del juego. El saldo incluye 150 GD de bienvenida por cuenta, también para cuentas existentes, más los premios históricos y futuros, menos el precio pagado por cada compra. Cambiar de sesión conserva el saldo. Una carrera online terminada y validada otorga entre 25 GD por el puesto 20 y 120 GD por el primero. Cada puesto ganado añade 5 GD. Los retiros y las carreras en solitario no dan GD. No hay pagos con dinero real.

### Probar con cuentas locales

Con Node.js 24, abre una terminal en la carpeta descomprimida y ejecuta el siguiente comando. La prueba local usa módulos incluidos en Node.

```sh
npm run local
```

Abre [Grid Rush local](http://127.0.0.1:8080/) y registra un piloto de prueba. El servidor se enlaza a 127.0.0.1 y guarda sus cuentas en `~/.gridrush/local-156.db`. Esta base es independiente de las cuentas online. Solo se usa con el argumento de desarrollo local, fuera de Render y de producción. Para cerrar el servidor pulsa Ctrl+C en la terminal.

`npm test` ejecuta las pruebas de la tienda en memoria con Node.js 24. `npm run check` comprueba la sintaxis de los archivos del servidor y los recursos. El HTML autónomo permite correr en solitario y probar combinaciones en la tienda. Para guardar compras hay que abrir el juego desde el servidor.

### Actualización del servidor existente

Conserva el valor actual de `DATABASE_URL` en tu alojamiento. Para usar las cuentas compartidas instala las dependencias con `npm install` e inicia con `npm start`. Al acceder a la tienda, las estadísticas o las salas con cuenta, el servidor crea las tablas adicionales `gr_items156`, `gr_equipped156` y `gr_pilots157` si faltan. El usuario de PostgreSQL debe poder crear tablas en el esquema del juego. Se conservan las cuentas y resultados anteriores. Sin una base de datos configurada solo se permiten invitados.

Para cambiar precios o colores edita `taller.js` y vuelve a desplegar cliente y servidor juntos. Conserva los identificadores de artículos vendidos. Los precios nuevos se aplican a compras futuras. Los pagos de GD se registran en el servidor y se validan antes de equipar la pieza. Se conserva el sistema de carrera de la v155, con simulación en los clientes y comprobaciones básicas de tiempos en el servidor.

## Subir a GitHub

En cada largada se sortea día, atardecer o noche con la misma probabilidad, independientemente de la lluvia. En línea, el servidor elige la hora para toda la sala. El control de iluminación solo cambia tu pantalla hasta la siguiente carrera. El archivo más grande ocupa 10,35 MiB.

1. Descomprime el ZIP. Abre la carpeta que contiene `package.json`.
2. En la raíz del repositorio, elige **Add file → Upload files**. Arrastra los once archivos juntos al recuadro de carga. Todos deben quedar en el mismo nivel.
3. Comprueba que aparecen los nombres de la tabla. Crea una rama para probar los cambios antes de incorporarlos a `main`, especialmente si el alojamiento se actualiza automáticamente.
4. Actualiza el servidor y la página en el mismo despliegue. Si el servicio ya ejecuta `npm start`, conserva ese comando y sus variables de entorno.
5. Al abrir la web, comprueba que se ve la v196, que aparece el monoplaza y que puedes iniciar una carrera. Si ya tenías una partida abierta, recarga la página.

| Archivo | Contenido |
| --- | --- |
| `GridRush_v39_Multiplayer.html` | Entrada del juego y simulación de la v156. Mantén el nombre para que el servidor la encuentre. |
| `monoplazas.js` | Geometrías y pinturas de las escuderías |
| `vistas.js` | Vistas de los autos para los modos gráficos de respaldo |
| `escenarios.js` | Modelos del entorno, materiales, iluminación y logos |
| `server.js` | Servidor con las rutas de los recursos, salas y clasificación |
| `accounts.js` | Cuentas, progreso y validación de compras |
| `taller.js` | Catálogo, opciones gratuitas de piloto y niveles |
| `local-sqlite.js` | Modo local para pruebas con cuentas |
| `verificar.cjs` | Prueba del piloto, compras y persistencia en memoria |
| `package.json` | Dependencias y comandos de inicio |
| `LEEME.md` | Esta guía |

Sube los archivos descomprimidos. Conserva la configuración privada del servicio fuera del repositorio. El ZIP y la versión autónoma son descargas alternativas. Usa solo una versión del HTML en la raíz del proyecto.

## Jugar en solitario

Mantén los cuatro archivos de recursos junto a `GridRush_v39_Multiplayer.html` y abre el HTML desde la carpeta descomprimida. También puedes ejecutar el servidor local. Para jugar con otras personas se necesita el servidor.

## Interfaz de la v155

- Pulsa la tarjeta de escudería o de circuito para abrir el catálogo. Usa las flechas del teclado para recorrerlo, Intro para elegir y Esc para volver. El mando de la barra superior muestra los controles.
- En Privada y Pública puedes editar tu piloto desde el casco. En una sala, la escudería ocupada sigue bloqueada y solo el anfitrión puede cambiar el circuito cuando el formato lo permite.
- En pista, el indicador de vuelta muestra el avance de esa vuelta. La lista y el engranaje abren la clasificación y los ajustes.
- La pausa online mantiene la carrera activa. En resultados, despliega la clasificación para consultar los tiempos registrados y los pilotos en pista.

### Inicio rápido


1. Pulsa el casco para editar tu nombre.
2. Cambia de escudería con las flechas o pulsa la tarjeta de escudería para abrir el catálogo. Arrastra el auto para girarlo.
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

## Garaje de cuenta

En Tienda → Garaje hay cuatro alerones, cuatro cajas y cuatro frenos a 120 GD cada uno. Equipa uno por categoría. La pieza de serie es gratuita. Las estadísticas se suman antes de aplicarse sobre las mejoras permanentes en solitario y salas privadas. Las salas públicas y competitivas utilizan el equipo de serie.
