# SUNI: contexto del proyecto y de la conversación

Documento de referencia para retomar el trabajo o resumir la conversación.
Última actualización: 3 de diciembre de 2026. Versión de archivos en `index.html`: `?v=13`.

---

## 1. Qué es el proyecto

Catálogo web de **SUNI**, un almacén variado en Costa Rica ("De todo, en un solo lugar").

- HTML, CSS y JavaScript **sin frameworks ni servidor**. Funciona abriendo `index.html` directamente.
- **594 productos** en 5 categorías: `belleza`, `accesorios`, `hogar`, `regalos` y `escolar`.
- **No hay pagos.** El carrito arma una consulta por WhatsApp (`50683899888`).
- **Tienda física**: 50 metros oeste del Arco del Barrio Chino, frente al edificio FAUCA. Lunes a domingo, de 10:00 a.m. a 6:30 p.m.

## 2. Reglas de la persona usuaria (respetar siempre)

- Responder **en español**. Precios **en colones** (₡).
- Mantener el estilo: **limpio, juvenil, colores pastel, fade in y efectos al pasar el mouse**. Debe verse bien **en celular**.
- **No inventar** datos de productos, precios ni de la tienda. Si falta un dato, **preguntar**.
- **No borrar ni reescribir productos** sin preguntar.
- Hacer **cambios mínimos** y no tocar funcionalidades que no tengan que ver con la tarea.
- En textos para clientes, tratar **de "usted"** (pedido en las preguntas frecuentes).
- Le gusta que al final se le diga **qué archivos se modificaron y cómo probarlo**.
- No existe `CLAUDE.md` en el proyecto. Se mencionó una vez, pero no se encontró.

## 3. Estructura de archivos

```
suni/suni/suni/              ← carpeta del sitio (el repositorio git está en suni/suni/)
├── index.html               ← estructura; los scripts y el CSS llevan ?v=N para evitar la caché
├── README.txt               ← instrucciones para editar (actualizado con FOTOS y FAQ)
├── CONTEXTO.md              ← este archivo
├── css/styles.css           ← todos los estilos; las secciones nuevas se agregaron al final
├── js/
│   ├── config.js            ← STORE (name, whatsapp, address, hours, maps) y CATEGORIES (id, name, color, image, subs)
│   ├── products.js          ← const PRODUCTS = [...] (594) + const FOTOS = {...} al final
│   ├── faq.js               ← const FAQ = [{pregunta, respuesta}] (nuevo)
│   ├── app.js               ← catálogo, filtros, galería, favoritos, paginación, precio, FAQ, vista rápida, página de producto
│   └── cart.js              ← carrito (localStorage 'suni-cart'), panel lateral, consulta por WhatsApp
├── images/
│   ├── *.svg                ← ilustraciones y producto-pendiente.svg (imagen provisional)
│   └── products/            ← fotos reales por código de barras (15 archivos al momento)
└── inventario/              ← convertir.py (convierte un XLSX de inventario a products.js/json) y products.json
```

Orden de carga de los scripts (todos `defer`): `config.js` → `products.js` → `faq.js` → `app.js` → `cart.js`.

**Estado de git:** un solo commit ("Primer commit"). Todo lo de esta conversación está **sin commit**: archivos modificados más `images/products/`, `inventario/` y `js/faq.js` sin seguimiento. No se hizo ningún commit porque nadie lo pidió.

**Formato de un producto en `products.js`:**
`id, inventoryCode, name, price, category, subcategory, barcode, image, tags, description` y, opcionalmente, `details` y `oldPrice`.
- Todos los precios son enteros, entre ₡275 y ₡36 000.
- Cantidad por rango de precio: menos de ₡1 000 → 185; de ₡1 000 a ₡3 000 → 305; más de ₡3 000 a ₡10 000 → 74; más de ₡10 000 → 30.

---

## 4. Funcionalidades implementadas en esta conversación (en orden)

