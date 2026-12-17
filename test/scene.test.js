'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync, execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { resolve } = require('node:path');
const { valid, createClient } = require('../examples/protocol/reference-client');
const schema = require('../schemas/process-record.schema.json');
const { checkRevision } = require('../examples/scene/revision');
const { buildBundle, reuse } = require('../examples/scene/process');
const { run, outputFor } = require('../examples/scene/run');
const fixture = require('../examples/scene/revision.json');

const cwd = resolve(__dirname, '..');
const cli = (...args) => spawnSync(process.execPath, ['examples/scene/run.js', ...args],
  { cwd, encoding: 'utf8' });

test('独立入口导出可校验的合成过程，失败与修订均能从读回值复核', () => {
  const result = cli();
  assert.equal(result.status, 0, result.stderr);
  const { synthetic, input, updated } = JSON.parse(result.stdout);
  assert.equal(synthetic, true);
  assert.equal(input, 'builtin');
  assert.ok(valid(schema, updated));
  const record = updated.record;
  const { scene, frames } = JSON.parse(record.before);
  assert.deepEqual(scene, fixture.before);
  assert.deepEqual(frames.map(frame => frame.ref), fixture.frameRefs);
  assert.deepEqual(frames.map(frame => frame.ids), [['window-main', 'window-side'], ['window-main']]);
  assert.deepEqual(record.predictions.map(p => p.kind), ['prediction', 'prediction']);
  assert.deepEqual(record.observations.map(o => [o.routeId, o.kind, o.outcome]),
    [['by-type', 'synthetic', 'fail'], ['by-id', 'synthetic', 'pass']]);
  for (const { after, receipt } of record.observations) {
    assert.equal(receipt.evidenceRef, 'sha256:' + createHash('sha256').update(after).digest('hex'));
  }
  const [failed, revised] = record.observations.map(o => JSON.parse(o.after));
  assert.deepEqual(failed.items.map(item => item.panes), [4, 4]);
  assert.deepEqual(revised, fixture.after);
  assert.deepEqual(revised.items[1], scene.items[1]);
  assert.deepEqual(Object.keys(record.dimensions).sort(),
    ['avoidance', 'freshness', 'novelty', 'reliability', 'risk', 'userAcceptance']);
  assert.match(record.dimensions.userAcceptance.source, /未测/);
  assert.equal(record.dimensions.reliability.value, 0.5);
});

test('按授权检索后复用，接收方署名反馈，原来源撤回后拒绝读回和重放', () => {
  const { unauthorized, imported, replay, updated, withdrawal } = run();
  assert.equal(unauthorized, 'forbidden');
  assert.equal(imported, 'accepted');
  assert.equal(replay.selected, 'by-id');
  assert.deepEqual(replay.changed, ['window-main']);
  assert.deepEqual(replay.before.items, fixture.before.items.toReversed());
  assert.deepEqual(replay.readback.items, fixture.after.items.toReversed());
  const { source, author, version, parent, feedback } = updated.record;
  assert.deepEqual([source, author, version, parent], ['scene-studio', 'synthetic-workshop', 2, 1]);
  assert.deepEqual(feedback.map(e => [e.kind, e.routeId, e.source]), [
    ['failure', 'by-type', source], ['correct', 'by-id', source], ['demonstrate', 'by-id', 'scene-peer']
  ]);
  assert.equal(withdrawal.foreign, 'forbidden');
  assert.equal(withdrawal.read, 'revoked');
  assert.equal(withdrawal.staleImport, 'revoked');
  assert.equal(withdrawal.remaining, 0);
  assert.equal(withdrawal.tombstone.recordId, updated.record.id);
});

test('伪造实际观察或改写合成结论均不能直接复用', () => {
  const bundle = buildBundle(fixture.targetId);
  const record = bundle.records[0].record;
  record.observations[0].kind = 'observed';
  const receiver = createClient({ source: 'scene-peer', scope: 'public', licenses: ['CC0-1.0'],
    authorize: (_, source) => ['scene-studio', 'scene-peer'].includes(source) });
  assert.equal(receiver.import(bundle).results[0].error.code, 'invalid_evidence');
  record.observations[0].kind = 'synthetic';
  record.observations[0].outcome = 'pass';
  assert.throws(() => reuse(record));
});

