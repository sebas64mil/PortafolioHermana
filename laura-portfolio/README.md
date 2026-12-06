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

El proyecto queda preparado para un futuro editor local; el editor todavía no está implementado.
