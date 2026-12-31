import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolutionText } from '../../assets/js/boardroom-app/resolution-model.js';
import { AguiSession } from '../../assets/js/boardroom-app/agui-session.js';
import { AgendaPanel } from '../../assets/js/boardroom-app/agenda-panel.js';
import { normalizeAgendaView } from '../../assets/js/boardroom-app/agenda-model.js';
import { AGENDA_HEADING } from '../../assets/js/boardroom-app/constants.js';

const resolution = {
  matter: 'pricing',
  proposals: [
    { seat: 'cfo', action: 'Hold price <now>' },
    { seat: 'cmo', action: 'Lower price' },
  ],
  scores: [
    { seat: 'cfo', proposal: 0, score: 0.9, weight: 2, reason: 'sustainable' },
    { seat: 'cmo', proposal: 0, score: 0.5, weight: 1, reason: 'growth' },
    { seat: 'cfo', proposal: 1, score: 0, weight: 2, reason: 'cost' },
  ],
  weighted: [{ proposal: 0, r: 0.767 }, { proposal: 1, r: 0.72 }],
  decision: 'Hold price <now>',
  tie_broken_by_chair: false,
  set_aside: [{ proposal: 1, why: 'lower score' }],
};

describe('WEB5-1 resolution', () => {
  test('shows each proposal, seat score, weight, weighted score, decision and set-aside', () => {
    const text = resolutionText(resolution);
    for (const part of [
      'Proposal 1 — cfo: Hold price <now>', 'Proposal 2 — cmo: Lower price',
      'cfo: score 0.9, weight 2', 'cmo: score 0.5, weight 1',
      'cfo: score 0, weight 2', 'Weighted score: 0.767',
      'Weighted score: 0.72', 'Resolved proposal: Hold price <now>',
      'Set aside proposal 2: lower score',
    ]) assert.ok(text.includes(part), part);
    assert.doesNotMatch(text, /Chair's tie-break pick/);
  });

  test('shows the chair pick only when the server says a tie was broken', () => {
    assert.match(resolutionText({ ...resolution, tie_broken_by_chair: true }),
      /Chair's tie-break pick: Hold price <now>/);
    assert.doesNotMatch(resolutionText({ ...resolution, tie_broken_by_chair: false }),
      /Chair's tie-break pick/);
  });

  test('does not invent missing scores or an out-of-range set-aside', () => {
    const text = resolutionText({
      proposals: [{ seat: 'cfo', action: 'Act' }],
      scores: [{ proposal: 0, seat: 'cfo' }],
      set_aside: [{ proposal: 4, why: 'unknown' }],
    });
    assert.match(text, /score not reported, weight not reported/);
    assert.doesNotMatch(text, /undefined|Set aside proposal 5/);
  });

  test('routes a resolution through the existing note and keeps legacy events working', () => {
    const notes = [];
    const events = [];
    const previous = globalThis.CustomEvent;
    globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init.detail; } };
    try {
      const session = new AguiSession({
        conversationId: 'thread', chatLog: { note: (...args) => notes.push(args) },
        dispatchEvent: (event) => events.push(event),
      });
      session.handleBoardroomEvent('resolution', resolution, 'run');
      session.handleBoardroomEvent('resolution', { decision: 'legacy decision' }, 'run');
      assert.equal(notes[0][1], resolutionText(resolution));
      assert.equal(notes[1][1], 'Resolution: legacy decision');
      assert.equal(events[0].detail.value, resolution);
    } finally {
      globalThis.CustomEvent = previous;
    }
  });
});

test('WEB5-2 legacy agenda exposes no veto control', () => {
  const previous = globalThis.document;
  const node = (tag) => ({
    tag, children: [], dataset: {},
    append(...children) { this.children.push(...children); },
    appendChild(child) { this.children.push(child); return child; },
  });
  globalThis.document = { createElement: node };
  try {
    const view = normalizeAgendaView({
      enabled: true, decisions: [{ item: 'item.1', title: 'Decision', text: 'Proceed', status: 'pending' }],
    });
    const panel = new AgendaPanel({});
    panel.view = view;
    const tree = panel.renderDecision(view.decisions[0]);
    const walk = (n) => [n, ...n.children.flatMap(walk)];
    assert.equal(walk(tree).some((n) => n.tag === 'button' || n.tag === 'form' || n.tag === 'textarea'), false);
    assert.doesNotMatch(AGENDA_HEADING, /veto/i);
  } finally {
    globalThis.document = previous;
  }
});