### 4.1 Galería de fotos
- Al inicio no existía. Se implementó con miniaturas en la vista rápida y en la página de producto. Al tocar una miniatura, la foto principal cambia con un fade in.
- **Sistema actual** (la persona lo cambió después a "por código de barras"):
  - Ruta: `images/products/CODIGOBARRAS.jpeg` para la primera foto y `CODIGOBARRAS-2.jpeg`, `-3`, etc. para las demás.
  - Si un producto no tiene `barcode`, se usa su `id`.
  - `FOTOS` en `products.js` indica cuántas fotos tiene cada código, por ejemplo `'4041801593': 4`. Sin esa entrada, solo se busca 1 foto y **no hay miniaturas**. Esa fue la causa del problema con el llavero 4041801593.
- **Orden de intento por foto**: `.jpeg` → `.jpg` → foto anterior en `images/productos/INVENTARIO-N.jpg` (si existe) → `producto-pendiente.svg`.
  - Está implementado con el mapa `photoFallbacks` y un listener global de `error` en fase de captura.
  - La cadena es lineal y termina en la imagen pendiente, así que no hay ciclos.
  - Se pueden mezclar `.jpg` y `.jpeg` dentro de una misma galería.
- Al tocar una miniatura, la foto principal usa la ruta que esa miniatura ya resolvió. Así no se vuelve a pedir el `.jpeg` que no existe.
- La primera foto se usa también en las tarjetas y en el carrito.
- FOTOS actual: DELINEADOR 5D (3), CAJA SORPRESA GATO (2), TOTEBAG GM-A11 (2), LLAVERO PELUCHE CHIKAWA PEZ (4) y `6936785456180` (2).

### 4.2 Código de barras visible
- «Código: XXXXX» aparece debajo del nombre en las tarjetas, en la vista rápida y en la página de producto (función `barcodeLine`).
- Si el producto no tiene `barcode`, la línea no aparece.

### 4.3 Paginación del catálogo
- 24 productos por página. Paginación numerada con flechas y puntos suspensivos, por ejemplo `‹ 1 2 3 4 … 25 ›`, y la página activa resaltada.
- Contador: «Mostrando 1–24 de 594 productos».
- Se oculta si hay 24 resultados o menos.
- Primero se aplican los filtros y el orden, y después se pagina. Solo se dibujan los productos de la página actual.
- La URL guarda la página (`?pag=N`) y el orden (`?orden=asc|desc`).
- Al cambiar de categoría, subcategoría, búsqueda, orden o precio, se vuelve a la página 1.
- Al cambiar de página, la vista baja suavemente hasta `.catalog-layout`, no al inicio de la web.
- Campo **«Ir a la página [__] de N [Ir]»**, con validación: el borde se pone rojo y el campo se sacude si el número no es válido.
- No se aplica a las secciones de la portada.
- Error que se corrigió en las pruebas: la regla `nav{flex-direction:column}` del menú móvil afectaba a `<nav id="pagination">`. Se solucionó con `.pagination{flex-direction:row}`.

### 4.4 Caché del navegador
- La persona no veía los cambios porque su navegador usaba archivos viejos guardados en caché.
- Por eso, todos los scripts y el CSS en `index.html` llevan `?v=N`. **Hay que subir N en cada cambio** (ahora `?v=13`). Al probar, recargar con **Ctrl + F5**.

### 4.5 Carrito: cierre suave
- Antes el carrito solo se animaba al abrir. Ahora también se cierra deslizándose hacia la derecha, por donde entró, con `.is-closing` y `@keyframes cart-slide-out`.
- Funciona con las 4 formas de cerrar: el botón ×, "Seguir explorando", el clic fuera del panel y la tecla Escape (se intercepta el evento `cancel`).
- Hay un respaldo de 450 ms por si la animación no termina. Si se vuelve a abrir mientras se cierra, queda abierto.
- Con la opción de reducir animaciones activada, se cierra al instante.

