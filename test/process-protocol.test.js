'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createClient, valid } = require('../examples/protocol/reference-client');
const root = path.join(__dirname, '..');
const bundle = JSON.parse(fs.readFileSync(path.join(root, 'examples/protocol/synthetic-bundle.json'), 'utf8'));
const recordSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas/process-record.schema.json'), 'utf8'));
const bundleSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas/process-bundle.schema.json'), 'utf8'));

function client(options = {}) {
  return createClient({ source: 'demo', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true, ...options });
}
function fresh() { return JSON.parse(JSON.stringify(bundle)); }

test('合成样本符合两份模式，非法字段与缺失回执被拒绝', () => {
  assert.equal(valid(recordSchema, bundle.records[0]), true);
  assert.equal(valid(bundleSchema, bundle), true);
  const bad = fresh();
  bad.records[0].record.predictions[0].confidence = 2;
  assert.equal(valid(recordSchema, bad.records[0]), false);
  const observed = fresh().records[0];
  delete observed.record.observations[0].receipt;
  assert.equal(valid(recordSchema, observed), false);
});

test('幂等导入、检索来源与空结果', () => {
  const c = client();
  assert.deepEqual(c.import(bundle).results.map(x => x.status), ['accepted']);
  assert.deepEqual(c.import(bundle).results.map(x => x.status), ['duplicate']);
  assert.equal(c.query({ query: '升序', filters: { domain: '排序', tags: ['数字'] }, topK: 2, threshold: 1 }).items[0].source, 'demo');
  assert.deepEqual(c.query({ query: '不存在的术语', topK: 5, threshold: 0 }).items, []);
  assert.equal(c.query({ query: '升序', filters: { private: true } }).error.code, 'invalid_request');
});

test('带外授权且许可明确通过后可导入外来源，来源凭证保持原样', () => {
  const foreign = fresh().records[0];
  foreign.record.id = 'beta:sort';
  foreign.record.source = 'beta';
  foreign.record.author = 'beta-author';
  foreign.record.feedback.forEach(event => { event.source = 'beta'; });
  const c = createClient({ source: 'alpha', scope: 'public', licenses: ['CC0-1.0'],
    authorize: (operation, origin, _scope, context) => context?.kind === 'origin' || context?.kind === 'provenance'
      ? operation === 'import' && origin === 'beta' : origin === 'alpha' });
  assert.equal(c.import({ ...fresh(), records: [foreign] }).results[0].status, 'accepted');
  const stored = c.version({ id: 'beta:sort' }).entry.record;
  assert.equal(stored.id, 'beta:sort');
  assert.equal(stored.source, 'beta');
  assert.equal(stored.author, 'beta-author');
  assert.equal(stored.license, 'CC0-1.0');
  assert.equal(c.query({ query: '升序', filters: { source: 'beta' }, topK: 1, threshold: 1 }).items[0].source, 'beta');
  assert.equal(c.revoke({ id: 'beta:sort', reason: 'foreign origin' }).error.code, 'forbidden');
  assert.equal(c.version({ id: 'beta:sort' }).ok, true);
});

test('外来源拒权或来源与 ID 不符时零副作用', () => {
  const foreign = fresh().records[0];
  foreign.record.id = 'beta:sort';
  foreign.record.source = 'beta';
  const denied = createClient({ source: 'alpha', scope: 'public', licenses: ['CC0-1.0'],
    authorize: (_operation, origin, _scope, context) => context?.kind === 'origin' ? false : origin === 'alpha' });
  assert.equal(denied.import({ ...fresh(), records: [foreign] }).error.code, 'forbidden');
  assert.equal(denied.version({ id: 'beta:sort' }).error.code, 'not_found');

  const forged = structuredClone(foreign);
  forged.record.source = 'gamma';
  const permitted = createClient({ source: 'alpha', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true });
  assert.equal(permitted.import({ ...fresh(), records: [forged] }).results[0].error.code, 'forbidden');
  assert.equal(permitted.version({ id: 'beta:sort' }).error.code, 'not_found');
});

