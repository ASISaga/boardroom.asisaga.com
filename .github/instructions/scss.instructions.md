---
applyTo: "_sass/**"
description: "This repo's SCSS is legacy that must not shadow the theme"
---

- Styling belongs to the theme. Don't add SCSS here: describe the need in the pull request as a theme change.
- While legacy SCSS remains, it lives only in `_sass/_subdomain.scss` and the partials it imports. It never imports `ontology/index`, because the theme's stylesheet already has, and it never uses a file name the theme also uses, such as `_main.scss`.
- Use only `genesis-*` mixins, with variants listed in `../theme.asisaga.com/_sass/ontology/_interface.scss`.
