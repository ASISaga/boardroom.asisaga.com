---
applyTo: "_data/**"
description: "JSON-LD is the site's copy and its structured data"
---

- New or changed copy goes in a schema.org JSON-LD document in `_data/`, never in YAML and never in markup. `_data/breakthroughs/` is the working example.
- One fact lives in one document. Other documents refer to it by `@id`. `@id`s use `https://boardroom.asisaga.com/...`.
- Values are plain text, with no HTML and no Liquid.
- Agents appear by archetype name only, as listed in the editorial spec in `.github/specs/`.
