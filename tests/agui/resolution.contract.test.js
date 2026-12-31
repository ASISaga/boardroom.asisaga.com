import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolutionText } from '../../assets/js/boardroom-app/resolution-model.js';
import { AguiSession } from '../../assets/js/boardroom-app/agui-session.js';
import { AgendaPanel } from '../../assets/js/boardroom-app/agenda-panel.js';
import { BoardView } from '../../assets/js/boardroom-app/board-view.js';
import { normalizeAgendaView } from '../../assets/js/boardroom-app/agenda-model.js';
import { AGENDA_HEADING } from '../../assets/js/boardroom-app/constants.js';
import functionAppEvents from './fixtures/boardroom-page-events.json' with { type: 'json' };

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

function fakeNode(tag) {
  return {
    tag,
    children: [],
    dataset: {},
    attributes: {},
    append(...children) { this.children.push(...children); },
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this.attributes[name] = value; },
  };
}

function fakeBoardApp() {
  const messages = fakeNode('div');
  messages.parentNode = {
    insertBefore(node, before) {
      this.inserted = node;
      this.before = before;
    },
  };
  return { elements: { messagesContainer: messages }, messages };
}

function descendants(node) {
  return [node, ...node.children.flatMap(descendants)];
}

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

describe('WEB5-1 Board view Function App contract', () => {
  test('renders id-bearing escalation and resolution page events from the Function App', async () => {
    const previous = globalThis.document;
    globalThis.document = { createElement: fakeNode };
    try {
      const functionApp = {
        async getTimeline() {
          return { events: functionAppEvents };
        },
      };
      const boardApp = fakeBoardApp();
      const board = new BoardView(boardApp);
      board.build();
      const timeline = await functionApp.getTimeline();
      timeline.events.forEach((event) => board.receive(event));

      const rendered = descendants(board.root);
      assert.deepEqual([...board.events.keys()], ['evt-escalation-1', 'evt-resolution-1']);
      assert.equal(rendered.find((node) => node.dataset.eventId === 'evt-escalation-1').tag, 'li');
      assert.equal(rendered.find((node) => node.dataset.eventId === 'evt-resolution-1').tag, 'li');
      const byClass = (name) => rendered.find((node) => node.className === `boardroom-board__${name}`);
      const text = rendered.map((node) => node.textContent).filter(Boolean).join(' ');
      for (const part of [
        'Event evt-escalation-1', 'Proposal id: P-1', 'Seat: cfo', 'Matter: pricing',
        'Why escalated: shared', 'Question: How should we price the launch?',
        'Presentations', 'cfo: Margins cannot support a discount.',
        'cmo: A launch price could increase adoption.',
        'Proposal: Hold the current price.', 'Event evt-resolution-1',
        'Weighted score: 0.767', 'Resolved proposal: Hold the current price.',
        'Set aside proposal 2: Lower weighted score', 'Mandate',
        'cfo: Keep current margin targets.', 'cmo: Communicate the launch value.',
        'Addressed seats',
      ]) assert.ok(text.includes(part), part);
      assert.deepEqual(byClass('mandate').children.map((node) => node.textContent), [
        'cfo: Keep current margin targets.',
        'cmo: Communicate the launch value.',
      ]);
      assert.deepEqual(byClass('addressed-seats').children.map((node) => node.textContent), ['cfo', 'cmo']);
      assert.equal(board.receive(functionAppEvents[0]), false, 'a repeated event id is ignored');
    } finally {
      globalThis.document = previous;
    }
  });

  test('renders chair-pick evidence only on a tied resolution', () => {
    const previous = globalThis.document;
    globalThis.document = { createElement: fakeNode };
    try {
      const board = new BoardView(fakeBoardApp());
      board.build();
      board.receive({
        id: 'evt-resolution-tie',
        type: 'resolution',
        matter: 'pricing',
        proposals: [{ seat: 'cfo', action: 'Hold price' }, { seat: 'cmo', action: 'Lower price' }],
        weighted: [{ proposal: 0, r: 0.8 }, { proposal: 1, r: 0.8 }],
        decision: 'Hold price',
        tie_broken_by_chair: true,
        chair_pick: { proposal: 'P-1', words: 'It best serves the purpose.' },
        set_aside: [{ proposal: 1, why: 'Chair chose P-1' }],
      });
      const text = descendants(board.root).map((node) => node.textContent).filter(Boolean).join(' ');
      assert.match(text, /Chair's tie-break pick: P-1 — It best serves the purpose\./);
    } finally {
      globalThis.document = previous;
    }
  });

  test('routes both Function App event kinds into the Board, not chat notes', () => {
    const received = [];
    const notes = [];
    const previous = globalThis.CustomEvent;
    globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init.detail; } };
    try {
      const session = new AguiSession({
        conversationId: 'thread',
        boardView: { receive: (event) => received.push(event) },
        chatLog: { note: (...args) => notes.push(args) },
        dispatchEvent() {},
      });
      session.handleBoardroomEvent('escalation', functionAppEvents[0], 'run');
      session.handleBoardroomEvent('resolution', functionAppEvents[1], 'run');
      assert.deepEqual(received.map((event) => [event.type, event.id]),
        [['escalation', 'evt-escalation-1'], ['resolution', 'evt-resolution-1']]);
      assert.equal(notes.length, 0);
    } finally {
      globalThis.CustomEvent = previous;
    }
  });
});

test('WEB5-2 legacy agenda exposes no veto control', () => {
  const previous = globalThis.document;
  globalThis.document = { createElement: fakeNode };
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
