'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { createProducer } = require('../examples/interop/producer');
const { createConsumer } = require('../examples/interop/consumer');
const { createClient } = require('../examples/protocol/reference-client');

const fixturePath = path.join(__dirname, '../examples/protocol/synthetic-bundle.json');
const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));
const auth = (caller) => ({ caller });

function createRecord(source, localId) {
  const base = structuredClone(fixture.records[0].record);
  base.id = `${source}:${localId}`;
  base.source = source;
  base.author = `${source}-author`;
  base.parent = null;
  base.version = 1;
  base.scope = 'public';
  return base;
}

function makeProducer(source) {
  return createProducer({ source, author: `${source}-author`, license: 'CC0-1.0' });
}

function makeConsumer(source, caller, extra = {}) {
  return createConsumer({ identity: { source, caller }, allowedScopes: ['public'], allowedLicenses: ['CC0-1.0'], allowedSources: ['alpha', 'beta', 'demo'], ...extra });
}

test('两个独立实现可双向交换公开记录并按来源检索', () => {
  const alphaProducer = makeProducer('alpha');
  const betaProducer = makeProducer('beta');
  const alphaConsumer = makeConsumer('alpha', 'alpha-app');
  const betaConsumer = makeConsumer('beta', 'beta-app');
  const alphaEntry = alphaProducer.publish(createRecord('alpha', 'sort'));
  const betaEntry = betaProducer.publish(createRecord('beta', 'filter'));

  assert.equal(alphaConsumer.import(alphaProducer.bundle([alphaEntry]), auth('alpha-app')).items[0].status, 'accepted');
  assert.equal(betaConsumer.import(betaProducer.bundle([betaEntry]), auth('beta-app')).items[0].status, 'accepted');
  assert.equal(alphaConsumer.import(betaProducer.bundle([betaEntry]), auth('alpha-app')).items[0].status, 'accepted');
  assert.equal(betaConsumer.import(alphaProducer.bundle([alphaEntry]), auth('beta-app')).items[0].status, 'accepted');

  const alphaExport = alphaConsumer.export({ scope: 'public' }, auth('alpha-app'));
  const betaExport = betaConsumer.export({ scope: 'public' }, auth('beta-app'));
  assert.ok(alphaExport.ok && betaExport.ok);
  assert.ok(alphaExport.bundle.records.some((entry) => entry.record.id === 'alpha:sort'));
  assert.ok(betaExport.bundle.records.some((entry) => entry.record.id === 'beta:filter'));
  assert.equal(betaConsumer.import(alphaExport.bundle, auth('beta-app')).items.every((item) => item.status === 'duplicate'), true);
  assert.equal(alphaConsumer.import(betaExport.bundle, auth('alpha-app')).items.every((item) => item.status === 'duplicate'), true);
  const hits = alphaConsumer.query({ query: '升序 数值', filters: { source: 'beta' }, topK: 5, threshold: 0.5 }, auth('alpha-app'));
  assert.ok(hits.ok);
  assert.ok(hits.items.some((item) => item.id === 'beta:filter' && item.provenance === 'beta'));
});

test('未授权调用和个人范围导出无副作用', () => {
  const producer = makeProducer('alpha');
  const consumer = makeConsumer('alpha', 'alpha-app');
  const entry = producer.publish(createRecord('alpha', 'private'));
  entry.record.scope = 'personal';
  const bundle = producer.bundle([entry]);
  assert.equal(consumer.import(bundle, auth('intruder')).error.code, 'forbidden');
  assert.equal(consumer.import(bundle, auth('alpha-app')).items[0].code, 'forbidden');
  assert.equal(consumer.export({ scope: 'personal' }, auth('alpha-app')).error.code, 'forbidden');
  assert.equal(consumer.version({ id: 'alpha:private' }, auth('alpha-app')).error.code, 'not_found');
  entry.record.scope = 'public';
  entry.record.license = 'unconfigured-license';
  assert.equal(consumer.import(producer.bundle([entry]), auth('alpha-app')).items[0].code, 'license_denied');
});

test('严格遵循 Schema 并拒绝未知字段与越界值', () => {
  const producer = makeProducer('alpha');
  const consumer = makeConsumer('alpha', 'alpha-app');
  const unknown = producer.publish(createRecord('alpha', 'unknown'));
  unknown.record.extra = 'must reject';
  assert.equal(consumer.import(producer.bundle([unknown]), auth('alpha-app')).error.code, 'invalid_request');
  const invalidDimension = producer.publish(createRecord('alpha', 'dimension'));
  invalidDimension.record.dimensions.risk.value = 2;
  assert.equal(consumer.import(producer.bundle([invalidDimension]), auth('alpha-app')).error.code, 'invalid_request');
});

test('反馈生成不可变新版本，旧版可读，过期 base 冲突', () => {
  const producer = makeProducer('alpha');
  const consumer = makeConsumer('alpha', 'alpha-app');
  const first = producer.publish(createRecord('alpha', 'sort'));
  assert.equal(consumer.import(producer.bundle([first]), auth('alpha-app')).items[0].status, 'accepted');
  const event = { kind: 'accept', routeId: 'r1', scope: '整数', note: '合成确认', at: '2026-12-17T10:00:00Z', source: 'alpha' };
  const revised = consumer.feedback({ id: 'alpha:sort', base: 1, event }, auth('alpha-app'));
  assert.equal(revised.ok, true);
  assert.equal(revised.record.record.version, 2);
  assert.equal(consumer.version({ id: 'alpha:sort', version: 1 }, auth('alpha-app')).record.record.version, 1);
  assert.equal(consumer.feedback({ id: 'alpha:sort', base: 1, event }, auth('alpha-app')).error.code, 'conflict');
  const reimport = consumer.import(producer.bundle([revised.record]), auth('alpha-app'));
  assert.equal(reimport.items[0].status, 'duplicate');
  const peer = makeConsumer('beta', 'beta-app');
  assert.equal(peer.import(consumer.export({ scope: 'public' }, auth('alpha-app')).bundle, auth('beta-app')).items[0].status, 'accepted');
  assert.equal(peer.version({ id: 'alpha:sort' }, auth('beta-app')).record.record.version, 2);
});