test('本地文件入口可用，场景文本、原始帧引用和身份声明不进入输出', () => {
  const child = cli('examples/scene/revision.json');
  assert.equal(child.status, 0, child.stderr);
  assert.equal(JSON.parse(child.stdout).input, 'local');
  const local = structuredClone(fixture);
  local.frameRefs = ['private-wide', 'private-close'];
  for (const scene of [local.before, local.after]) {
    scene.source = 'private-author';
    scene.items[1].id = 'private-neighbor';
    scene.items[0].memo = 'private-note';
    scene.objects = scene.items.toReversed();
    delete scene.items;
  }
  local.after.objects[1].panes = 932781;
  const copy = structuredClone(local);
  const output = run(local);
  assert.equal(output.checks.targetChanged && output.checks.restUnchanged, true);
  assert.doesNotMatch(JSON.stringify(output), /private-|932781/);
  assert.deepEqual(local, copy);
});

test('可选输出只给出公开合成信封，外部输入仍需校验', () => {
  const local = structuredClone(fixture);
  local.frameRefs = ['private-wide', 'private-close'];
  local.after.items[0].memo = 'private-note';
  assert.deepEqual(outputFor(local, true), fixture);
  local.after.items[1].panes = 9;
  assert.throws(() => outputFor(local, true), /场景修订/);
  for (const args of [[], ['examples/scene/revision.json']]) {
    const child = cli(...args, '--export-civ');
    assert.equal(child.status, 0, child.stderr);
    assert.deepEqual(JSON.parse(child.stdout), fixture);
  }
  assert.equal(cli('package.json', '--export-civ').status, 1);
});

test('拒绝改邻项、环境或顺序，缺失与重复标识，无变化，错版，伪造授权及无效帧', () => {
  const invalid = {
    邻项: x => { x.after.items[1].extra = { a: [1] }; },
    环境: x => { x.before.ground = { y: 0 }; x.after.ground = { y: 1 }; },
    顺序: x => x.after.items.reverse(),
    缺邻项: x => { x.before.items.pop(); x.after.items.pop(); },
    删目标: x => x.after.items.shift(),
    改目标: x => { x.targetId = 'window-side'; },
    目标重名: x => { x.before.items[1].id = 'window-main'; },
    邻项重名: x => { for (const s of [x.before, x.after]) s.items.push({ id: 'window-side' }); },
    多处目标: x => { for (const s of [x.before, x.after]) s.parts = [{ id: x.targetId }]; },
    无变化: x => { x.after = x.before; },
    错版: x => { x.version = 2; },
    格式: x => { x.format = 'yuy-process'; },
    信任: x => { x.trusted = true; },
    缺帧: x => x.frameRefs.pop(),
    空帧: x => { x.frameRefs[0] = ' '; },
    同帧: x => { x.frameRefs[1] = x.frameRefs[0]; }
  };
  for (const [name, mutate] of Object.entries(invalid)) {
    const input = structuredClone(fixture);
    mutate(input);
    assert.throws(() => checkRevision(input), /场景修订/, name);
  }
});

test('文件不存在、JSON 损坏或结构不符时非零退出且不回显内容或路径', () => {
  for (const file of ['private-missing.json', 'examples/scene/run.js', 'package.json']) {
    const child = cli(file);
    assert.equal(child.status, 1);
    assert.equal(child.stdout, '');
    assert.match(child.stderr, /场景示例未通过/);
    assert.ok(!child.stderr.includes(file));
    assert.doesNotMatch(child.stderr, /SyntaxError|ENOENT|require|yuy-civ/);
  }
});

test('打包清单含示例、离线依赖、说明和测试，场景目录仅含四份公开文件', () => {
  const args = ['pack', '--dry-run', '--ignore-scripts', '--json'];
  const output = process.platform === 'win32'
    ? execFileSync('cmd.exe', ['/d', '/c', 'npm.cmd', ...args], { cwd })
    : execFileSync('npm', args, { cwd });
  const [pack] = JSON.parse(output);
  const files = pack.files.map(file => file.path);
  assert.deepEqual(files.filter(path => path.startsWith('examples/scene/')).sort(),
    ['process.js', 'revision.js', 'revision.json', 'run.js'].map(name => 'examples/scene/' + name));
  for (const file of ['docs/scene-example.md', 'test/scene.test.js', 'examples/interop/producer.js',
    'examples/protocol/reference-client.js', 'schemas/process-record.schema.json', 'schemas/process-bundle.schema.json']) {
    assert.ok(files.includes(file), file);
  }
});
