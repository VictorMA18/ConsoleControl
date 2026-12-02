# Checklist manual · Resumen por urgencia (Fase 4)

Lo ejecuta VN en el celular, una sola vez. Las casillas empiezan vacías.

## Orden de la pestaña

- [x] Los bloques van en este orden: Necesita atención, Dinero del turno, Consolas por estado, Salud y mantenimiento.
- [x] Con todo libre, «Necesita atención» dice «Ninguna consola necesita atención» y el subtítulo «Todo en orden».

## Necesita atención

- [x] Una sesión finalizada sin cobrar aparece como «Por cobrar» y, al tocarla, abre su cobro.
- [x] Una sesión con el tiempo cumplido aparece como «Tiempo cumplido». se ve raro cuando aparece la notificacion y empiezas a bajar esta como que justo al borde le falta un margin bottom, esto croe que tambien pasa cuando aparece la notificacion "Por terminar".
- [x] Una sesión que va a terminar en 5 minutos o menos aparece como «Por terminar».
- [x] Van primero las que esperan cobro, luego las de tiempo cumplido y al final las que están por terminar.
- [x] Cada fila dice el estado con texto e ícono, no solo con color.
- [x] El subtítulo cuenta las consolas («1 consola pide atención», «3 consolas piden atención»).

## Dinero del turno

- [x] Con turno abierto, el total coincide con la pestaña Caja y toca para abrirla.
- [x] «Efectivo esperado» coincide con el efectivo esperado de Caja.
- [x] «Fiados por cobrar» suma lo que deben todos los clientes y toca para abrir Fiados.
- [x] Sin turno abierto dice «Sin turno abierto».

## Consolas por estado y salud
(Aunque para esta seccion de la pestaña necesitamos una mejor visualziacion de estos los veo muy generico usa las skills).
- [x] El conteo por estado (Disponible, En juego, Por terminar, Por cobrar) sigue igual que antes.
- [x] La salud de los equipos y el aviso de mantenimientos pendientes siguen igual que antes.
- [x] Con las 15 consolas la pantalla se desplaza sin cortar nada.


# Problemas que note.
- Siento que la app esta un poco lenta cuando abro una pestaña o cualquier interaccion que tengo con esta no se a que se debe, mira que es lo que lo provoca para arreglaro.
- Cuando me aparece un modal de confirmacion o eliminacion o cualquiera que teneemos, veo que hay un error que el modal se crea pero con un espacio sobrante abajo y despues pasa un rato ya porfin se reubica y aparece bien.
- Tambien esta el error de doble pestaña cuando apreto 2 veces o n cantidad de vez en una Card de cualquier maquina de la pestaña consolas.
- Hay un probkema en la notificacion que aparece en TIempo cumplido y Por terminar, arriba lo detallo. 
- EL boton de Gestionar jeugos cambialo su paleta es al reves osea debe tener un fondo negro y color de letra blanco asi como tenemos para otros botones y no tengo que estar scroleando abajo para que pueda ver tiene que aparecer siempre abajo apesar que este scroleando
- Eso de datos de ejemplo de Catalogo de juegos asi como la advertencia que esta en la pestaña de gestionar juegos hay que quitarlo y tambien algo que diga datos de ejemplo.

# Segunda pasada: arreglos de los problemas anotados (T13 a T19)

Las casillas empiezan vacías.

- [x] Mapa del local (T14): una celda por consola (15), con su color, ícono y número; tocarla abre lo mismo que su tarjeta del muro. La leyenda cuenta los siete estados. 
- [x] Salud (T14): una barra para las consolas y otra para los mandos, con Operativos, Revisión y Averiados.
- [x] Velocidad (T15): abrir pestañas y tocar tarjetas responde más rápido que antes. 
- [x] Diálogos (T16): el diálogo de confirmación aparece directo en su lugar, sin espacio de más abajo ni salto.
- [x] Doble pantalla (T17): tocar varias veces seguidas una tarjeta abre una sola pantalla; «Atrás» vuelve al muro de una vez.
- [x] Avisos (T13): con el aviso de «Tiempo cumplido» o «Por terminar», al desplazar el muro las tarjetas no quedan pegadas al borde del aviso.
- [x] Catálogo (T18): «Gestionar juegos» es un botón oscuro con texto claro, siempre visible abajo aunque se desplace la lista.
- [x] Catálogo (T19): no aparece «Ejemplo» en ningún juego ni el aviso de datos de ejemplo en Gestionar juegos.

# Tercera pasada: catálogo y grilla del mapa (T20 y T21)

Las casillas empiezan vacías.

- [x] Catálogo (T20): al abrirlo, la pantalla aparece sin demora y la lista se desplaza fluida hasta el último juego; el buscador sigue filtrando al escribir.
- [x] Estado de las consolas (T21): el bloque que antes se llamaba «Mapa del local» tiene el nombre nuevo; las celdas forman una grilla de 5 columnas del mismo ancho, también en la última fila; la leyenda está en 2 columnas alineadas, con el número a la derecha.

# Cuarta pasada: Salud y edición de juegos (T22 y T23)

Las casillas empiezan vacías.

- [ ] Salud (T22): la pestaña aparece sin demora y la lista se desplaza fluida hasta la última máquina; los filtros y el buscador siguen funcionando.
- [ ] Editar juego (T23): en Gestionar juegos, «Editar» abre el juego con su nombre y sus consolas marcadas; al guardar, la lista y el Catálogo muestran el cambio.
- [ ] Editar juego (T23): guardar sin cambiar el nombre funciona; poner el nombre de otro juego muestra «Ese juego ya está en el catálogo»; «Cancelar» vuelve a la lista sin cambios.
