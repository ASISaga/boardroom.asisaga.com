# Boardroom 5.0 Code Audit Report

**Baseline**: Boardroom 5.0 spec merge, PR #85
**Audited**: 2026-12-28

This audit compares the local What's So specifications with the checked-in
frontend. The code-grounded owner surface is documented in
`.github/specs/owner-surface.md`; this ledger retains the WEB requirement IDs
from PR #85 and records where the described views are not implemented.

The agent, prompt, skill, instruction, and editorial specs define authoring
standards rather than Boardroom runtime features; they are outside this
frontend behavior comparison.

| Requirement | Finding | Resolution |
|---|---|---|
| WEB-1 | Partial. The chat shows streamed messages and sanitized turn/model-call metadata, but it does not provide the separate owner views in the 5.0 design. | This PR updates `owner-surface.md` to describe the actual chat and trace surface. |
| WEB-2 | Not implemented as a common presentation rule for all specified views; the app has status and trace labels, not the full view set with company-time-zone and currency formatting. | This PR records the current scope in `owner-surface.md`. |
| WEB-3 | Not established for the specified view set. The existing AG-UI tests do not test all views at narrow/wide widths and by keyboard. | This PR records the current scope; no view suite exists to validate. |
| WEB-4 | No delegation-of-power table editor is present in the frontend. | This PR records the current scope in `owner-surface.md`. |
| WEB-5 | No delegation preview is present. | This PR records the current scope in `owner-surface.md`. |
| WEB-6 | No delegation save/conflict flow is present. | This PR records the current scope in `owner-surface.md`. |
| WEB-7 | No delegation version history is present. | This PR records the current scope in `owner-surface.md`. |
| WEB-8 | The frontend does not edit the effect policy, purpose, path, and products through the specified shared editor rules. | This PR records the current scope in `owner-surface.md`. |
| WEB-9 | The prompt/Mind-context/inference speaker-relay event is no longer part of the Function App contract: boardroom#97 changes `speaker_delta` to emit speech only under FNA-4. The frontend still has a legacy relay handler, but no dedicated operator prompt view is implemented. | The upstream relay contract is aligned with INV-16; this PR updates the finding to distinguish that from the still-missing prompt-view endpoint and UI. |
| WEB-10 | The checked-in suite covers AG-UI contracts and models, not responsive/keyboard tests and screenshots for each specified view. | This PR documents the existing test boundary. |
| WEB-11 | No test asserts the complete owner-response prompt exclusion condition described by this requirement. | This PR documents the existing test boundary. |
| WEB5-1 | Partial. The agenda has decision data, but the UI does not show the specified escalation stages, stake-weighted proposals, combined scores, set-aside options, and resolution. | This PR documents the current agenda surface in `owner-surface.md`. |
| WEB5-2 | The spec conflict is resolved: Mind MND-32 and Function App FNA5-3 both prohibit owner veto. Delegation changes by message and their editor history remain unimplemented. The frontend still renders an agenda veto control, while the Function App has no veto route; the local client contract tests only mock the endpoint. | Architect proposal [#10](https://github.com/ASISaga/architect-agent/issues/10) is closed as completed. This PR updates the finding to record the resolved contract and the remaining frontend code gap. |
| WEB5-3 | No board `off`/`on`/`paused` state control is present. Connection and run status are not the board wake state. | This PR records the current scope in `owner-surface.md`. |
| V-WEB-1–V-WEB-8 | The checked-in contract tests do not exercise the complete view data or outcomes in these vectors. Agenda tests cover a narrower agenda contract. | This PR records the tested surface; the vectors remain unimplemented as UI coverage. |
| DEC-046 | No checked-in file-based `a2a/` exchange was found. The repository's instructions already required GitHub-issue intake but pointed to a missing protocol file. | This PR adds `.github/specs/PROTOCOL.md` and corrects the instructions/index.|
| DEC-047 | This task issue uses `From`, `To`, `Kind`, and `Cites`; the local protocol was not present to state the contract. | This PR records the issue contract in `.github/specs/PROTOCOL.md`; the Architect-owned decision is unchanged.|
| DEC-048 | This is the Architect's decision on the Copilot spec-proposal backlog, recorded in the Architect's action log and [ASISaga/boardroom#90](https://github.com/ASISaga/boardroom/issues/90); it adds no local frontend behavior. | No local code or Possibility change. This audit leaves the Architect-owned record unchanged. |
| Repository / data / workflow specifications | The old repository spec described unimplemented owner views; the data spec treated a mixed data directory as a complete graph; workflow specs cited absent local Python modules and tests. | This PR updates `.github/specs/repository.md`, `data.md`, `workflows.md`, and `enterprise-capabilities.md` to state the local implementation boundary. |

## Evidence

- Page entry point: `boardroom/index.html`
- Boardroom composition and auth/agenda collaborators:
  `assets/js/boardroom-app-new.js`
- Auth readiness: `assets/js/boardroom-app/auth-gate.js`
- Agenda behavior: `assets/js/boardroom-app/agenda-panel.js`
- Stream, trace, and model metadata: `assets/js/copilotkit-client.js`,
  `assets/js/boardroom-app/trace-view.js`,
  `assets/js/boardroom-app/message-view.js`
- Existing contract tests: `tests/agui/`
- Local data layout: `_data/entities/`, `_data/manifests/`,
  `_data/workflows.yml`, and `_data/breakthroughs/*.json`

No Possibility specification was edited. The only open architectural conflict
found in this audit is tracked by Architect proposal #10.
