'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { isDeepStrictEqual: equal } = require('node:util');
const { createProducer } = require('../interop/producer');
const fixture = require('./revision.json');

const source = 'scene-studio';
const producer = createProducer({ source, author: 'synthetic-workshop', license: 'CC0-1.0' });
const at = '2026-12-17T00:00:00Z';
const action = (tool, input, rationale) => ({ tool, input, rationale });

// 只在公开合成底稿上执行本地已有操作。永远不执行导入的工具名或文本。
function attempt(before, routeId, targetId) {
  assert.ok(['by-type', 'by-id'].includes(routeId));
  const draft = structuredClone(before);
  for (const item of draft.items) {
    if (routeId === 'by-type' ? item.type === 'window' : item.id === targetId) item.panes = 4;
  }
  const after = JSON.stringify(draft);
  const readback = JSON.parse(after);
  const changed = readback.items.filter((item, i) => !equal(item, before.items[i])).map(item => item.id);
  return { after, readback, changed };
}

function buildBundle(targetId) {
  const { before, frameRefs } = fixture;
  const routes = [
    { id: 'by-type', applicability: '整批换窗，仅在副本上试验', actions: [
      action('select-type', 'window', '从全景定位同类窗，检验是否误选'),
      action('set-panes', '4', '试排四格')
    ] },
    { id: 'by-id', applicability: '近景对应唯一主窗，邻窗须保留', actions: [
      action('select-id', targetId, '从原底稿重新定位近景主窗，排除邻窗'),
      action('set-panes', '4', '仅改选中项并读回整份底稿')
    ] }
  ];
  const predictions = routes.map(route => ({ kind: 'prediction', routeId: route.id,
    predictor: 'synthetic-plan', state: '预期主窗四格，邻窗仍为两格', at }));
  // 每次均从未污染的底稿起步，失败的副本不会成为修订的输入。
  const trials = routes.map(({ id }) => attempt(before, id, targetId));
  const observations = routes.map(({ id }, i) => {
    const { after, readback } = trials[i];
    return { kind: 'synthetic', routeId: id, criterionId: 'only-main', after,
      outcome: equal(readback, fixture.after) ? 'pass' : 'fail',
      receipt: { executor: 'synthetic-json-roundtrip', at,
        evidenceRef: 'sha256:' + createHash('sha256').update(after).digest('hex') } };
  });
  assert.deepEqual(observations.map(item => item.outcome), ['fail', 'pass']);
  const touchedNeighbor = trial => trial.changed.some(id => id !== targetId);
  assert.ok(touchedNeighbor(trials[0]));
  const unmeasured = { value: 0, source: '未测，0 仅为模式要求的占位' };
  const entry = producer.publish({
    id: 'window-revision', version: 1, parent: null, compatibleWith: [], createdAt: at,
    change: '合成试改失败后，在原底稿上改用唯一标识', scope: 'public',
    domain: '场景创作', tags: ['合成', '主窗', '局部修订'],
    goal: '把主窗改成四格，保持邻窗和其余底稿不变',
    constraints: ['只编辑 ' + targetId, '全景核对两窗，近景定位主窗', '只读回合成数据，不评价画面'],
    before: JSON.stringify({ scene: before, frames: [
      { view: '全景', ref: frameRefs[0], ids: before.items.map(item => item.id) },
      { view: '近景', ref: frameRefs[1], ids: [targetId] }
    ] }),
    routes, predictions, observations,
    criteria: [{ id: 'only-main', description: '读回整份场景须等于仅主窗改成四格的预期底稿',
      source: 'revision.json#after' }],
    feedback: [
      { kind: 'failure', routeId: 'by-type', scope: '合成双窗', note: '按类型选取误改了邻窗', source, at },
      { kind: 'correct', routeId: 'by-id', scope: '合成双窗', note: '舍弃失败副本，按唯一标识修订', source, at }
    ],
    dimensions: {
      reliability: { value: observations.filter(o => o.outcome === 'pass').length / observations.length,
        source: '合成底稿两条路线中通过整景比对的比例' },
      novelty: unmeasured, userAcceptance: unmeasured, freshness: unmeasured,
      risk: { value: Number(touchedNeighbor(trials[0])), source: '按类型试改出现越界为 1，否则为 0' },
      avoidance: { value: Number(!touchedNeighbor(trials[1])), source: '按标识修订保住邻窗为 1，否则为 0' }
    },
    dependencies: []
  });
  return producer.bundle([entry]);
}

// 接收端先用自己的公开夹具复算，再将通过的路线用于次序不同的副本。
function reuse(record) {
  const local = buildBundle(fixture.targetId).records[0].record;
  assert.deepEqual(record, local);
  const selected = record.observations.find(o => o.outcome === 'pass').routeId;
  const before = structuredClone(fixture.before);
  before.items.reverse();
  const { readback, changed } = attempt(before, selected, fixture.targetId);
  assert.deepEqual(changed, [fixture.targetId]);
  assert.deepEqual(readback.items, fixture.after.items.toReversed());
  return { selected, before, readback, changed };
}

module.exports = { buildBundle, reuse };
