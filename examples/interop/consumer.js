'use strict';

const RECORD_SCHEMA = require('../../schemas/process-record.schema.json');
const BUNDLE_SCHEMA = require('../../schemas/process-bundle.schema.json');

const FORMAT = 'yuy-process';
const BUNDLE_FORMAT = 'yuy-process-bundle';
const SCHEMA_VERSION = '0.1.0';

function resultError(code, details) {
  return { ok: false, error: { code, ...(details ? { details } : {}) } };
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function tokenize(value) {
  return new Set(String(value).toLocaleLowerCase().split(/[^\p{L}\p{N}_:-]+/u).filter(Boolean));
}

function schemaValid(schema, value, rootSchema) {
  if (schema.$ref) {
    if (schema.$ref === 'process-record.schema.json') return schemaValid(RECORD_SCHEMA, value, RECORD_SCHEMA);
    const pointer = schema.$ref.replace(/^#\//u, '').split('/');
    let target = rootSchema;
    for (const part of pointer) target = target?.[part.replace(/~1/g, '/').replace(/~0/g, '~')];
    return Boolean(target) && schemaValid(target, value, rootSchema);
  }
  if (Object.hasOwn(schema, 'const') && value !== schema.const) return false;
  if (schema.enum && !schema.enum.includes(value)) return false;
  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  if (types.length && !types.some((type) => type === 'null' ? value === null : type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value) : type === 'array' ? Array.isArray(value) : type === 'integer' ? Number.isSafeInteger(value) : type === 'number' ? typeof value === 'number' && Number.isFinite(value) : type === 'string' ? typeof value === 'string' : false)) return false;
  if (typeof value === 'string') {
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) return false;
    if (schema.format === 'date-time' && (!Number.isFinite(Date.parse(value)) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/u.test(value) || new Date(value).toISOString() !== `${value.slice(0, 19)}.000Z`)) return false;
  }
  if (typeof value === 'number' && (value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity))) return false;
  if (Array.isArray(value)) return value.length >= (schema.minItems || 0) && (!schema.items || value.every((item) => schemaValid(schema.items, item, rootSchema)));
  if (value && typeof value === 'object') {
    if ((schema.required || []).some((key) => !Object.hasOwn(value, key))) return false;
    if (schema.additionalProperties === false && Object.keys(value).some((key) => !Object.hasOwn(schema.properties || {}, key))) return false;
    return Object.entries(value).every(([key, item]) => !schema.properties?.[key] || schemaValid(schema.properties[key], item, rootSchema));
  }
  return true;
}

function validateRecord(wrapper) {
  if (!wrapper || typeof wrapper !== 'object' || Array.isArray(wrapper)) return 'record must be an object';
  if (wrapper.format !== FORMAT) return 'unknown_format';
  if (wrapper.schemaVersion !== SCHEMA_VERSION) return 'unsupported_version';
  return schemaValid(RECORD_SCHEMA, wrapper, RECORD_SCHEMA) ? null : 'invalid_request';
}

function validateBundle(bundle) {
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) return 'invalid_request';
  if (bundle.format !== BUNDLE_FORMAT) return 'unknown_format';
  if (bundle.schemaVersion !== SCHEMA_VERSION) return 'unsupported_version';
  return schemaValid(BUNDLE_SCHEMA, bundle, BUNDLE_SCHEMA) ? null : 'invalid_request';
}

