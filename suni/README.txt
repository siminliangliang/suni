SUNI — Catálogo web
1. Extrae el ZIP completo.
2. Abre index.html con Chrome, Edge, Firefox o Safari. No necesitas instalar nada.
3. Para editar, abre la carpeta en Visual Studio Code o un editor de texto.

CONFIGURACIÓN: js/config.js contiene WhatsApp, dirección, horario y categorías. El nombre visual también aparece en index.html.
PRODUCTOS: js/products.js es la única lista de productos. Cada fila tiene nombre, precio, categoría, subcategoría, nombre de imagen SVG sin extensión, etiquetas y opcionalmente precio anterior. Para fotos reales usa la galería (ver FOTOS más abajo). Todas las ilustraciones de ejemplo están en images/ y son locales.
DISEÑO: css/styles.css contiene colores, tamaños y animaciones.
PÁGINA DE PRODUCTO: se abre desde la vista rápida. Para completar Material, Medidas o Colores, agrega a un producto la propiedad details en js/products.js.
NAVEGACIÓN: js/app.js contiene filtros, buscador, detalles y enlaces WhatsApp.
Los precios, descripciones, imágenes, dirección y horario son provisionales. No hay carrito, pagos, inventario ni servidor. Los enlaces de WhatsApp requieren internet.
FOTOS: guarda las fotos en images/productos/CODIGO-1.jpg, CODIGO-2.jpg, etc. CODIGO es el inventoryCode del producto o, si está vacío, su barcode. Luego indica la cantidad en el objeto FOTOS al final de js/products.js, por ejemplo "1925": 3. La primera foto se usa en las tarjetas y el carrito; la vista rápida y la página de producto muestran miniaturas cuando hay más de una. Si falta un archivo, se muestra la imagen pendiente.
PREGUNTAS FRECUENTES: js/faq.js contiene las preguntas y respuestas del pie de página. Cambie el texto entre comillas; para agregar una pregunta copie un bloque { pregunta, respuesta } completo. {direccion} y {horario} se reemplazan por los datos de js/config.js.
