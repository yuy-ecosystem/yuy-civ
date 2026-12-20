'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createRuntime, rankRoutes } = require('../examples/runtime/civ-runtime');

const dims = (reliability, novelty, risk = 0.2) => ({
  reliability: { value: reliability, source: 'fixture' }, novelty: { value: novelty, source: 'fixture' },
  userAcceptance: { value: 0.5, source: 'fixture' }, freshness: { value: 0.5, source: 'fixture' },
  risk: { value: risk, source: 'fixture' }, avoidance: { value: 0.5, source: 'fixture' },
});

function fixture({ now = '2026-12-20T10:00:00Z', maxRounds = 1, assess = () => ({ outcome: 'pass', source: 'tool-observation' }) } = {}) {
  const state = { value: 0 };
  const saved = [];
  let time = now;
  let repairs = 0;
  const runtime = createRuntime({ maxRounds, clock: { now: () => time },
    store: { read: () => structuredClone(state), retrieve: () => [], append: entry => { saved.push(structuredClone(entry)); return { version: saved.length, persisted: true, evidence: 'fixture-store-commit' }; } },
    model: {
      propose: () => [
        { id: 'slow-safe', actions: [{ tool: 'set', value: 1 }], applicability: 'fixture', dimensions: dims(0.8, 0.2, 0.1) },
        { id: 'novel', actions: [{ tool: 'set', value: 2 }], applicability: 'fixture', dimensions: dims(0.6, 0.9, 0.3) },
      ],
      predict: () => ({ value: 1 }), assess,
      repair: () => { repairs++; return [{ tool: 'set', value: 1 }]; },
    },
    tool: { execute: ({ action }) => { state.value = action.value; return { ok: true, revision: 1 }; },
      readback: () => ({ state: structuredClone(state), evidence: { kind: 'observed', source: 'fixture-tool-readback' } }) },
  });
  return { runtime, state, saved, get repairs() { return repairs; }, setTime: value => { time = value; } };
}

const task = overrides => ({ id: 'task-1', goal: 'set value', selectedRouteId: 'slow-safe',
  lease: { id: 'lease-1', expiresAt: '2026-12-20T10:05:00Z' }, scope: { id: 'scope-1', allowedTools: ['set'] }, ...overrides });

test('非支配路线保留取舍，个体偏好改变首选且多样性留存', () => {
  const routes = [
    { id: 'reliable', dimensions: dims(0.9, 0.2) },
    { id: 'novel', dimensions: dims(0.6, 0.9) },
    { id: 'dominated', dimensions: dims(0.4, 0.1, 0.8) },
  ];
  assert.deepEqual(rankRoutes(routes).map(item => item.id), ['novel', 'reliable', 'dominated']);
  assert.equal(rankRoutes(routes, { preference: { novelty: 5 } })[0].id, 'novel');
  assert.equal(rankRoutes(routes, { limit: 2 }).length, 2);
});

test('任务保留预测、真实读回、持久化回执和步骤归因', async () => {
  const f = fixture();
  const result = await f.runtime.run(task());
  assert.equal(result.ok, true);
  assert.deepEqual(result.before, { value: 0 });
  assert.deepEqual(result.after, { value: 1 });
  assert.equal(result.steps[0].evidence.kind, 'observed');
  assert.equal(result.assessment.kind, 'model-judged');
  assert.equal(result.steps[0].after.value, 1);
  assert.equal(result.receipt.persisted, true);
  assert.equal(result.receipt.fingerprint.startsWith('sha256:'), true);
  assert.equal(f.saved.length, 1);
  assert.equal(f.saved[0].routeId, 'slow-safe');
});

test('自测失败只允许预算内修复并从真实读回重新评估', async () => {
  let checks = 0;
  const f = fixture({ assess: ({ after }) => (++checks < 2 || after.value !== 1)
    ? { outcome: 'fail', source: 'model-judged' } : { outcome: 'pass', source: 'observed' } });
  const result = await f.runtime.run(task());
  assert.equal(result.ok, true);
  assert.equal(f.repairs, 1);
  assert.equal(result.steps.length, 2);
  assert.equal(result.steps[1].round, 1);
  assert.equal(f.saved.length, 1);
});

test('租约过期、工具越界和维修越界均拒绝执行或持久化', async () => {
  const expired = fixture({ now: '2026-12-20T10:06:00Z' });
  assert.equal((await expired.runtime.run(task())).error.code, 'lease_expired');
  assert.equal(expired.saved.length, 0);

  const denied = fixture();
  assert.equal((await denied.runtime.run(task({ scope: { id: 'scope-1', allowedTools: [] } }))).error.code, 'scope_denied');
  assert.equal(denied.saved.length, 0);

  const outOfScope = fixture({ assess: () => ({ outcome: 'fail', source: 'fixture' }) });
  // The repair is checked against the same task scope before it can run.
  const deniedRuntime = createRuntime({ maxRounds: 1, clock: { now: () => '2026-12-20T10:00:00Z' },
    store: { read: () => ({}), append: () => { throw new Error('must not append'); } },
    model: { propose: () => [{ id: 'r', actions: [{ tool: 'set' }], dimensions: dims(0.5, 0.5) }], predict: () => ({}),
      assess: () => ({ outcome: 'fail' }), repair: () => [{ tool: 'outside' }] },
    tool: { execute: () => ({ ok: true }), readback: () => ({}) },
  });
  assert.equal((await deniedRuntime.run(task({ selectedRouteId: 'r' }))).error.code, 'repair_out_of_scope');
});

test('持久化未确认或失败时不会把任务报告为完成', async () => {
  const runtime = createRuntime({ maxRounds: 0, clock: { now: () => '2026-12-20T10:00:00Z' },
    store: { read: () => ({ value: 0 }), append: () => ({ version: 1, persisted: false }) },
    model: { propose: () => [{ id: 'r', actions: [{ tool: 'set', value: 1 }], dimensions: dims(0.5, 0.5) }],
      predict: () => ({ value: 1 }), assess: () => ({ outcome: 'pass' }) },
    tool: { execute: () => ({ ok: true }), readback: () => ({ state: { value: 1 }, evidence: { kind: 'observed', source: 'test' } }) },
  });
  const unconfirmed = await runtime.run(task({ selectedRouteId: 'r' }));
  assert.equal(unconfirmed.ok, false);
  assert.equal(unconfirmed.error.code, 'persistence_unconfirmed');
  assert.equal(unconfirmed.receipt.persisted, false);

  const failed = createRuntime({ maxRounds: 0, clock: { now: () => '2026-12-20T10:00:00Z' },
    store: { read: () => ({ value: 0 }), append: () => { throw new Error('disk unavailable'); } },
    model: { propose: () => [{ id: 'r', actions: [{ tool: 'set' }], dimensions: dims(0.5, 0.5) }], predict: () => ({}), assess: () => ({ outcome: 'pass' }) },
    tool: { execute: () => ({ ok: true }), readback: () => ({ value: 1 }) },
  });
  assert.equal((await failed.run(task({ selectedRouteId: 'r' }))).error.code, 'persistence_failed');
});
