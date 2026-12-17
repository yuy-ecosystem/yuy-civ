'use strict';

const fixture = require('./revision.json');
const { checkRevision, readRevision } = require('./revision');
const { buildBundle, reuse } = require('./process');
const { createClient } = require('../protocol/reference-client');

const license = 'CC0-1.0';

function createLocalClient(source, allowImport = true) {
  return createClient({ source, scope: 'public', licenses: [license],
    authorize: (_operation, origin, _scope, context) => {
      if (context?.kind === 'origin' || context?.kind === 'provenance') {
        return allowImport && ['scene-studio', 'scene-peer'].includes(origin);
      }
      return origin === source;
    } });
}

function run(input) {
  // 仅复用已核验的固定标识，后续读回全部来自公开合成底稿。
  const checks = checkRevision(input === undefined ? fixture : input);
  const bundle = buildBundle(checks.targetId);
  const owner = createLocalClient('scene-studio');
  const peer = createLocalClient('scene-peer');
  const importedAtOwner = owner.import(bundle);
  if (!importedAtOwner.ok) throw new Error('导入合成记录失败');

  const initial = owner.export({ scope: 'public' }).bundle;
  const denied = createLocalClient('scene-peer', false);
  const unauthorized = denied.import(initial);
  const query = { query: '主窗', filters: { domain: '场景创作', source: 'scene-studio' }, threshold: 1 };
  if (unauthorized.error?.code !== 'forbidden' || denied.query(query).items.length !== 0) {
    throw new Error('未授权导入未被拦截');
  }
  const importedAtPeer = peer.import(initial);
  if (!importedAtPeer.ok || importedAtPeer.results[0].status !== 'accepted') throw new Error('接收端导入合成记录失败');
  const [hit] = peer.query(query).items;
  const received = peer.version({ id: hit.id, version: hit.version });
  if (!received.ok) throw new Error('接收端读回合成记录失败');
  const replay = reuse(received.entry.record);

  const event = { kind: 'demonstrate', routeId: replay.selected, scope: '合成双窗',
    note: '接收端在次序不同的本地副本上复算通过',
    at: new Date().toISOString().slice(0, 19) + 'Z', source: 'scene-peer' };
  const feedback = peer.feedback({ id: received.entry.record.id, base: 1, event });
  if (!feedback.ok) throw new Error('追加合成反馈失败');
  const returned = owner.import(peer.export({ scope: 'public' }).bundle);
  if (!returned.ok) throw new Error('导回合成反馈失败');
  const updated = owner.version({ id: 'scene-studio:window-revision' });
  if (!updated.ok || updated.entry.record.version !== 2) throw new Error('合成版本读回失败');
  const original = owner.version({ id: hit.id, version: hit.version });
  if (original.entry.record.feedback.length !== 2 || updated.entry.record.feedback.at(-1).source !== 'scene-peer') {
    throw new Error('反馈历史或署名不一致');
  }

  const withdrawal = owner.revoke({ id: updated.entry.record.id, reason: '合成撤回演练' });
  if (!withdrawal.ok) throw new Error('合成撤回失败');
  const withdrawn = owner.export({ scope: 'public' }).bundle;
  const receivedWithdrawal = peer.import(withdrawn);
  const staleImport = peer.import(initial);
  const withdrawalChecks = {
    foreign: peer.revoke({ id: updated.entry.record.id, reason: '未授权撤回' }).error.code,
    read: peer.version({ id: updated.entry.record.id }).error.code,
    staleImport: staleImport.results?.[0]?.error?.code ?? staleImport.error?.code,
    remaining: peer.export({ scope: 'public' }).bundle.records.length,
    tombstone: receivedWithdrawal.ok ? withdrawn.tombstones[0] : null
  };
  if (withdrawalChecks.foreign !== 'forbidden' || withdrawalChecks.read !== 'revoked' ||
      withdrawalChecks.staleImport !== 'revoked' || withdrawalChecks.remaining !== 0 ||
      !withdrawalChecks.tombstone || peer.query(query).items.length !== 0) throw new Error('合成撤回检查失败');

  return { synthetic: true, input: input === undefined ? 'builtin' : 'local', checks, updated: updated.entry,
    unauthorized: unauthorized.error.code, imported: importedAtPeer.results[0].status, replay, withdrawal: withdrawalChecks };
}

function outputFor(input, exportCiv) {
  const result = run(input);
  // 即使提供本地文件，也只输出内置的公开合成信封。
  return exportCiv ? structuredClone(fixture) : result;
}

function main(args) {
  const flags = args.filter(value => value.startsWith('--'));
  if (flags.some(flag => flag !== '--export-civ') || flags.length > 1) {
    throw new Error('用法：node examples/scene/run.js [可选本地 JSON] [--export-civ]');
  }
  const files = args.filter(value => !value.startsWith('--'));
  if (files.length > 1) throw new Error('只能提供一个本地 JSON 文件');

  const result = outputFor(files.length ? readRevision(files[0]) : undefined, flags.includes('--export-civ'));
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch {
    process.stderr.write('场景示例未通过，请检查本地 JSON 与示例约定。\n');
    process.exitCode = 1;
  }
}

module.exports = { run, outputFor };