test('完整校验包内墓碑，拒绝伪造反馈来源且拒绝后无副作用', () => {
  const c = client({ authorize: (_operation, _origin, _scope, context) =>
    context?.kind !== 'provenance' || _origin === 'demo' });
  assert.equal(c.import(bundle).ok, true);
  const malformed = {
    ...fresh(),
    tombstones: [{ recordId: 'demo:sort', source: 'demo', revokedAt: '2026-12-17T09:00:00Z', reason: 'bad', extra: true }]
  };
  assert.equal(c.import(malformed).error.code, 'invalid_request');
  assert.equal(c.version({ id: 'demo:sort' }).ok, true);

  const forgedFeedback = fresh();
  const forgedVersion = forgedFeedback.records[0];
  forgedVersion.record.version = 2;
  forgedVersion.record.parent = 1;
  forgedVersion.record.compatibleWith = [1];
  forgedVersion.record.feedback[0].source = 'other';
  assert.equal(c.import({ ...fresh(), bundleId: 'forged-feedback', records: [forgedVersion] }).error.code, 'forbidden');
  assert.equal(c.version({ id: 'demo:sort' }).entry.record.version, 1);
  assert.equal(c.feedback({ id: 'demo:sort', base: 1, event: {
    kind: 'correct', routeId: 'r0', scope: '整数', note: '伪造来源',
    at: '2026-12-17T10:00:00Z', source: 'other'
  } }).error.code, 'forbidden');
  assert.equal(c.version({ id: 'demo:sort' }).entry.record.version, 1);
});

test('缺失的确切依赖版本可在补齐后安全重试', () => {
  const c = client();
  assert.equal(c.import(bundle).ok, true);
  const dependent = fresh().records[0];
  dependent.record.id = 'demo:dependent';
  dependent.record.dependencies = [{ id: 'demo:sort', version: 2 }];
  dependent.record.predictions = [];
  dependent.record.observations = [];
  dependent.record.feedback = [];
  dependent.record.goal = 'depends on version two';
  const retry = { ...fresh(), bundleId: 'exact-dependency', records: [dependent] };
  assert.equal(c.import(retry).results[0].error.code, 'dependency_missing');
  assert.equal(c.feedback({ id: 'demo:sort', base: 1, event: {
    kind: 'correct', routeId: 'r0', scope: '整数', note: '补齐依赖版本',
    at: '2026-12-17T10:00:00Z', source: 'demo'
  } }).version, 2);
  assert.equal(c.import(retry).results[0].status, 'accepted');
});

test('权限、格式、许可、错误实证、冲突和部分重试', () => {
  const denied = createClient({ source: 'demo', scope: 'public', licenses: ['CC0-1.0'], authorize: () => false });
  assert.equal(denied.import(bundle).error.code, 'forbidden');
  assert.equal(denied.version({ id: 'demo:sort' }).error.code, 'forbidden');
  const c = client();
  assert.equal(c.import({ ...fresh(), format: 'unknown' }).error.code, 'unknown_format');
  const noLicense = client({ licenses: [] });
  assert.equal(noLicense.import(bundle).results[0].error.code, 'license_denied');
  assert.equal(noLicense.version({ id: 'demo:sort' }).error.code, 'not_found');
  const forged = fresh();
  forged.records[0].record.observations[0].kind = 'observed';
  forged.records[0].record.observations[0].receipt.evidenceRef = 'fabricated';
  assert.equal(c.import(forged).results[0].error.code, 'invalid_evidence');
  const mixed = fresh();
  const deniedLicense = JSON.parse(JSON.stringify(mixed.records[0]));
  deniedLicense.record.id = 'demo:restricted';
  deniedLicense.record.license = 'NO-REDISTRIBUTION';
  mixed.records.push(deniedLicense);
  const first = c.import(mixed);
  assert.equal(first.error.code, 'partial_failure');
  assert.equal(first.results[0].status, 'accepted');
  assert.equal(first.results[1].error.code, 'license_denied');
  assert.equal(c.import(mixed).results[1].error.code, 'license_denied');
  assert.equal(c.import(mixed).results[0].status, 'duplicate');
  const collision = fresh();
  collision.records[0].record.routes[0].actions[0].input = 'mutated';
  assert.equal(c.import(collision).results[0].error.code, 'conflict');
});

