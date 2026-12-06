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

El Hero alterna entre imágenes locales existentes. Los logos de herramientas se muestran con iconos de React Icons y sus nombres editables desde JSON. Los enlaces de contacto sin URL no se muestran; la composición se adapta al número de enlaces configurados.

## Editor local

Ejecuta `npm run dev` y abre `/editor` para administrar el contenido. El editor solo se habilita con el servidor de desarrollo de Vite; no hay autenticación ni API habilitada en producción.

Los cambios guardados escriben los JSON existentes en `src/data/content/`. Las imágenes se seleccionan desde el equipo, se previsualizan temporalmente en el navegador y se copian a `public/` al guardar el contenido; no se convierten en Base64. Por esta razón, el editor requiere permisos de escritura en la carpeta del proyecto.

Al iniciar el servidor por primera vez se crea una copia local de los JSON originales en `.local-content-backup/`, ignorada por Git. El botón **Restaurar original** recupera esa copia. Las imágenes subidas se guardan en la carpeta pública elegida y no se eliminan al restaurar los JSON.

Instagram, correo y teléfono se leen desde el JSON de contacto. LinkedIn y Behance no aparecen hasta que se agreguen sus enlaces reales en **Contacto y redes sociales** dentro del editor.
