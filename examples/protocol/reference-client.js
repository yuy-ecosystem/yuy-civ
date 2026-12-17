'use strict';

const { isDeepStrictEqual: equal } = require('node:util');
const { randomUUID } = require('node:crypto');
const recordSchema = require('../../schemas/process-record.schema.json');
const bundleSchema = require('../../schemas/process-bundle.schema.json');

const fail = code => ({ ok: false, error: { code } });
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const text = x => typeof x === 'string' && /\S/u.test(x);
const keys = (x, names) => object(x) && Object.keys(x).every(k => names.includes(k));
const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

// 只解释随例附带的两个固定模式所用的关键字，不加载外部模式。
function valid(s, x) {
  if (s.$ref === 'process-record.schema.json') return valid(recordSchema, x);
  if (s.$ref) return valid(recordSchema.$defs[s.$ref.split('/').pop()], x);
  if ('const' in s) return x === s.const;
  if (s.enum) return s.enum.includes(x);
  const types = Array.isArray(s.type) ? s.type : [s.type];
  if (x === null) return types.includes('null');
  const type = types.find(t => t === 'object' ? object(x) : t === 'array' ? Array.isArray(x) :
    t === 'string' ? typeof x === 'string' : t === 'integer' ? Number.isInteger(x) :
    t === 'number' ? typeof x === 'number' && Number.isFinite(x) : false);
  if (!type) return false;
  switch (type) {
    case 'object':
      return (s.additionalProperties !== false || keys(x, Object.keys(s.properties || {}))) &&
        (s.required || []).every(k => Object.hasOwn(x, k)) &&
        Object.entries(x).every(([k, v]) => !s.properties?.[k] || valid(s.properties[k], v));
    case 'array':
      return x.length >= (s.minItems || 0) && x.every(v => valid(s.items, v));
    case 'string':
      return (!s.pattern || new RegExp(s.pattern, 'u').test(x)) &&
        (!s.format || (Number.isFinite(Date.parse(x)) &&
          /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/u.test(x) &&
          new Date(x).toISOString() === x.slice(0, 19) + '.000Z'));
    case 'integer':
    case 'number':
      return x >= (s.minimum ?? -Infinity) && x <= (s.maximum ?? Infinity);
    default: return false;
  }
}

function header(x, schema) {
  if (x?.format !== schema.properties.format.const) return 'unknown_format';
  if (x.schemaVersion !== schema.properties.schemaVersion.const) return 'unsupported_version';
  if (!valid(schema, x)) return 'invalid_request';
}

