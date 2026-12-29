# boardroom.asisaga.com · Current owner surface

**Status**: What's So
**Last audited**: 2026-12-28

This specification records the owner-facing behavior implemented by this
repository's Boardroom frontend. It is not a statement that every view in the
Boardroom 5.0 product design has been implemented.

## Boardroom page

The `/boardroom/` page uses the shared chatroom layout and loads
`assets/js/boardroom-app-new.js`. The current page provides:

| Surface | Current behavior |
|---|---|
| Sign-in and readiness | Checks `/auth/status` before hydrating the conversation; when the backend reports not ready, the chat is replaced by an authentication checklist. |
| Conversation | Shows streamed agent and owner messages, a member roster, and turn/run status. |
| Turn trace | Shows validated turn-trace status, steps, and failures. Operator-only details are gated separately from the owner view. |
| Speaker relay | The Function App contract no longer emits the prompt/Mind-context/inference relay (boardroom#97, FNA-4). The frontend retains a legacy handler for relay metadata, but the page does not rely on that event. |
| Agenda | Administrators can open an agenda panel with decision and consent-digest data. The frontend still renders a legacy veto control, but the Function App contract has no veto route, so the control is a code gap rather than an available owner action. |
| Backend availability | A live-only notice is shown when the hydrated state reports that the Mind is unavailable. An incomplete AG-UI stream is treated as an error. |

The agenda and stream contracts are covered by the existing tests under
`tests/agui/`. Those tests are not a responsive, keyboard, or screenshot
test suite for a collection of owner views.

## Current scope boundary

The frontend does not currently provide separate Board, Desks, Word, Waiting,
Questions, Work, Company, or delegation-editor views. The agenda is not the
5.0 scoring and resolution view: it does not display stake-weighted scores,
combined scores, or the Founder's decision described by that design. The
operator trace is not a prompt view and does not expose prompt text.

The WEB requirements and vectors folded into this file by PR #85 were audited
against the implementation. Their findings and the corresponding local
correction or Architect proposal are recorded in
`docs/archive/audits/boardroom-5.0-audit-report.md`.