### 4.6 Menú lateral de subcategorías
- **Computadora**: menú fijo (`sticky`) a la izquierda, de 185 px de ancho con 22 px de separación (se compactó a pedido; antes medía 220 px con 36 px). Cada opción muestra su cantidad de productos y la activa va en el color oscuro.
- **Celular**: una sola fila deslizable con pastillas. La opción activa se centra sola. El título del menú se oculta.
- Sin categoría elegida, el menú muestra las **categorías** con sus cantidades.
- Las cantidades respetan la búsqueda, la etiqueta, los favoritos y el precio.
- Entre 801 y 1100 px de ancho, los productos van en 3 columnas.
- Error que se corrigió en las pruebas: en celular la fila ensanchaba la página. Se solucionó con `grid-template-columns:minmax(0,1fr)` y `min-width:0`.
- Recomendación que quedó pendiente: en celular, dejar la fila arriba y hacerla fija al bajar (opción 1) o usar un botón "Filtrar" con un panel lateral (opción 2). **La persona no respondió.**

### 4.7 Favoritos
- Corazón ♡ en cada tarjeta, en la esquina superior derecha de la foto. Está en el catálogo, la portada y "También te puede gustar".
- En la vista rápida y la página de producto hay un botón "Guardar en favoritos" / "En tus favoritos".
- Corazón en el encabezado, junto al carrito, con un contador que se oculta en 0. Lleva a `#catalogo?fav=1` («Mis favoritos»).
- La lista muestra el último guardado primero y funciona con el menú lateral, el orden, la paginación y el precio. Si está vacía, muestra un mensaje.
- Se guarda en `localStorage` con la clave `'suni-favoritos'` (arreglo de ids) y se sincroniza entre pestañas con el evento `storage`.
- Si los datos guardados están dañados, se ignoran sin romper la página.
- **Límite:** los favoritos quedan solo en ese navegador; no hay cuentas.
- Error que se corrigió en las pruebas: el atributo `stroke="currentColor"` del SVG anulaba el CSS y los corazones vacíos no se veían. Ahora el estilo se aplica a `path`.

### 4.8 Filtro por precio
- Opciones rápidas, cada una con su cantidad:

  | Opción | Rango en la URL |
  |---|---|
  | Todos | sin `min` ni `max` |
  | Menos de ₡1 000 | `max=999` |
  | ₡1 000 a ₡3 000 | `min=1000&max=3000` |
  | Más de ₡3 000 a ₡10 000 | `min=3001&max=10000` |
  | Más de ₡10 000 | `min=10001` |

  Los rangos son exactos porque todos los precios son enteros.
- Campos **Mínimo** y **Máximo**, ambos incluidos; se puede usar uno solo. Se aplican con el botón "Aplicar" o con Enter.
- **Avisos**:
  - Si el mínimo es mayor que el máximo: «El mínimo (₡5 000) no puede ser mayor que el máximo (₡1 000).»
  - También hay aviso para valores negativos o con decimales.
  - Si un enlace trae un rango inválido, se avisa y no se filtra.
- Se combina con categoría, subcategoría, búsqueda, etiqueta, favoritos y orden. Al cambiar el precio se vuelve a la página 1.
- La URL guarda `?min=…&max=…`, así que el filtro se mantiene al compartir el enlace.
- Botón "Limpiar filtro": quita solo el precio.
- Sin resultados, aparece un mensaje rosa con el rango y un botón "Limpiar filtro de precio".
- **Celular**: botón "Precio" plegable que muestra el filtro activo; al tocarlo despliega las pastillas y los campos.
- Pendiente: en computadora, en categorías con muchas subcategorías, la sección Precio queda abajo dentro del menú lateral. Se ofreció moverla arriba y **no hubo respuesta**.

