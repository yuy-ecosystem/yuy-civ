'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createClient, valid } = require('../examples/protocol/reference-client');
const schema = require('../schemas/process-record.schema.json');
const record = JSON.parse(fs.readFileSync(path.join(__dirname, '../examples/b003/record.json'), 'utf8'));
const caseStudy = fs.readFileSync(path.join(__dirname, '../docs/b003/case-study.md'), 'utf8');
const origin = 'yuy-data-engine-b003-case-study';
const evidenceRefs = new Set(record.record.observations.map(observation => observation.receipt.evidenceRef));

function bundle(entry = record) {
  return {
    format: 'yuy-process-bundle',
    schemaVersion: '0.1.0',
    bundleId: 'local-b003-import-readback',
    createdAt: '2026-12-17T00:00:00Z',
    records: [entry],
    tombstones: []
  };
}

// These callbacks model a narrow local fixture policy. They are not credentials,
// a real source authorization, or independent verification of retrospective claims.
function localFixtureClient({ allowOrigin = true } = {}) {
  return createClient({
    source: 'local-b003-fixture',
    scope: 'public',
    licenses: ['Apache-2.0'],
    authorize: (operation, claimedSource, scope, context) => {
      if (context?.kind === 'caller') return ['import', 'version', 'export'].includes(operation) &&
        claimedSource === 'local-b003-fixture';
      if (operation !== 'import' || scope !== 'public') return false;
      if (context?.kind === 'origin') return claimedSource === origin && allowOrigin;
      return context?.kind === 'provenance' && claimedSource === 'case-study-review';
    },
    verify: observation => observation.kind === 'observed' &&
      evidenceRefs.has(observation.receipt?.evidenceRef) &&
      caseStudy.includes('## What the record shows') &&
      caseStudy.includes('## Keep failures and review visible')
  });
}

test('B003 retrospective is schema-valid and keeps evidence limits explicit', () => {
  assert.equal(valid(schema, record), true);
  assert.equal(record.format, 'yuy-process');
  assert.notEqual(record.format, 'yuy-process-bundle');
  const r = record.record;
  assert.equal(r.observations.some(o => o.outcome === 'partial'), true);
  assert.match(r.observations[1].after, /未复核/);
  assert.match(r.observations[2].after, /没有对照组/);
  assert.equal(r.license, 'Apache-2.0');
  assert.equal(r.id, `${r.source}:chamfer-default`);
  assert.equal(r.observations.every(o => o.receipt.evidenceRef.includes('../../docs/b003/case-study.md#')), true);
  assert.equal(r.dimensions.reliability.value, 0);
});

test('B003 envelope imports into the local reference client and reads back unchanged', () => {
  const c = localFixtureClient();
  const wrapped = bundle();
  assert.equal(wrapped.format, 'yuy-process-bundle');
  assert.deepEqual(c.import(wrapped), { ok: true, results: [{ index: 0, status: 'accepted' }] });
  assert.deepEqual(c.version({ id: record.record.id }), {
    ok: true,
    entry: { format: 'yuy-process', schemaVersion: '0.1.0', record: record.record }
  });
  assert.deepEqual(c.export({ scope: 'public' }).bundle.records, [record]);
});

test('local B003 import rejects unauthorized and tampered samples without storing them', () => {
  const unauthorized = localFixtureClient({ allowOrigin: false });
  assert.equal(unauthorized.import(bundle()).error.code, 'forbidden');
  assert.equal(unauthorized.version({ id: record.record.id }).error.code, 'not_found');

  const tampered = structuredClone(record);
  tampered.record.observations[0].receipt.evidenceRef = '../../docs/b003/not-a-case-section.md#invented';
  const guarded = localFixtureClient();
  assert.equal(guarded.import(bundle(tampered)).results[0].error.code, 'invalid_evidence');
  assert.equal(guarded.version({ id: record.record.id }).error.code, 'not_found');
});

test('B003 package allowlist contains case, example, and image files', () => {
  const pkg = require('../package.json');
  for (const file of ['docs/b003/case-study.md', 'docs/b003/shop.jpg', 'docs/b003/detail.jpg',
    'examples/b003/README.md', 'examples/b003/record.json', 'test/b003.test.js']) {
    assert.ok(pkg.files.includes(file), file);
  }
  assert.ok(fs.existsSync(path.join(__dirname, '../docs/b003/shop.jpg')));
  assert.ok(fs.existsSync(path.join(__dirname, '../docs/b003/detail.jpg')));
  const args = ['pack', '--dry-run', '--ignore-scripts', '--json'];
  const output = process.platform === 'win32'
    ? execFileSync('cmd.exe', ['/d', '/c', 'npm.cmd', ...args], { cwd: path.join(__dirname, '..') })
    : execFileSync('npm', args, { cwd: path.join(__dirname, '..') });
  const [pack] = JSON.parse(output);
  const files = new Set(pack.files.map(file => file.path));
  for (const file of ['docs/b003/case-study.md', 'docs/b003/shop.jpg', 'docs/b003/detail.jpg',
    'examples/b003/README.md', 'examples/b003/record.json', 'test/b003.test.js']) {
    assert.ok(files.has(file), `not in npm package: ${file}`);
  }
});
