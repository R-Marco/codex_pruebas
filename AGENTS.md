# Instrucciones del monorepo

## Estructura y catálogo

- Reserva la raíz para los archivos generales del repositorio, el catálogo y su automatización.
- Crea cada proyecto en una carpeta propia de primer nivel, con nombre estable en minúsculas, sin espacios. Guarda allí todo su código, recursos, configuración, pruebas y documentación. Evita dependencias de otros proyectos.
- Incluye un `README.md` específico. Empieza por `# Nombre`, deja una línea en blanco y escribe un párrafo breve en texto plano. Documenta después el uso y las pruebas del proyecto.
- En proyectos web, incluye un `index.html` funcional con rutas relativas. Comprueba que se pueda abrir desde la subcarpeta de GitHub Pages. Los proyectos sin página web se enlazan a su código.
- Para personalizar la tarjeta, usa una imagen `portada.webp`, `portada.png`, `portada.jpg` o `portada.svg` y, si procede, un `proyecto.json` con los campos `categoria` y `accion`.
- Al añadir, editar, mover o retirar proyectos, ejecuta `python3 catalogo.py` desde la raíz y guarda la portada actualizada. Las tarjetas se generan automáticamente a partir de las carpetas con README. No edites a mano el bloque generado de `index.html`. GitHub Actions vuelve a generarlo al publicar.

## Al finalizar cada tarea satisfactoriamente

1. Comprueba que el proyecto funciona, prueba los cambios y verifica el catálogo, sus enlaces y el README correspondiente. Si modificas un juego, prueba también el arranque, los controles y el reinicio.
2. Revisa el estado de Git y el contenido de los cambios. Incluye solo los archivos de la tarea y excluye credenciales, información sensible, archivos temporales, `_site/` y cambios ajenos.
3. Crea un commit con un mensaje descriptivo en español y haz push de la rama de trabajo a GitHub. Nunca uses un push forzado.
4. Confirma el commit en el remoto. Si has actualizado `main`, comprueba el despliegue de GitHub Actions y verifica en GitHub Pages tanto la portada como las páginas afectadas.

Si falla una comprobación, corrige el problema y vuelve a probar. Si hay un bloqueo que no puedes resolver, indica qué queda pendiente.
