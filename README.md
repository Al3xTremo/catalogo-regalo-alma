# Catálogo Regalo Alma

Revista de Navidad de 2026 con 19 fichas y 25 juguetes que se pueden elegir por separado. Las fichas 5, 7 y 8 reúnen varias opciones. Las imágenes de los juguetes muestran los artículos sin los importes de los folletos.

El sitio es estático y funciona con HTML, CSS y JavaScript. No necesita instalar dependencias, compilar el proyecto ni conectar una base de datos. Incluye las imágenes y las fuentes tipográficas.

## Abrir la revista

Extrae el ZIP y abre `index.html` en el navegador. Conserva los archivos y carpetas en su sitio. Pulsa la portada o **Abrir catálogo** para ver la guía.

- Pasa las hojas con las flechas de la pantalla, las teclas ← y → o deslizando un dedo. Inicio y Fin llevan a los extremos. Si has activado «Reducir movimiento» en tu dispositivo, los cambios de página son inmediatos.
- El **Índice** abre cualquier ficha y también da acceso a la guía y a la carta. En pantallas anchas hay dos páginas por pliego y en vertical se ve una.
- Pulsa la imagen o **Ampliar** para verla de cerca. Puedes usar dos dedos, la rueda del ratón, los controles de zoom o las teclas + y −. Toca el porcentaje para volver al tamaño inicial y pulsa Esc para cerrar.
- **Lo quiero** añade ese juguete a la carta. Pulsa **En mi carta** para deshacer la selección. Los corazones de colores impresos en algunas fotos pertenecen al folleto original.
- **Favoritos** permite revisar y quitar juguetes. **Mi carta** lleva a la última hoja, donde también puedes pulsar el nombre de un regalo para volver a su ficha.

## Compartir la carta

El botón **Compartir por WhatsApp** de la última hoja prepara un mensaje con los nombres y los números de los juguetes elegidos. El enlace se genera sin teléfono de destino. Al abrirlo, WhatsApp recibe el texto preparado y puedes elegir el chat y confirmar el envío. Para usar WhatsApp necesitas conexión a Internet.

El menú **Compartir** también permite copiar el texto de la carta o compartir una ficha y el catálogo completo. Al publicar la revista mediante HTTPS, los mensajes pueden incluir el enlace público. La copia local omite las rutas del ordenador. Los enlaces `#guia`, `#regalo-07` y `#carta` abren la guía, la ficha 7 y la carta, respectivamente.

La selección se guarda en el navegador mediante almacenamiento local cuando está disponible. Si se bloquea, la carta sigue funcionando durante la sesión. Cada visitante tiene su propia selección. El enlace a la última página no contiene esa selección. Para que otra persona pueda leerla, comparte el texto de la carta.

## Publicación en GitHub Pages

1. Crea un repositorio público, por ejemplo `catalogo-regalo-alma`.
2. Sube el contenido de la carpeta que contiene este documento a la raíz de la rama `main`. El archivo `index.html` debe quedar en esa raíz, junto a `estilos.css`, `regalos.js`, `revista.js`, `fuentes/` e `imagenes/`.
3. Abre **Settings → Pages**. En **Build and deployment**, elige **Deploy from a branch**, selecciona **main** y **/(root)** y pulsa **Save**.
4. Cuando GitHub indique que la página está publicada, abre el enlace que muestra y comprueba la portada y el índice.

Todos los archivos que subas al repositorio público quedarán disponibles para cualquier persona. Revisa las imágenes y sus permisos antes de publicar.

[Guía de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Actualizar los regalos

Cada elemento de `regalos.js` representa una ficha. Para un solo juguete usa `titulo`, `imagen` y `texto`. Para varios usa `titulo` y una lista `opciones` con los datos individuales, como en la ficha 7. El diseño admite de dos a cuatro opciones por ficha.

Para añadir una foto en JPG, JPEG, PNG o WebP, cópiala a `imagenes/regalos/` y actualiza la ruta en `imagen`, respetando las mayúsculas y la extensión. Prepara la imagen sin datos que quieras mantener privados. La lupa y el índice usan el mismo archivo. Evita subir las capturas comerciales originales.

La primera ficha procede de la imagen sin número. Las demás conservan la numeración del 2 al 19. El orden de la lista determina los enlaces y los códigos de los juguetes, como 07B. Si cambias ese orden en otra edición, cambia también la clave de almacenamiento en `revista.js` para separar las selecciones de ambas ediciones.

## Licencias

El código HTML, CSS y JavaScript se distribuye bajo la [licencia MIT](LICENSE). Las fotografías, las fichas comerciales y las marcas de terceros quedan fuera de esa licencia. Las ilustraciones de portada, bienvenida y despedida y los fondos se generaron para esta edición. Para una edición propia, sustituye los recursos gráficos por los que puedas utilizar.

Las familias DM Sans y Lora se sirven localmente. Los términos de la SIL Open Font License se incluyen en [DM Sans](fuentes/DM-Sans-OFL.txt) y [Lora](fuentes/Lora-OFL.txt).
