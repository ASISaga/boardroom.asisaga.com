# boardroom.asisaga.com Repository Specification

**v2.0.0 | Jekyll | GitHub Pages | Genesis Ontological Design System**

---

## Owner-surface requirement state

This ledger describes the code in this repository against `owner-surface.md`.
Partial means some behavior exists but does not satisfy the complete requirement.
The older architecture descriptions below are historical, not evidence that
the corresponding 5.0 owner views or integrations exist.

| Requirement | State and evidence |
|---|---|
| WEB-1 | Partial: `agui-session.js`, `message-view.js` and `trace-view.js` show speech and turn information; the complete 5.0 owner event surface and prompt-exclusion guarantee are not established. |
| WEB-2 | Partial: `board-status-model.js` and `agenda-panel.js` show some states in words; company time zone and currency formatting are not implemented across every view. |
| WEB-3 | Partial: existing chat and panel controls have accessible labels; keyboard, contrast and narrow-screen coverage for every required view is absent. |
| WEB5-1 | Partial: `resolution-model.js` displays the Mind resolution document's proposals, scores, weights, weighted scores, decision, tie-break flag and set-aside on a relayed resolution event; `resolution.contract.test.js` covers it. The complete Board escalation/history view and a working 5.0 relay are absent. The upstream Mind schema uses `decision` as a string and does not specify a separate resolved-proposal identifier or chair-words field. |
| WEB5-3 | Partial: `board-status-model.js` and `trace-view.js` show legacy running and schedule information; the `off`/`on`/`paused` state and switch-on/resume controls are not implemented. |
| WEB-4 | Missing: no delegation table editor. |
| WEB-5 | Missing: no delegation preview. |
| WEB-6 | Missing: no reasoned policy save or conflict comparison. |
| WEB-7 | Missing: no delegation version history. |
| WEB-8 | Missing: no effect-policy, purpose, path or product editors with those rules. |
| WEB5-2 | Partial: `agenda-panel.js` no longer exposes a veto control, tested in `resolution.contract.test.js`; conversation-driven delegation and its editor/history are not implemented. Legacy veto client/model methods remain for compatibility, but are not invoked by the panel. |
| WEB-9 | Missing: no on-demand operator prompt view; the absence of prompt text from all owner page data has not been established. |
| WEB-10 | Missing: the existing AG-UI contract tests do not provide narrow/wide and keyboard tests or screenshots for every view. |
| WEB-11 | Missing: no owner-response test against stored instruction texts and staging golden renders. |

`npm run test:agui` runs the existing Node contract tests. `npm run validate`
checks SCSS; compilation requires the theme mixins. The frontend consumes the
AG-UI relay, not the Mind directly. The specified 5.0 relay and resolution
producer are not yet available for an end-to-end resolution test.

---

## Identity

The Business Infinity application frontend — conversational Boardroom interface for AI-powered business governance. Jekyll static site deployed on GitHub Pages, backed by `boardroom` Azure Functions at `cloud.businessinfinity.asisaga.com`, consuming `mind.asisaga.com` MCP Apps for agent mind state and human governance.

Whitepaper: ASISaga/architect-agent `whitepaper/boardroom-whitepaper.md` §9 — Layer 5: Copilot Agent Organization. What the owner sees and does: `owner-surface.md`.

---

## Visual Ontology

Built on `ASISaga/theme.asisaga.com` via Jekyll `remote_theme`. The Genesis Ontological Design System is not a styling library — it is the visual Ahankara of the ASI Saga organism. The same ontological vocabulary that governs agent identity governs visual identity.

| Semantic Category | Role | Boardroom Usage |
|---|---|---|
| `genesis-environment` | Space as context | Deliberation space, session containers |
| `genesis-entity` | Visual being | Agent avatars, CXO presence cards |
| `genesis-cognition` | Typography as knowing | Decision records, rationale, axiom statements |
| `genesis-synapse` | Interaction as connection | Covenant speech-acts, routing actions |
| `genesis-state` | Condition/becoming | Session status, deliberation state |
| `genesis-atmosphere` | Ambient presence | Resonance field, collective mind visualization |

Sacred SCSS components used directly:

| Component | Usage |
|---|---|
| `consciousness-cards` | CXO agent profiles — Ahankara made visible |
| `genesis-blocks` | Deliberation outputs — Buddhi rendered |
| `transcendent-hero` | Boardroom landing — Possibility declared |

The parallel to the agent stack is exact and intentional:

```
theme.asisaga.com              Visual ontology substrate (remote_theme)
  boardroom.asisaga.com        Visual identity of the Boardroom

mind.asisaga.com               Consciousness substrate (MCP)
  PurposeDrivenAgent           Agent consciousness
    CXO agents                 Domain-specific identity
```

---

## Architecture Position

```
theme.asisaga.com              Visual Ahankara
  └── boardroom.asisaga.com    THIS REPO — Business Infinity frontend
        └── boardroom          Azure Functions (cloud.businessinfinity.asisaga.com)
              └── mind.asisaga.com   MCP Apps — mind state + human governance
```

