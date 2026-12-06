# Portafolio de Laura Sofía Rincón Villamil

Portafolio en español construido con React, TypeScript y Vite a partir del diseño de Figma.

## Desarrollo

```sh
npm run dev
npm run lint
npm run build
```

## Contenido

La información editable está en `src/data/content/`, organizada por sección en archivos JSON. Para añadir o cambiar textos, enlaces, proyectos, imágenes, formación o herramientas, edita allí el dato correspondiente; no es necesario modificar los componentes.

Los tipos están en `src/types/content.ts`. `src/data/portfolioContent.ts` reúne y valida el contenido al iniciar la app mediante `src/data/schemas/portfolio.schema.ts`.

Los recursos visuales originales de Figma se sirven directamente desde `public/` con rutas como `/images/projects/luz-de-ensayo.png`. Los tokens y estilos están en `src/styles/`.

El Hero alterna entre imágenes locales existentes. Los logos de herramientas se muestran con iconos de React Icons o con una imagen local personalizada. Los enlaces de contacto sin URL no se muestran; la composición se adapta al número de enlaces configurados.

## Editor local

Abre `/editor` para administrar el contenido. En desarrollo (`npm run dev`), el editor guarda directamente los JSON en `src/data/content/` y permite subir imágenes a `public/`. En una compilación publicada, los cambios se guardan únicamente en el almacenamiento de ese navegador; exporta o copia el JSON para llevarlo al proyecto. Ese modo no puede escribir archivos del proyecto ni compartir los cambios con otros visitantes o dispositivos.

El editor permite importar y validar un JSON, editarlo en un área de texto, copiarlo o descargarlo como archivo. Las listas se pueden añadir, eliminar y reordenar. En desarrollo, las imágenes se previsualizan temporalmente y se copian a `public/` al guardar; en el modo de almacenamiento del navegador, usa rutas de imágenes que ya existan en `public/`.

Al iniciar el servidor de desarrollo se crea una copia local de los JSON originales en `.local-content-backup/`, ignorada por Git. **Restaurar original** recupera esa copia en desarrollo o elimina los cambios del navegador en una compilación publicada. Las imágenes subidas se guardan en la carpeta pública elegida y no se eliminan al restaurar los JSON.

Instagram, correo y teléfono se leen desde el JSON de contacto. LinkedIn y Behance no aparecen hasta que se agreguen sus enlaces reales en **Contacto y redes sociales** dentro del editor.
