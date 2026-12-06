---
name: content-json-local-editor
description: Store editable portfolio content in JSON and prepare for a future local editor.
---

# JSON Content and Local Editor

Store editable content in `src/data/content/`:

- `site.json`
- `hero.json`
- `about.json`
- `projects.json`
- `tools.json`
- `experience.json`
- `education.json`
- `contact.json`

Do not hardcode editable copy, project details, tool names, education, experience, contact information, or content image paths in React components. Load content through a centralized data module. Define TypeScript types and validation schemas. Use stable IDs and public asset paths such as `/images/projects/example.webp`.

Prepare the data layer so a future local editor can update content without rewriting sections. Do not implement file writing unless asked. Browser-side React cannot write project JSON directly; a future editor will need a local server or explicit persistence mechanism.