function createConsumer({ identity, allowedScopes = [], allowedLicenses = [], allowedSources = [], verifyObserved = () => false } = {}) {
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const namespace = value => text(value) && !value.includes(':');
  const owns = (source, id) => namespace(source) && text(id) &&
    id.startsWith(source + ':') && text(id.slice(source.length + 1));
  if (!namespace(identity?.source) || !text(identity.caller)) throw new TypeError('identity is required');
  const trusted = source => namespace(source) && (source === identity.source || allowedSources.includes(source));
  const records = new Map();
  const tombstones = new Map();

  function latest(id) {
    const versions = records.get(id);
    if (!versions) return undefined;
    return versions.get(Math.max(...versions.keys()));
  }

  function blockedByRevocation(key, visited = new Set()) {
    if (tombstones.has(key)) return true;
    if (visited.has(key)) return false;
    visited.add(key);
    const history = records.get(key);
    if (!history) return false;
    return [...history.values()].some(wrapped => wrapped.record.dependencies.some((dependency) => {
      const dependencyKey = findRecordKey(dependency.id) || `${wrapped.record.source}|${dependency.id}`;
      return blockedByRevocation(dependencyKey, visited);
    }));
  }

  function permitted(record, operation) {
    return allowedScopes.includes(record.scope) && allowedLicenses.includes(record.license)
      && (record.source === identity.source || allowedSources.includes(record.source))
      && (operation !== 'export' || record.scope === 'public');
  }

  function policyError(record, operation) {
    if (!allowedScopes.includes(record.scope) || (record.source !== identity.source && !allowedSources.includes(record.source)) || (operation === 'export' && record.scope !== 'public')) return 'forbidden';
    if (!allowedLicenses.includes(record.license)) return 'license_denied';
    return null;
  }

  function importBundle(bundle, authContext) {
    if (authContext?.caller !== identity.caller) return resultError('forbidden');
    const bundleError = validateBundle(bundle);
    if (bundleError) return resultError(bundleError);
    // 整包来源在写入前核验，避免部分应用未授权的撤回。
    if (bundle.tombstones.some(t => !trusted(t.source) || !owns(t.source, t.recordId)) ||
        bundle.records.some(({record: r}) => !trusted(r.source) || !owns(r.source, r.id) ||
          r.feedback.some(event => !trusted(event.source)))) return resultError('forbidden');
    const items = [];

    for (const tombstone of bundle.tombstones) {
      const key = `${tombstone.source}|${tombstone.recordId}`;
      if (!tombstones.has(key)) tombstones.set(key, structuredClone(tombstone));
      records.delete(key);
      items.push({ id: tombstone.recordId, source: tombstone.source, status: 'accepted' });
    }
    for (const wrapped of bundle.records) {
      const record = wrapped?.record;
      const id = record?.id;
      const source = record?.source;
      const key = `${source}|${id}`;
      if (blockedByRevocation(key)) { items.push({ id, source, status: 'rejected', code: 'revoked' }); continue; }
      const validation = validateRecord(wrapped);
      if (validation) { items.push({ id, source, status: 'rejected', code: validation }); continue; }
      const denied = policyError(record, 'import');
      if (denied) { items.push({ id, source, status: 'rejected', code: denied }); continue; }
      const verified = structuredClone(wrapped);
      const routes = new Set(record.routes.map(route => route.id));
      const criteria = new Set(record.criteria.map(criterion => criterion.id));
      if (routes.size !== record.routes.length || criteria.size !== record.criteria.length ||
          [...record.feedback, ...record.predictions].some(event => !routes.has(event.routeId))) {
        items.push({ id, source, status: 'rejected', code: 'invalid_request' });
        continue;
      }
      const valid = record.observations.every(observation => {
        if (!routes.has(observation.routeId) || !criteria.has(observation.criterionId)) return false;
        if (observation.kind === 'synthetic') return true;
        try { return verifyObserved(structuredClone(observation), structuredClone(record)) === true; }
        catch { return false; }
      });
      if (!valid) {
        items.push({ id, source, status: 'rejected', code: 'invalid_evidence' });
        continue;
      }
      const versions = records.get(key) ?? new Map();
      const existing = versions.get(record.version);
      if (existing) {
        items.push({ id, source, status: canonical(existing) === canonical(verified) ? 'duplicate' : 'conflict' });
        continue;
      }
      const current = latest(key);
      if (record.parent !== (current?.record.version ?? null) ||
          record.version !== (current?.record.version ?? 0) + 1 ||
          record.compatibleWith.some(v => v >= record.version)) {
        items.push({ id, source, status: 'conflict' });
        continue;
      }
      let missingDependency = false;
      for (const dependency of record.dependencies) {
        const dependencyKey = findRecordKey(dependency.id) || `${source}|${dependency.id}`;
        if (dependency.id === id || !records.get(dependencyKey)?.has(dependency.version) || blockedByRevocation(dependencyKey)) {
          items.push({ id, source, status: 'rejected', code: 'dependency_missing' });
          missingDependency = true;
          break;
        }
      }
      if (missingDependency) continue;
      // 全部检查通过后才让检索和导出看到该记录。
      versions.set(record.version, verified);
      records.set(key, versions);
      items.push({ id, source, status: 'accepted' });
    }
    const failed = items.some((item) => item.status === 'rejected' || item.status === 'conflict');
    return { ok: !failed, ...(failed ? { error: { code: 'partial_failure' } } : {}), items };
  }

  function exportBundle({ scope = 'public' } = {}, authContext) {
    if (authContext?.caller !== identity.caller || !allowedScopes.includes(scope)) return resultError('forbidden');
    const output = [];
    for (const [key, versions] of records) {
      if (blockedByRevocation(key)) continue;
      for (const version of [...versions.keys()].sort((a, b) => a - b)) {
        const wrapped = versions.get(version);
        if (wrapped.record.scope === scope && permitted(wrapped.record, 'export')) output.push(structuredClone(wrapped));
      }
    }
    const exportedTombstones = [...tombstones.values()].filter((item) => trusted(item.source)).map((item) => structuredClone(item));
    return { ok: true, bundle: { format: BUNDLE_FORMAT, schemaVersion: SCHEMA_VERSION, bundleId: `${identity.source}:export`, createdAt: '2026-12-17T00:00:00Z', records: output, tombstones: exportedTombstones } };
  }

  function query({ query = '', filters = {}, topK = 10, threshold = 0 } = {}, authContext) {
    if (authContext?.caller !== identity.caller) return resultError('forbidden');
    if (!text(query) || !filters || typeof filters !== 'object' || Array.isArray(filters) || Object.keys(filters).some((key) => !['id','source','domain','license','tags'].includes(key)) ||
      !Object.entries(filters).every(([k,v]) => k === 'tags' ? Array.isArray(v) && v.every(text) : text(v)) ||
      !Number.isInteger(topK) || topK < 1 || topK > 100 || !Number.isFinite(threshold) || threshold < 0 || threshold > 1) return resultError('invalid_request');
    const terms = tokenize(query);
    const hits = [];
    for (const [key, versions] of records) {
      if (blockedByRevocation(key)) continue;
      const wrapped = versions.get(Math.max(...versions.keys()));
      const record = wrapped.record;
      if (!permitted(record, 'import')) continue;
      if (filters.id && record.id !== filters.id) continue;
      if (filters.source && record.source !== filters.source) continue;
      if (filters.domain && record.domain !== filters.domain) continue;
      if (filters.license && record.license !== filters.license) continue;
      if (filters.tags && !filters.tags.every((tag) => record.tags.includes(tag))) continue;
      const fields = { id: record.id, source: record.source, domain: record.domain, tags: record.tags, goal: record.goal, constraints: record.constraints, routes: record.routes.map((route) => `${route.id} ${route.applicability} ${route.actions.map((action) => `${action.tool} ${action.input} ${action.rationale}`).join(' ')}`).join(' ') };
      const matchedFields = Object.entries(fields).filter(([, value]) => [...terms].some((term) => tokenize(Array.isArray(value) ? value.join(' ') : value).has(term))).map(([name]) => name);
      const score = terms.size ? [...terms].filter((term) => tokenize(Object.values(fields).flat().join(' ')).has(term)).length / terms.size : 0;
      if (score >= threshold && (terms.size === 0 || matchedFields.length > 0)) hits.push({ id: record.id, version: record.version, score, provenance: record.source, author: record.author, license: record.license, matchedFields });
    }
    hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return { ok: true, items: hits.slice(0, topK) };
  }

  function findRecordKey(id) {
    const key = id.split(':')[0] + '|' + id;
    return records.has(key) || tombstones.has(key) ? key : undefined;
  }

  function version({ id, version: requested } = {}, authContext) {
    if (authContext?.caller !== identity.caller) return resultError('forbidden');
    if (!text(id)) return resultError('invalid_request');
    const key = findRecordKey(id) || `${identity.source}|${id}`;
    if (blockedByRevocation(key)) return resultError('revoked');
    const versions = records.get(key);
    if (!versions) return resultError('not_found');
    const wrapped = versions.get(requested ?? Math.max(...versions.keys()));
    return wrapped ? { ok: true, record: structuredClone(wrapped) } : resultError('not_found');
  }

  function feedback({ id, base, event } = {}, authContext) {
    if (authContext?.caller !== identity.caller) return resultError('forbidden');
    const current = version({ id }, authContext);
    if (!current.ok) return current;
    if (base !== current.record.record.version) return resultError('conflict');
    if (!event || !['accept','correct','demonstrate','failure','refuse'].includes(event.kind) ||
      !current.record.record.routes.some((route) => route.id === event.routeId) ||
      !['scope','note','at','source'].every((key) => typeof event[key] === 'string' && event[key].trim())) return resultError('invalid_request');
    if (event.source !== identity.source) return resultError('forbidden');
    const next = structuredClone(current.record);
    next.record.compatibleWith = [base];
    next.record.version += 1;
    next.record.parent = base;
    next.record.change = `feedback:${event.kind}`;
    next.record.createdAt = event.at;
    next.record.feedback.push(structuredClone(event));
    const validation = validateRecord(next);
    if (validation) return resultError(validation);
    const key = findRecordKey(id);
    if (!key) return resultError('not_found');
    records.get(key).set(next.record.version, next);
    return { ok: true, record: structuredClone(next) };
  }

  function revoke({ id, reason } = {}, authContext) {
    if (authContext?.caller !== identity.caller) return resultError('forbidden');
    if (typeof id !== 'string' || typeof reason !== 'string' || !reason.trim()) return resultError('invalid_request');
    const key = `${identity.source}|${id}`;
    if (!owns(identity.source, id)) return resultError('forbidden');
    if (tombstones.has(key)) return { ok: true, tombstone: structuredClone(tombstones.get(key)) };
    if (!records.has(key)) return resultError('not_found');
    const tombstone = { recordId: id, source: identity.source, revokedAt: '2026-12-17T00:00:00Z', reason };
    tombstones.set(key, tombstone);
    records.delete(key);
    return { ok: true, tombstone: structuredClone(tombstone) };
  }

  return { import: importBundle, export: exportBundle, query, feedback, version, revoke };
}

module.exports = { createConsumer, validateRecord, validateBundle };
