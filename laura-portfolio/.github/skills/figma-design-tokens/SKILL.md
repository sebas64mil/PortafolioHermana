---
name: figma-design-tokens
description: Transfer and use the existing Figma design system in CSS without inventing new tokens.
---

# Figma Design Tokens

Figma is the source of truth. Do not create a new palette or replace existing styles.

- `src/styles/tokens.css`: colors, spacing, radius, shadows, CSS variables.
- `src/styles/typography.css`: font families, weights, sizes, text styles.
- `src/styles/global.css`: reset and global defaults.
- `src/styles/components.css`: shared component styles.

Inspect Figma variables/styles, preserve exact values where possible, map them to CSS custom properties, and use those variables throughout the app. Do not guess missing values or create conflicting token sources.
