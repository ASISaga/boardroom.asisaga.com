---
applyTo: "**/*.html"
description: "Pages are front matter that points at JSON-LD"
---

- A page is front matter only: `layout`, `permalink`, `title`, `description`, and the key of its JSON-LD document. The theme's layout renders and embeds that document.
- No copy, presentational classes, inline `style`, inline `<script>` or `on*=` handlers in a page.
- `description` is unique per page, at most 160 characters, and uses archetype names.
- Files under `_includes/` are legacy. Fix what is broken in them, but put new rendering in the theme.