// 一个实例只服务一个已认证来源和一个授权范围。身份由调用端绑定。
function createClient({ source, scope, licenses = [], authorize = () => false,
  verify = () => false } = {}) {
  const versions = new Map();
  const removed = new Map();
  const allowed = new Set(licenses);
  const owns = id => text(source) && !source.includes(':') && text(id) &&
    id.startsWith(source + ':') && text(id.slice(source.length + 1));
  const history = id => versions.get(id) ?? [];
  const latest = id => history(id).at(-1);
  const ordered = [];
  const blocked = new Set();

  // 依赖指向确切版本。已撤回资产及其依赖者都不再转发。
  function withdraw(t) {
    if (!removed.has(t.recordId)) removed.set(t.recordId, structuredClone(t));
    blocked.add(t.recordId);
    let changed;
    do {
      changed = false;
      for (const [id, list] of versions) {
        if (!blocked.has(id) && list.some(r => r.dependencies.some(d => blocked.has(d.id)))) {
          blocked.add(id);
          changed = true;
        }
      }
    } while (changed);
    return removed.get(t.recordId);
  }

  function append(entry) {
    const error = header(entry, recordSchema);
    if (error) return error;
    const r = entry.record;
    // Imported records keep their origin namespace. The local namespace is only
    // used when this client creates records or attributes a new feedback event.
    if (!text(r.source) || r.source.includes(':') || !r.id.startsWith(r.source + ':') ||
        !text(r.id.slice(r.source.length + 1)) || r.scope !== scope) return 'forbidden';
    if (blocked.has(r.id)) return 'revoked';
    if (!allowed.has(r.license)) return 'license_denied';
    const list = history(r.id);
    const old = list[r.version - 1];
    if (old) return equal(old, r) ? 'duplicate' : 'conflict';
    if (r.version !== list.length + 1 || r.parent !== (list.length || null) ||
        r.compatibleWith.some(v => v >= r.version)) return 'conflict';
    if (r.dependencies.some(d => d.id === r.id || blocked.has(d.id) ||
        !history(d.id)[d.version - 1])) return 'dependency_missing';
    if (r.feedback.some(event => !text(event.source) || event.source.includes(':'))) return 'forbidden';
    const routes = new Set(r.routes.map(a => a.id));
    const criteria = new Set(r.criteria.map(c => c.id));
    if (routes.size !== r.routes.length || criteria.size !== r.criteria.length ||
        [...r.predictions, ...r.feedback].some(e => !routes.has(e.routeId))) return 'invalid_request';
    for (const o of r.observations) {
      if (!routes.has(o.routeId) || !criteria.has(o.criterionId)) return 'invalid_evidence';
      if (o.kind === 'observed') {
        try {
          if (verify(structuredClone(o), structuredClone(r)) !== true) return 'invalid_evidence';
        } catch { return 'invalid_evidence'; }
      }
    }
    list.push(structuredClone(r));
    versions.set(r.id, list);
    ordered.push(list.at(-1));
    return 'accepted';
  }

  const wrap = record => ({ format: 'yuy-process', schemaVersion: '0.1.0', record });
  const invalid = () => fail('invalid_request');
  const methods = {
    import(b) {
      const error = header(b, bundleSchema);
      if (error) return fail(error);
      // Check external identities out of band before applying any tombstone or
      // record. Bundle fields identify the claimed origin, never authorize it.
      const authorizedClaim = (origin, originScope, kind) => {
        try { return authorize('import', origin, originScope, { kind }) === true; }
        catch { return false; }
      };
      if (b.tombstones.some(t => !text(t.source) || t.source.includes(':') ||
          !t.recordId.startsWith(t.source + ':') || !text(t.recordId.slice(t.source.length + 1)) ||
          !authorizedClaim(t.source, scope, 'origin'))) return fail('forbidden');
      if (b.records.some(entry => !authorizedClaim(entry.record.source, entry.record.scope, 'origin') ||
          entry.record.feedback.some(event => event.source !== source &&
            !authorizedClaim(event.source, entry.record.scope, 'provenance')))) return fail('forbidden');
      b.tombstones.forEach(withdraw);
      const results = b.records.map((entry, index) => {
        const code = append(entry);
        if (['accepted', 'duplicate'].includes(code)) return { index, status: code };
        return { index, status: code === 'conflict' ? code : 'rejected', error: { code } };
      });
      return { ...(results.some(i => i.error) ? fail('partial_failure') : { ok: true }), results };
    },
    export(p) {
      if (!keys(p, ['scope'])) return invalid();
      if (p.scope !== scope) return fail('forbidden');
      return { ok: true, bundle: { format: 'yuy-process-bundle', schemaVersion: '0.1.0',
        bundleId: randomUUID(), createdAt: now(), tombstones: [...removed.values()],
        records: ordered.filter(r => !blocked.has(r.id)).map(wrap) } };
    },
    query(p) {
      if (!keys(p, ['query', 'filters', 'topK', 'threshold'])) return invalid();
      const { query, filters = {}, topK = 5, threshold = 0 } = p;
      if (!text(query) || !Number.isSafeInteger(topK) || topK < 1 || topK > 100 ||
          !Number.isFinite(threshold) || threshold < 0 || threshold > 1 ||
          !keys(filters, ['id', 'source', 'domain', 'license', 'tags']) ||
          !Object.entries(filters).every(([k, v]) => k === 'tags'
            ? Array.isArray(v) && v.every(text) : text(v))) return invalid();
      const terms = [...new Set(query.trim().toLowerCase().split(/\s+/u))];
      const items = [];
      for (const id of versions.keys()) {
        const r = latest(id);
        if (blocked.has(id) || !Object.entries(filters).every(([k, v]) =>
          k === 'tags' ? v.every(tag => r.tags.includes(tag)) : r[k] === v)) continue;
        const fields = ['goal', 'domain', 'tags'];
        const matches = (key, term) => [r[key]].flat().some(s => s.toLowerCase().includes(term));
        const score = terms.filter(t => fields.some(k => matches(k, t))).length / terms.length;
        if (score > 0 && score >= threshold) items.push({ id, version: r.version, score,
          source: r.source, author: r.author, license: r.license, goal: r.goal,
          matchedFields: fields.filter(k => terms.some(t => matches(k, t))) });
      }
      items.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
      return { ok: true, items: items.slice(0, topK), applied: { query, filters, topK, threshold } };
    },
    version(p) {
      if (!keys(p, ['id', 'version']) || !text(p.id) ||
          ('version' in p && !valid(recordSchema.$defs.record.properties.version, p.version))) return invalid();
      if (blocked.has(p.id)) return fail('revoked');
      const r = p.version ? history(p.id)[p.version - 1] : latest(p.id);
      return r ? { ok: true, entry: wrap(r) } : fail('not_found');
    },
    feedback(p) {
      if (!keys(p, ['id', 'base', 'event']) || !text(p.id) ||
          !valid(recordSchema.$defs.event, p.event)) return invalid();
      if (blocked.has(p.id)) return fail('revoked');
      const r = latest(p.id);
      if (!r) return fail('not_found');
      if (p.event.source !== source) return fail('forbidden');
      if (p.base !== r.version) return fail('conflict');
      const next = { ...r, version: r.version + 1, parent: r.version, createdAt: now(),
        compatibleWith: [r.version], change: p.event.kind, feedback: [...r.feedback, p.event] };
      const code = append(wrap(next));
      return code === 'accepted' ? { ok: true, version: next.version } : fail(code);
    },
    revoke(p) {
      if (!keys(p, ['id', 'reason']) || !text(p.id) || !text(p.reason)) return invalid();
      if (!owns(p.id)) return fail('forbidden');
      if (!latest(p.id) && !removed.has(p.id)) return fail('not_found');
      return { ok: true, tombstone: withdraw({ recordId: p.id, source, reason: p.reason, revokedAt: now() }) };
    }
  };

  return Object.fromEntries(Object.entries(methods).map(([name, fn]) => [name, request => {
    try {
      if (!['personal', 'public'].includes(scope) || !text(source) ||
          authorize(name, source, scope, { kind: 'caller' }) !== true) return fail('forbidden');
    } catch { return fail('forbidden'); }
    return structuredClone(fn(request));
  }]));
}

module.exports = { createClient, valid };

if (require.main === module) {
  const client = createClient({ source: 'demo', scope: 'public', licenses: ['CC0-1.0'], authorize: () => true });
  const result = client.import(require('./synthetic-bundle.json'));
  const hits = client.query({ query: '升序', filters: { domain: '排序' }, topK: 1, threshold: 1 });
  console.log(JSON.stringify({ result, hits }, null, 2));
  if (!result.ok || hits.items?.length !== 1) process.exitCode = 1;
}