test('反馈追加版本，过期写入冲突', () => {
  const c = client();
  c.import(bundle);
  const event = { kind: 'correct', routeId: 'r0', scope: '整数', note: '保留修正历史', at: '2026-12-17T10:00:00Z', source: 'demo' };
  assert.equal(c.feedback({ id: 'demo:sort', base: 1, event }).version, 2);
  assert.equal(c.version({ id: 'demo:sort', version: 1 }).entry.record.routes[0].actions[0].input, '文本');
  assert.equal(c.feedback({ id: 'demo:sort', base: 1, event }).error.code, 'conflict');
});

test('对外来源记录的本地反馈以客户端来源署名，不改写原始来源', () => {
  const foreign = fresh().records[0];
  foreign.record.id = 'beta:sort';
  foreign.record.source = 'beta';
  foreign.record.author = 'beta-author';
  foreign.record.feedback.forEach(event => { event.source = 'beta'; });
  const c = createClient({ source: 'alpha', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true });
  assert.equal(c.import({ ...fresh(), records: [foreign] }).results[0].status, 'accepted');
  const result = c.feedback({ id: 'beta:sort', base: 1, event: {
    kind: 'correct', routeId: 'r0', scope: '整数', note: '本地反馈',
    at: '2026-12-17T10:00:00Z', source: 'alpha'
  } });
  assert.equal(result.ok, true);
  const latest = c.version({ id: 'beta:sort' }).entry.record;
  assert.equal(latest.id, 'beta:sort');
  assert.equal(latest.source, 'beta');
  assert.equal(latest.author, 'beta-author');
  assert.equal(latest.license, 'CC0-1.0');
  assert.equal(latest.version, 2);
  assert.equal(latest.feedback.at(-1).source, 'alpha');
  assert.equal(c.feedback({ id: 'beta:sort', base: 2, event: {
    kind: 'accept', routeId: 'r0', scope: '整数', note: '伪造署名',
    at: '2026-12-17T10:01:00Z', source: 'beta'
  } }).error.code, 'forbidden');
  assert.equal(c.version({ id: 'beta:sort' }).entry.record.version, 2);
});

test('撤回阻断依赖者与接收端重放', () => {
  const c = client();
  assert.equal(c.import(bundle).ok, true);
  const dependent = fresh().records[0];
  dependent.record.id = 'demo:dependent';
  dependent.record.dependencies = [{ id: 'demo:sort', version: 1 }];

  dependent.record.predictions = [];
  dependent.record.observations = [];
  dependent.record.feedback = [];
  dependent.record.goal = 'dependent';
  assert.equal(c.import({ ...fresh(), bundleId: 'dependency-test', records: [dependent] }).results[0].status, 'accepted');
  assert.equal(c.revoke({ id: 'demo:sort', reason: 'fixture withdrawn' }).ok, true);
  assert.equal(c.query({ query: '升序', topK: 5, threshold: 0 }).items.length, 0);
  assert.equal(c.query({ query: 'dependent', topK: 5, threshold: 0 }).items.length, 0);
  assert.equal(c.export({ scope: 'public' }).bundle.records.length, 0);
  const receiver = client();
  assert.equal(receiver.import(c.export({ scope: 'public' }).bundle).ok, true);
  assert.equal(receiver.import(fresh()).results[0].error.code, 'revoked');
});

test('整包撤回先于同包记录生效，命名空间越权不产生部分撤回', () => {
  const c = client();
  const withOwnTombstone = {
    ...fresh(),
    tombstones: [{ recordId: 'demo:sort', source: 'demo', revokedAt: '2026-12-17T11:00:00Z', reason: 'withdrawn' }]
  };
  assert.equal(c.import(withOwnTombstone).results[0].error.code, 'revoked');
  assert.equal(c.version({ id: 'demo:sort' }).error.code, 'revoked');

  const c2 = client();
  const mixedNamespaces = {
    ...fresh(),
    tombstones: [{ recordId: 'demo:secret', source: 'other', revokedAt: '2026-12-17T11:00:00Z', reason: 'forged' }]
  };
  assert.equal(c2.import(mixedNamespaces).error.code, 'forbidden');
  assert.equal(c2.import(bundle).results[0].status, 'accepted');
});
