# boardroom.asisaga.com Repository Specification

**Status**: What's So
**Last audited**: 2026-12-28

## Identity

This repository contains the Business Infinity website and its Boardroom
frontend. It is a Jekyll site deployed on GitHub Pages and uses the remote
theme `ASISaga/theme.asisaga.com`. Backend services are external; this
repository does not contain the Azure Functions application.

## Current implementation

| Area | What exists |
|---|---|
| Site | Jekyll/Liquid pages, includes, layouts, and SCSS |
| Boardroom page | `/boardroom/` uses the theme's chatroom layout and loads `assets/js/boardroom-app-new.js` |
| Boardroom client | A chatroom client built on CopilotKit/AG-UI, with authentication gating, streamed messages, member selection, run status, turn traces, and an admin-only agenda panel |
| Data | Entity collections and page manifests coexist with shared YAML and breakthrough JSON; `_data/` is not a single uniform entity graph |
| Backend integration | The browser calls external services. Backend handlers and their tests live outside this repository. |

The Boardroom client exposes the agenda's decision and veto interaction. It
does not currently implement the full 5.0 owner surface described in
`owner-surface.md`; the requirement-by-requirement audit is in
`docs/archive/audits/boardroom-5.0-audit-report.md`.

## Validation

The locally defined JavaScript and SCSS commands are:

```bash
npm run test:agui
npm run validate
```

`npm run test:agui` runs the AG-UI contract and model tests in `tests/agui/`.
`npm run validate` runs the existing SCSS checks and compilation. There are no
local `pytest tests/test_workflows.py` or `pylint src/...` targets.

## Local specifications

- `owner-surface.md` — current Boardroom frontend behavior and known scope
- `data.md` — current `_data/` structures
- `website.md` — website editorial standards

Backend workflow behavior is not specified as local implementation here; see
the owning backend repository for its code and tests.

The GitHub issue contract for agent-to-agent work is maintained in
[ASISaga/boardroom `.github/specs/PROTOCOL.md`](https://github.com/ASISaga/boardroom/blob/main/.github/specs/PROTOCOL.md).