---

## Technology Stack

| Component | Technology |
|---|---|
| Static site generator | Jekyll (Liquid templates, Markdown) |
| Theme | `remote_theme: ASISaga/theme.asisaga.com` |
| Markup | HTML5 semantic |
| Styling | SCSS via Genesis Ontological Design System — no raw CSS |
| Framework | Bootstrap (via theme) |
| JavaScript | ES6+ modules |
| Components | Web Components — `<boardroom-chat>`, `<mcp-dashboard>`, `<aml-demo>`, `<boardroom-app>` |
| Deployment | GitHub Pages |
| Backend API | `cloud.businessinfinity.asisaga.com` — `boardroom` Azure Functions |
| Mind MCP | `mind.asisaga.com` — MCP Apps UI consumer |

---

## Layouts

From `theme.asisaga.com`:

| Layout | Usage |
|---|---|
| `chatroom.html` | Primary Boardroom deliberation interface |
| `dashboard.html` | Governance — session history, decision log, Resonance trend |
| `app.html` | Onboarding flow — Genesis Sprint CXO enrolment |
| `landing.html` | Boardroom landing — Possibility declared |
| `profile.html` | CXO agent identity — Ahankara view |

---

## Human Interaction Contract

Speech-act types map to `mind.asisaga.com` MCP writes:

| Speech-Act | Interface Action | Mind Write |
|---|---|---|
| Possibility declaration | Covenant prompt | `set_possibility(agent_id, declaration)` |
| Integrity commitment | Commitment registration | `append_integrity(agent_id, commitment)` |
| Responsibility stance | Authorship declaration | Updates `responsibility.jsonld` |
| Covenant acceptance | Genesis Sprint onboarding | Initialises all three Erhard dimensions |
| Directive | Boardroom directive panel | `append_collective(app, "directives", directive)` |
| P1 event acknowledgement | Notification approval | Releases autonomous session trigger |

---

## Onboarding Flow (Genesis Sprint Week 1)

Seven steps — all must complete before agent sessions begin:

1. Covenant acceptance — terms, role acknowledgement
2. Ahankara declaration — identity axis, non-negotiables
3. Possibility declaration — committed future for domain
4. Integrity registration — commitments made; incomplete acknowledged
5. Responsibility stance — authorship declared
6. Manas context review — immutable company/product knowledge pre-loaded by architects
7. Buddhi review — domain wisdom and action plan seeded for persona

Only after step 7: agents hydrated from CXO's own declared mind, sessions begin.

---

## Real-Time Session Interface

`<boardroom-chat>` web component:

- 5-second polling for session updates
- Messages tagged with agent role and speech-act type (proposal, question, objection, resolution)
- Decisions rendered as `consciousness-cards` — structured, role-attributed, timestamped
- Routing tags rendered as synapse actions — `[ROUTE:CFO]`, `[HANDBACK]`, `[COMPLETE]`
- Session Resonance score displayed per turn

---

## Governance Views

| View | Content | Mind Source |
|---|---|---|
| Decision log | Session decisions, rationale, alternatives, counterfactuals | `conversations/{orchestration_id}` |
| Resonance trend | Purpose alignment score across sessions | `collective/resonance.jsonld` |
| Integrity register | Commitments made, kept, incomplete | `{agent_id}/Integrity/integrity.jsonld` |
| Possibility tracker | Declared futures per CXO domain | `{agent_id}/Possibility/possibility.jsonld` |
| Collective mind | Shared consciousness, active directives | `collective/boardroom.jsonld` |
| Board audit report | Exportable structured record for board pack | Generated from decision log |

---

## Invariants

- No direct database access — reads exclusively from `mind.asisaga.com` MCP and `boardroom` API
- No agent code — never imports from any agent package
- No raw CSS — all styling through Genesis Ontological Design System mixins
- Speech-acts are the only write mechanism — humans write to mind only through covenant-typed interface actions
- Onboarding complete only when all seven steps confirmed — no partial onboarding

---

## Specifications

| Specification | Concern |
|---|---|
| `.github/specs/chatroom.md` | `<boardroom-chat>` real-time session interface |
| `.github/specs/onboarding.md` | Genesis Sprint — seven-step mind initialisation |
| `.github/specs/governance.md` | Decision log, Resonance trend, board audit report |
| `.github/specs/speech-acts.md` | Covenant speech-act types and mind write mappings |

## Related Repositories

| Repository | Relationship |
|---|---|
| `ASISaga/theme.asisaga.com` | Visual ontology substrate — `remote_theme` |
| `ASISaga/boardroom` | Backend Azure Functions — business workflows API |
| `ASISaga/mind.asisaga.com` | Consciousness substrate — MCP Apps consumer |
| `ASISaga/aos-infra` | Deployment — `deploy-function-app.yml` reusable workflow |