test('撤回墓碑优先于同包记录，且阻断后续检索与导入', () => {
  const producer = makeProducer('alpha');
  const consumer = makeConsumer('alpha', 'alpha-app');
  const entry = producer.publish(createRecord('alpha', 'sort'));
  const tombstone = { recordId: entry.record.id, source: 'alpha', revokedAt: '2026-12-17T10:00:00Z', reason: 'synthetic revoke test' };
  const mixed = consumer.import(producer.bundle([entry], [tombstone]), auth('alpha-app'));
  assert.equal(mixed.items.find((item) => item.status === 'rejected').code, 'revoked');
  assert.deepEqual(consumer.query({ query: '升序', topK: 5, threshold: 0 }, auth('alpha-app')).items, []);
  assert.equal(consumer.import(producer.bundle([entry]), auth('alpha-app')).items[0].code, 'revoked');
  assert.equal(consumer.export({ scope: 'public' }, auth('alpha-app')).bundle.tombstones.length, 1);
});

test('依赖已撤回记录的资产不再可检索或导出', () => {
  const alphaProducer = makeProducer('alpha');
  const betaProducer = makeProducer('beta');
  const consumer = makeConsumer('beta', 'beta-app');
  const base = alphaProducer.publish(createRecord('alpha', 'base'));
  const childRecord = createRecord('beta', 'child');
  childRecord.dependencies = [{ id: 'alpha:base', version: 1 }];
  const child = betaProducer.publish(childRecord);
  assert.equal(consumer.import(alphaProducer.bundle([base]), auth('beta-app')).items[0].status, 'accepted');
  assert.equal(consumer.import(betaProducer.bundle([child]), auth('beta-app')).items[0].status, 'accepted');
  const tombstone = { recordId: 'alpha:base', source: 'alpha', revokedAt: '2026-12-17T10:00:00Z', reason: 'synthetic dependency test' };
  consumer.import(alphaProducer.bundle([], [tombstone]), auth('beta-app'));
  assert.deepEqual(consumer.query({ query: '升序', topK: 5, threshold: 0 }, auth('beta-app')).items, []);
  assert.equal(consumer.export({ scope: 'public' }, auth('beta-app')).bundle.records.length, 0);
});

test('预测与实证保持分离，observed 需注入验证器，合成回执不升格', () => {
  const producer = makeProducer('alpha');
  const rejectedConsumer = makeConsumer('alpha', 'alpha-app');
  const observed = producer.publish(createRecord('alpha', 'observed'));
  observed.record.observations = [{ kind: 'observed', routeId: 'r1', criterionId: 'c', after: '[2,10]', outcome: 'pass', receipt: { executor: 'fixture', evidenceRef: 'synthetic-receipt-pretending-real', at: '2026-12-17T10:00:00Z' } }];
  assert.equal(rejectedConsumer.import(producer.bundle([observed]), auth('alpha-app')).items[0].code, 'invalid_evidence');
  const verifiedConsumer = makeConsumer('alpha', 'alpha-app', { verifyObserved: (observation) => observation.receipt.evidenceRef === 'operator-verified' });
  observed.record.observations[0].receipt.evidenceRef = 'operator-verified';
  assert.equal(verifiedConsumer.import(producer.bundle([observed]), auth('alpha-app')).items[0].status, 'accepted');
  const synthetic = producer.publish(createRecord('alpha', 'synthetic'));
  assert.equal(verifiedConsumer.import(producer.bundle([synthetic]), auth('alpha-app')).items[0].status, 'accepted');
  const imported = verifiedConsumer.version({ id: 'alpha:synthetic' }, auth('alpha-app')).record.record;
  assert.equal(imported.predictions[0].kind, 'prediction');
  assert.equal(imported.observations.every((item) => item.kind === 'synthetic'), true);
});

test('独立生产者产物可由示范客户端导入导出，且导出物可由独立消费者再导入', () => {
  const producer = makeProducer('demo');
  const client = createClient({ source: 'demo', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true });
  const entry = producer.publish(createRecord('demo', 'sort'));
  assert.equal(client.import(producer.bundle([entry])).ok, true);
  const exported = client.export({ scope: 'public' });
  assert.equal(exported.ok, true);
  const consumer = makeConsumer('beta', 'beta-app');
  const received = consumer.import(exported.bundle, auth('beta-app'));
  assert.equal(received.items[0].status, 'accepted');
  assert.equal(consumer.version({ id: 'demo:sort' }, auth('beta-app')).record.record.goal, entry.record.goal);
});

test('示范客户端接收获授权的外来源记录，保留原始来源并可按来源检索', () => {
  const producer = makeProducer('beta');
  const client = createClient({ source: 'alpha', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true });
  const foreign = producer.publish(createRecord('beta', 'sort'));
  const result = client.import(producer.bundle([foreign]));
  assert.equal(result.ok, true);
  assert.equal(result.results[0].status, 'accepted');
  assert.deepEqual(client.version({ id: 'beta:sort' }).entry, foreign);
  const hits = client.query({ query: '升序', filters: { source: 'beta' } });
  assert.equal(hits.ok, true);
  assert.ok(hits.items.some((item) => item.id === 'beta:sort' && item.source === 'beta'));
});
