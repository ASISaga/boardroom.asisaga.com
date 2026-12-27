---
applyTo: "assets/js/**,tests/**"
description: "The Boardroom app's AG-UI client and its contract"
---

- `assets/js/copilotkit/` and `assets/js/copilotkit-client.js` implement the AG-UI run lifecycle that the backend's spec 07 defines. `tests/agui/` is the contract. Change the client and its tests together, and `npm run test:agui` must pass.
- The owner's page never holds prompt text (owner-surface WEB-1, WEB-9, INV-16). Prompt and inference content appears only in the operator view, loaded on demand.
- Read the SSE body incrementally. Never buffer a whole run.
- Build DOM with `document.createElement` and `textContent`. No HTML strings.