### 4.9 Preguntas frecuentes y envíos (pie de página)
- 7 preguntas desplegables (`<details>/<summary>`), cerradas por defecto. Funcionan con teclado: Tab, Enter y Espacio.
- Van en 2 columnas en computadora y en 1 en celular, con los colores oscuros del pie.
- Los textos están en `js/faq.js`. `{direccion}` y `{horario}` se reemplazan con los datos de `config.js`, y `\n` separa párrafos.
- Las preguntas son: pedido, envíos, retiro, formas de pago, apartados, garantía y ventas al por mayor.
- Solo se usaron los datos que dio la persona:
  - **Pedidos**: por el carrito y una consulta por WhatsApp.
  - **Envíos**: por Correos de Costa Rica o Uber Flash; la zona, el costo y el tiempo se coordinan por WhatsApp.
  - **Retiro**: el pedido debe estar pagado antes y se guarda 10 días hábiles.
  - **Pagos**: efectivo, tarjeta y SINPE Móvil.
  - **Apartados**: con el 50% del precio; el saldo se paga en un máximo de 30 días naturales.
  - **Garantía**: 30 días hábiles por defectos de fábrica.
  - **Por mayor**: a partir de 3 unidades, solo en productos seleccionados.
- Al final: «¿Otra duda? Escríbenos por WhatsApp ↗».
  - Se dejó "Escríbenos" porque así lo pidió la persona.
  - Se le comentó que "Escríbanos" sería el trato de usted. **No respondió.**
- **Despliegue suave**: la altura se anima con Web Animations, con una duración de 260 a 480 ms según el largo de la respuesta. El texto aparece y desaparece con un fade, y el ícono "+" gira a "×". Funciona igual con clics rápidos y con teclado. Con la opción de reducir animaciones, se abre y cierra al instante.

### 4.10 Google Maps
- En "Visítanos", debajo del horario, va el enlace «Ver en Google Maps ↗», subrayado, que abre en una pestaña nueva (`target="_blank" rel="noopener"`).
- La dirección del enlace está en `STORE.maps` (`config.js`). Si se borra, el enlace no aparece.

### 4.12 Arreglo del "cuadro ya puesto" antes de las transiciones (`?v=14`)
- **Diagnóstico** (medido cuadro por cuadro y con capturas):
  1. Al abrir `#producto` o `#catalogo` en una pestaña nueva, se pintaba la portada durante unos 200–300 ms, antes de que corriera el JavaScript. Además, el menú de categorías aparecía tarde y empujaba todo unos 50 px hacia abajo.
  2. Las secciones `.reveal` aparecían completas, luego se ocultaban y después hacían el fade.
  3. En el catálogo, el fade empezaba en 20% de opacidad. Si se estaba más abajo, los productos nuevos aparecían donde se estaba y luego la página subía durante unos 650 ms.
- **Arreglo**, marcado con `[transiciones]` en `index.html`, `app.js` y `styles.css`:
  - Script en el `<head>` que pone las clases `js` y `boot-producto` o `boot-catalogo` antes del primer pintado. Si el JavaScript falla, a los 4 s se muestra todo igual.
  - Alto del menú reservado en computadora: `#nav:empty{min-height:52.8px}`.
  - Las secciones `.reveal` empiezan ocultas desde el CSS y se muestran con la clase `revealed`.
  - Los productos aparecen con `@keyframes catalog-in`, desde opacidad 0.
  - El título y el contador del catálogo hacen un fade breve, y el color del banner cambia con una transición.
  - El cambio de vista hace un fade (`.view-enter`).
  - Dentro del catálogo, la página solo sube si el inicio de la lista quedó fuera de la vista, y lo hace al instante.
- **Respaldo para revertir**: `suni/suni/respaldos/2026-12-03_antes-de-arreglar-transiciones/`, con `RESTAURAR.txt`.

### 4.11 Cambios puntuales de datos (pedidos por la persona)
- **LIBRETA CHIIKAWA PEQ** (id 2316): se agregó `details: {"Colores disponibles": "Morado, celeste y verde"}`. Se ve en la página de producto, no en la vista rápida; se ofreció mostrarlo también ahí y no hubo respuesta.
- **`config.js`**: se pusieron la dirección y el horario reales (antes decían "por confirmar") y se agregó `maps`.
- **FOTOS**: se agregó `'4041801593': 4`.

