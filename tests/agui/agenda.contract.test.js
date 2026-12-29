/**
 * Owner's agenda contract (ASISaga/boardroom.asisaga.com#73; boardroom-
 * orchestration spec 21): the frontend GET {api}/agenda endpoint and its
 * read-only view model.
 *
 * Run: npm run test:agui
 */

import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { CopilotKitClient } from '../../assets/js/copilotkit-client.js';
import {
  normalizeAgendaView,
  digestLine,
  digestMoreLine,
} from '../../assets/js/boardroom-app/agenda-model.js';

const NOW = '2026-10-24T12:00:00Z';
const NOW_MS = Date.parse(NOW);

function decision(overrides = {}) {
  return {
    item: 'item.7',
    title: 'Hire a <b>second</b> engineer',
    text: 'Hire one senior engineer',
    reason: 'Roadmap needs it',
    forecast: 'Release ships by Q1',
    level: 'pair',
    deciders: ['CTO', 'CFO'],
    decided_at: '2026-10-24T06:00:00Z',
    effective_at: '2026-10-25T06:00:00Z',
    status: 'pending',
    vetoed: null,
    called_in: null,
    ...overrides,
  };
}

function ownerView(overrides = {}) {
  return {
    schema: 'boardroom.agenda.owner_view.v1',
    enabled: true,
    now: NOW,
    decisions: [decision()],
    consent_digest: { decisions: [decision({ level: 'one', deciders: ['CTO'], status: 'effective' })], more: 3 },
    ...overrides,
  };
}

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('CopilotKitClient owner agenda endpoints', () => {
  test('the agenda URL is a sibling of /ag-ui', () => {
    assert.equal(CopilotKitClient.agendaUrlFor('https://api.boardroom.asisaga.com/ag-ui'),
      'https://api.boardroom.asisaga.com/agenda');
    assert.equal(new CopilotKitClient({ runtimeUrl: '/api/ag-ui' }).agendaUrl, '/api/agenda');
  });

  test('fetchAgenda GETs the view with the bearer token and no cache', async () => {
    const requests = [];
    globalThis.fetch = async (url, init) => { requests.push({ url, init }); return json(ownerView()); };
    const client = new CopilotKitClient({ runtimeUrl: '/ag-ui', getAccessToken: async () => 'tok' });
    const body = await client.fetchAgenda();
    assert.equal(body.decisions[0].item, 'item.7');
    assert.equal(requests[0].url, '/agenda');
    assert.equal(requests[0].init.method, 'GET');
    assert.equal(requests[0].init.cache, 'no-store');
    assert.match(requests[0].init.headers.Authorization, /tok$/);
    assert.equal(requests[0].init.headers['Content-Type'], undefined);
    assert.equal(requests[0].init.body, undefined, 'the company comes from the token, never the page');
  });

  test('an agenda error carries the structured error body', async () => {
    globalThis.fetch = async () => json({ detail: 'admin role required', code: 'role_missing', action: 'request_role' }, 403);
    const client = new CopilotKitClient({ runtimeUrl: '/ag-ui' });
    await assert.rejects(client.fetchAgenda(), (err) => {
      assert.equal(err.status, 403);
      assert.equal(err.code, 'role_missing');
      return true;
    });
  });
});

describe('owner agenda view model', () => {
  test('the view is normalised: decisions, digest and its overflow count', () => {
    const view = normalizeAgendaView(ownerView());
    assert.equal(view.enabled, true);
    assert.equal(view.now, NOW_MS);
    assert.equal(view.decisions.length, 1);
    const [d] = view.decisions;
    assert.equal(d.title, 'Hire a <b>second</b> engineer', 'untrusted text is kept verbatim, never parsed');
    assert.deepEqual(d.deciders, ['CTO', 'CFO']);
    assert.equal(d.status, 'pending');
    assert.equal(view.digest.decisions.length, 1);
    assert.equal(view.digest.more, 3);
  });

  test('malformed entries are dropped; a switched-off agenda is reported', () => {
    const view = normalizeAgendaView({
      enabled: false,
      decisions: [null, { item: 'not-a-handle' }, decision({ item: 'item.9' })],
      consent_digest: { decisions: 'x', more: -1 },
    });
    assert.equal(view.enabled, false);
    assert.deepEqual(view.decisions.map((d) => d.item), ['item.9']);
    assert.deepEqual(view.digest, { decisions: [], more: 0 });
    assert.deepEqual(normalizeAgendaView(null).decisions, []);
  });

  test('a missing status is derived as in spec 21 R22', () => {
    const view = normalizeAgendaView(ownerView({
      decisions: [
        decision({ item: 'item.1', status: undefined }),
        decision({ item: 'item.2', status: undefined, effective_at: '2026-10-24T06:00:00Z' }),
        decision({ item: 'item.3', status: undefined, vetoed: { by: 'owner', at: NOW, reason: 'No' } }),
        decision({ item: 'item.4', status: undefined, called_in: { by: 'CFO', at: NOW, reason: 'Board' } }),
      ],
    }));
    assert.deepEqual(view.decisions.map((d) => d.status), ['pending', 'effective', 'vetoed', 'called_in']);
    assert.equal(view.decisions[2].vetoed.reason, 'No');
  });

  test('digest lines', () => {
    const [d] = normalizeAgendaView(ownerView()).digest.decisions;
    assert.equal(digestLine(d), '[item.7] Hire a <b>second</b> engineer: Hire one senior engineer (CTO, one CXO)');
    assert.equal(digestMoreLine(3), '… and 3 more not shown.');
    assert.equal(digestMoreLine(0), '');

  });
});
