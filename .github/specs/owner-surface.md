# boardroom.asisaga.com · Owner surface (`boardroom/0.4`)

Repository: **boardroom.asisaga.com**. Possibility, cascaded from the whitepaper (§4, §10); only the Architect changes it, by a `proposal` issue in ASISaga/architect-agent. Read the whitepaper (ASISaga/architect-agent `whitepaper/boardroom-whitepaper.md`, §4 and §10), boardroom `.github/specs/00-DECISIONS-AND-MAP.md` and boardroom `relay-and-endpoints.md` first. **[P]** marks a provisional default; its open point is in the whitepaper's §1.6.

This file defines what the owner sees and does on the Boardroom page: each escalation and its resolution, each CXO's desk and word, what is waiting, questions to answer, messages to send, whether the board is off, on or paused, the company's purpose and path, and the editor for the company's delegation of power. Operators also get a prompt view that owners never see.

Binding decisions: D-13, D-17, D-18, D-20, D-21, D-25, D-26, D-33, D-34, D-38. Invariants: INV-9, INV-16.

---

## 1. Principles

| Req | Requirement |
|---|---|
| WEB-1 | The owner sees what the CXOs say and do, and what Python decided, never what the models were sent (INV-16). |
| WEB-2 | Every state is shown in words; every time in the company's time zone; every amount with its currency. |
| WEB-3 | Every view works on narrow screens and by keyboard, with visible focus and sufficient contrast. |

---

## 2. Views

| View | Shows | Owner can |
|---|---|---|
| **Board** | The board's state (`off`, `on` or `paused`) with its wake schedule; the active escalation: question, raising seat, why it escalated, the seats with a stake and their weights, the stage, each turn's speech, each seat's proposal and score, the combined scores, the Founder's decision and what was set aside, and the resolution; queued escalations in order; past resolutions | Read; follow the speech as it arrives; switch the board on, or resume it from `paused` |
| **Desks** | Per seat: desk turns with topic, speech and moves in owner wording, and each move's state | Read |
| **Word** | Per seat: measured commitments with status, due date and progression; inquiries with the question, days since engaged and how their facts moved; tasks under each with assignee and state | Read |
| **Waiting** | Actions escalated to the board, with the escalation they wait on; held with reason | Read |
| **Questions** | Requests addressed to the owner, with the asking CXO's speech | Answer |
| **Messages** | Owner messages and where they went | Write to a seat or to the board |
| **Work** | Turns waiting and their positions, estimated waits, turns that could not be completed and why | Read |
| **Company** | Purpose, path with each stage's distance and its history (progress records), products | Edit purpose, path and products (with reason) |
| **Delegation of power** | Departments, heads, matters, limits, always-board matters, shared areas and the seats with a stake in each with their weights, call-in windows; the effect policy | Edit with preview and reason; view history (§3) |
| **Prompt view** (operators only) | For any call: the messages sent and the reply | Read |

| Req | Requirement |
|---|---|
| WEB5-1 | The Board view shows each escalation and its resolution: each seat's presentation (DEC-092), each seat's proposal and score, the stake weights, each proposal's weighted score, the resolved proposal, the chair's pick when it broke a tie, what was set aside, and the mandate with the seats it addresses (whitepaper §10, DEC-007). |
| WEB5-3 | The Board view shows whether the company's board is `off`, `on` or `paused`, and lets the owner switch it on or resume it. |

---

## 3. Editing the delegation of power

| Req | Requirement |
|---|---|
| WEB-4 | The editor shows the table in words (for example "Finance, headed by the CFO, may spend up to 5,000 USD alone; above that, the board decides. Pricing is shared: the CFO weighs 2 and the CMO 1"). |
| WEB-5 | Before saving, the owner sees the preview: for each seat and matter, what it may decide alone and what goes to the board (boardroom `relay-and-endpoints.md` §5). |
| WEB-6 | Saving requires a reason. A conflict (someone else saved first) shows both versions and lets the owner start again from the newer one. |
| WEB-7 | History shows each version, who saved it, when, why, and what changed. |
| WEB-8 | The same rules apply to the effect policy, purpose, path and products. |
| WEB5-2 | **[P]** No veto control exists anywhere on the page. The owner can also grant or narrow delegation by telling the board in a message; the editor and its history show that change like any other, with the message as its reason (P-3). |

---

## 4. The prompt view

| Req | Requirement |
|---|---|
| WEB-9 | The prompt view is rendered only for the Operator role, loaded only on demand from the operator endpoint, and never included in the owner's page data or bundle state (INV-16). |

---

## 5. Tests

| Req | Requirement |
|---|---|
| WEB-10 | Each view has tests on narrow and wide screens and by keyboard, and screenshots in the pull request. |
| WEB-11 | A test asserts that no owner page response contains prompt text: none of the stored instruction texts, and no rendered reflection (m1) from the staging golden renders. |

---

## 6. Vectors

| ID | Given | Expected |
|---|---|---|
| V-WEB-1 | A pricing escalation at the scoring stage with the CMO speaking | Board view: stage scoring, the CMO as current speaker, the CFO and CMO listed with weights 2 and 1, speech streaming |
| V-WEB-2 | An action escalated to the board | Waiting view: the action and its escalation, and no veto control |
| V-WEB-3 | A turn failed after its restarts | Work view: the seat, the topic and the cause in words |
| V-WEB-4 | Owner edits the CFO's spend limit and opens the preview | What the CFO may decide alone and what goes to the board, before and after |
| V-WEB-5 | Owner account requests the prompt view | Not rendered; the endpoint refuses |
| V-WEB-6 | A resolution with scores 0.9 (weight 2) and 0.5 (weight 1) | Board view: both scores and weights, combined 0.767, the Founder's decision and what was set aside |
| V-WEB-7 | The board is `paused` | Board view: the state in words and a Resume control; pressing it sets `on` |
| V-WEB-8 | The owner writes "let the CMO spend up to 1,000 USD alone" to the board | The delegation editor's history shows the new version with that message as its reason |