---

## 5. Parámetros de la URL del catálogo

`#catalogo?cat=ID&sub=NOMBRE&q=TEXTO&tag=novedad|regalo|oferta&fav=1&min=N&max=N&orden=asc|desc&pag=N`

Otras rutas:
- `#inicio`
- `#producto?id=N` (se abre en otra pestaña desde la vista rápida)
- `#visitanos`

## 6. Claves de `localStorage`

- `suni-cart`: el carrito (es de `cart.js`).
- `suni-favoritos`: un arreglo con los ids de los favoritos.

## 7. Cómo se probó

- Pruebas automáticas con **Playwright + Microsoft Edge** (`playwright-core`, `channel:'msedge'`). No hay Chrome instalado.
- Los scripts de prueba están en la carpeta temporal de la sesión, que no es permanente: `test-pag.js`, `side.js`, `fav.js`, `price.js`, `faq.js`, `faqsmooth.js`, `cartclose.js`, `test-ext.js` y `maps.js`.
- Las pruebas de fotos `.jpg`/`.jpeg` se hicieron en una **copia** del sitio, para no dejar fotos de prueba en el proyecto.
- Al final, todas las pruebas pasaban: paginación (41), menú lateral (11), favoritos (22), precio (29), preguntas (12), despliegue suave (11), carrito (13), extensiones (16) y mapas (10).
- **Ver el modo celular en la computadora**: F12 y luego Ctrl + Shift + M, y elegir un modelo de teléfono.
- **Ver en el celular real por Wi-Fi**: se usó `python -m http.server 8000 --bind 0.0.0.0` y la dirección `http://192.168.100.22:8000` (la red Wi-Fi "Fam 5G 2" es de tipo pública).
  - Claude Code **detuvo** ese servidor porque la computadora tenía poca memoria. **Está apagado.** Se enciende de nuevo solo si la persona lo pide.

## 8. Pendientes y preguntas sin respuesta

1. **Celular, subcategorías**: decidir entre la fila fija al bajar (recomendada) y un botón "Filtrar" con panel lateral.
2. **Computadora, filtro de precio**: decidir si se mueve arriba de las subcategorías.
3. **FAQ**: decidir si el cierre dice «Escríbenos» o «Escríbanos» (trato de usted).
4. **Colores de la libreta**: decidir si se muestran también en la vista rápida.
5. **Pantallas muy anchas**: la página tiene un ancho máximo de 1240 px. Se ofreció ampliarlo y no hubo respuesta.
6. **Miniaturas**: cuando falta una foto, ahora se muestra la imagen pendiente; antes la miniatura se ocultaba. Se ofreció volver a ocultarla.
7. **Git**: nada tiene commit todavía.
8. **Publicar en internet** (Netlify o GitHub Pages): solo se mencionó como opción y no se hizo nada.

## 9. Notas técnicas útiles

- `app.js` mezcla código compacto en una sola línea (original) con bloques nuevos más legibles. Algunas cadenas usan escapes `á`, que funcionan igual.
- Cuando no hay resultados, la consola muestra muchos avisos `ERR_FILE_NOT_FOUND`. Son fotos que todavía no existen y caen a la imagen provisional; no es un error.
- La variable `catalogScroll` controla el desplazamiento después de navegar:
  - `'catalog'`: baja suavemente al catálogo.
  - `'none'`: no se mueve (por ejemplo, al cambiar el orden).
  - Vacía: vuelve arriba.
- `render()` filtra en este orden: favoritos, etiqueta y búsqueda (`pre`) → precio (`base`) → categoría (`inCat`) → subcategoría (`list`) → orden → página.
- Animaciones compartidas: `@keyframes enter` (fade hacia arriba) y `cart-bump` (salto del contador). Todas respetan `prefers-reduced-motion`.
