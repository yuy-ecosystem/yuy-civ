'use strict';

const assert = require('node:assert/strict');
const { createProducer } = require('./producer');
const { createConsumer } = require('./consumer');
const { createClient } = require('../protocol/reference-client');
const fixture = require('../protocol/synthetic-bundle.json');

const license = 'CC0-1.0';
const producer = createProducer({ source: 'alpha', author: 'alpha-example', license });
const auth = { caller: 'beta-example' };
const consumer = createConsumer({
  identity: { source: 'beta', caller: auth.caller },
  allowedScopes: ['public'], allowedLicenses: [license], allowedSources: ['alpha']
});
const origin = createClient({
  source: 'alpha', scope: 'public', licenses: [license],
  authorize: (_, source) => ['alpha', 'beta'].includes(source)
});

// 示例中的三个反馈事件均由合成发布方提供。
const record = structuredClone(fixture.records[0].record);
record.id = 'alpha:sort';
for (const event of record.feedback) event.source = 'alpha';
const entry = producer.publish(record);
const dependent = structuredClone(entry);
dependent.record.id = 'alpha:repeat';
dependent.record.goal = '复用数值排序路线';
dependent.record.dependencies = [{ id: record.id, version: 1 }];
const retry = producer.bundle([dependent]);
const search = () => consumer.query({ query: '升序', filters: { source: 'alpha' } }, auth);

// 依赖未到时应能安全查询。补齐后可原样重试。
const missing = consumer.import(retry, auth);
assert.equal(missing.items[0].code, 'dependency_missing');
assert.deepEqual(search().items, []);
assert.equal(origin.import(producer.bundle([entry])).ok, true);
const initial = origin.export({ scope: 'public' }).bundle;
const imported = consumer.import(initial, auth);
assert.equal(imported.items[0].status, 'accepted');
const query = search();
assert.equal(query.items[0].id, record.id);
assert.equal(consumer.import(retry, auth).items[0].status, 'accepted');

// 消费方只能给自己的反馈署名。新版本回传时保留原作者。
const event = { ...record.feedback.at(-1), at: '2026-12-17T10:00:00Z' };
const feedback = () => consumer.feedback({ id: record.id, base: 1, event }, auth);
assert.equal(feedback().error.code, 'forbidden');
event.source = 'beta';
assert.equal(feedback().ok, true);
assert.equal(origin.import(consumer.export({ scope: 'public' }, auth).bundle).ok, true);
const updated = origin.version({ id: record.id }).entry.record;
assert.equal(updated.version, 2);
assert.equal(updated.source, 'alpha');
assert.equal(updated.feedback.at(-1).source, 'beta');

// 只有原来源能够撤回。接收方停止提供该记录和依赖项，拒绝旧包重放。
const withdrawal = { id: record.id, reason: '合成撤回演练' };
assert.equal(consumer.revoke(withdrawal, auth).error.code, 'forbidden');
assert.equal(origin.revoke(withdrawal).ok, true);
assert.equal(consumer.import(origin.export({ scope: 'public' }).bundle, auth).ok, true);
assert.deepEqual(search().items, []);
const exported = consumer.export({ scope: 'public' }, auth).bundle;
assert.equal(exported.records.length, 0);
assert.equal(exported.tombstones[0].recordId, record.id);
const replay = consumer.import(initial, auth).items[0].code;
assert.equal(replay, 'revoked');
console.log(JSON.stringify({ imported, query, version: updated.version,
  feedbackSource: updated.feedback.at(-1).source, replay, remaining: exported.records.length }, null, 2));
