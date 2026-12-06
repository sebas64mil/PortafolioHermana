---
name: project-architecture
description: Maintain the React and TypeScript portfolio's modular file architecture.
---

# Project Architecture

- `src/pages/`: page-level components.
- `src/sections/`: independent page sections.
- `src/components/ui/`: buttons, cards, navbar, tags, links, and reusable interface elements.
- `src/components/graphics/`: cinematic backgrounds, overlays, compositions, and decorative effects.
- `src/layouts/`: shared layouts.
- `src/styles/`: tokens, typography, global styles, and shared styles.
- `src/data/content/`: editable JSON content.
- `src/data/schemas/`: content validation schemas.
- `src/types/`: TypeScript types.
- `src/hooks/`: reusable hooks.
- `src/utils/`: pure helper functions.
- `public/images/`: hero, profile, projects, backgrounds.
- `public/logos/`: tools and social/provider logos.
- `public/icons/`, `public/fonts/`, `public/favicon/`: other static resources.

Keep data and presentation separate. Do not put the entire site in one component. Reuse existing patterns and dependencies; avoid unnecessary abstractions and packages.
