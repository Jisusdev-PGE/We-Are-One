# WE ARE ONE — Revista digital

Revista digital independiente sobre **discriminación, interculturalidad, diversidad cultural e igualdad de derechos**.

Sitio estático en HTML, CSS y JavaScript puro, listo para GitHub Pages (sin dependencias ni proceso de compilación).

## Páginas

| Archivo | Contenido |
| --- | --- |
| `index.html` | Portada: historia principal, índice del número, últimos artículos, secciones, manifiesto y glosario |
| `articulo.html?a=<slug>` | Lectura de cada artículo, con barra de progreso, botones para compartir y artículos relacionados |
| `archivo.html` | Todos los artículos, con filtros por sección y buscador |
| `foro.html` | Foro por temas: comentarios, me gusta y normas de convivencia |
| `nosotros.html` | Qué es la revista, principios, glosario, recursos y cómo participar |
| `404.html` | Página de error para GitHub Pages |

## Estructura

```
assets/
  css/styles.css   → sistema visual completo (modo claro y oscuro)
  js/data.js       → artículos, secciones y glosario (aquí se edita el contenido)
  js/covers.js     → ilustraciones geométricas generadas para cada artículo
  js/main.js       → lógica de las páginas
  js/forum.js      → temas del foro, comentarios de ejemplo y lógica del foro
```

## Añadir un artículo

Abre `assets/js/data.js`, copia un objeto dentro de `WAO_ARTICLES` y cambia:

- `slug`: identificador único para la URL (sin espacios ni tildes)
- `section`: una de las secciones definidas en `WAO_SECTIONS`
- `pattern`: estilo de ilustración (`rings`, `rings2`, `weave`, `waves`, `arcs`, `dots`, `blocks`, `stripes`)
- `date`, `title`, `dek` (bajada) y `body` (bloques `p`, `h2`, `quote`, `list`, `callout`)
- `featured: true` para que sea la historia de portada (solo uno)

## Publicar en GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
La revista quedará en `https://jisusdev-pge.github.io/We-Are-One/`.

> Si cambias el nombre del repositorio o usas un dominio propio, actualiza la etiqueta `<base>` de `404.html`.

## Identidad visual

- **Tipografías:** Fraunces (titulares), Source Serif 4 (lectura) y Space Grotesk (interfaz)
- **Símbolo:** la "O" de ONE es un anillo con los colores de todas las secciones: muchas partes, un solo círculo
- **Accesibilidad:** enlace para saltar al contenido, foco visible, navegación con teclado, contraste AA, modo oscuro y respeto por `prefers-reduced-motion`

## Foro

Los temas y los comentarios de ejemplo están en `assets/js/forum.js` (`WAO_FORUM`). Los comentarios de ejemplo se muestran con la etiqueta **Ejemplo**.
GitHub Pages no tiene servidor, así que los comentarios nuevos se guardan en el navegador de cada persona (`localStorage`). Para que los comentarios sean compartidos entre todos los visitantes se puede conectar un servicio como [giscus](https://giscus.app/es), que usa GitHub Discussions.
