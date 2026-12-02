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

