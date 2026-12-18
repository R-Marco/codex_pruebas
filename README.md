# codex_pruebas

[**Explorar el catálogo ↗**](https://r-marco.github.io/codex_pruebas/)

Este monorepo reúne proyectos independientes. Cada carpeta tiene su propia documentación, código y recursos. Puedes descargar el repositorio y abrir el `index.html` de la raíz para explorar la colección sin servidor.

## Añadir un proyecto

1. Crea una carpeta en la raíz con un nombre corto y estable. La carpeta determina su URL.
2. Añade un `README.md` con un título de nivel uno y un primer párrafo breve en texto plano. Ambos aparecerán en la tarjeta.
3. Para una web, incluye un `index.html` y todos los recursos que necesita, con rutas relativas. Si el proyecto carece de página web, su tarjeta llevará al código en GitHub.
4. Ejecuta `python3 catalogo.py` para actualizar la portada local. Comprueba los enlaces y guarda el resultado junto al proyecto.

Puedes incluir una imagen `portada.webp`, `portada.png`, `portada.jpg` o `portada.svg`. Para personalizar la categoría y el botón de un proyecto web, añade un archivo opcional `proyecto.json` dentro de su carpeta.

```json
{
  "categoria": "Herramienta",
  "accion": "Abrir"
}
```

## Publicación automática

Cada push a `main` ejecuta el [flujo de GitHub Actions](.github/workflows/pages.yml). El generador vuelve a detectar los proyectos y crea el sitio estático en `_site/`. GitHub Pages publica ese directorio. La portada funciona sin consultar la API de GitHub desde el navegador.

El generador solo usa la biblioteca estándar de Python 3. Para modificar el diseño, edita `index.html` fuera del bloque delimitado por los comentarios de proyectos.
