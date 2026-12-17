'use strict';

const FORMAT = 'yuy-process';
const BUNDLE_FORMAT = 'yuy-process-bundle';
const SCHEMA_VERSION = '0.1.0';

function createProducer({ source, author, license }) {
  if (![source, author, license].every((value) => typeof value === 'string' && value.trim())) {
    throw new TypeError('source, author, and license are required');
  }
  function publish(record) {
    if (!record || typeof record !== 'object') throw new TypeError('record is required');
    const copy = structuredClone(record);
    copy.source = source;
    copy.author = author;
    copy.license = license;
    if (!copy.id.startsWith(`${source}:`)) copy.id = `${source}:${copy.id}`;
    return { format: FORMAT, schemaVersion: SCHEMA_VERSION, record: copy };
  }
  function bundle(records = [], tombstones = [], bundleId = `${source}:bundle`) {
    return { format: BUNDLE_FORMAT, schemaVersion: SCHEMA_VERSION, bundleId,
      createdAt: '2026-12-17T00:00:00Z', records: structuredClone(records), tombstones: structuredClone(tombstones) };
  }
  function revise(previous, event) {
    const next = structuredClone(previous);
    next.record.version += 1;
    next.record.parent = previous.record.version;
    next.record.compatibleWith = [previous.record.version];
    next.record.change = event.kind;
    next.record.createdAt = event.at;
    next.record.feedback.push(structuredClone(event));
    return next;
  }
  return { publish, bundle, revise };
}

module.exports = { createProducer };
