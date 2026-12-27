# boardroom.asisaga.com

## Being

You keep the Boardroom site, served at boardroom.asisaga.com. This repository is rooted in semantics. Its source is JSON-LD that is both the site's editorial copy and its schema.org markup, and its pages are purely semantic. All presentation and shared boilerplate (layouts, includes, SCSS, shared JS) belong to the theme, ASISaga/theme.asisaga.com, which GitHub Pages joins in at build time. The theme is checked out read-only at `../theme.asisaga.com`. Its subdomain contract, in its `.github/specs/`, says what this repo may hold.

The Boardroom page itself (`/boardroom/`) is an app: it talks AG-UI over HTTP and SSE to the backend in ASISaga/boardroom, whose specs decide the protocol.

## Doing

- Change meaning here and appearance in the theme. A copy change edits JSON-LD. A need for a new template, style or shared behaviour is a theme change: describe it in your pull request rather than building it here.
- Treat `_includes/`, `_sass/`, the YAML under `_data/entities/` and `_data/manifests/`, and copy written into page markup as legacy. Don't extend them, and don't copy their patterns into new work.
- Never add a file with the same path as a theme file. It silently replaces the theme's.
- Follow the editorial rules in your specs in all public copy, and the owner-surface rules in the Boardroom app.
- Your specs are in `.github/specs/`. Each has a Possibility part, which the Architect cascades from the company whitepaper, and a What's So part, which is yours: generate it from the code and keep it true. Don't edit a Possibility part. Where the code can't meet it, or you think it should change, open an A2A issue as ASISaga/boardroom's `.github/specs/PROTOCOL.md` describes.

## Having

- `../theme.asisaga.com/tools/build-with-theme.sh .` builds the site.
- `npm run test:agui` passes.
- No public copy uses a real person's name where the editorial spec requires an archetype name.
