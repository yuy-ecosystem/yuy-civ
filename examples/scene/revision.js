'use strict';

const { readFileSync, statSync } = require('node:fs');
const { isDeepStrictEqual: equal } = require('node:util');

const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const collections = ['items', 'objects', 'placements', 'instances', 'nodes', 'parts', 'components', 'entities', 'windows'];

function requireValid(condition) {
  if (!condition) throw new Error('场景修订不符合示例约定');
}

// 仅核对本地 JSON 数据。外部帧名、属性、作者声明等均不进入过程记录。
function checkRevision(input) {
  requireValid(object(input) && Object.keys(input).length === 6 &&
    input.format === 'scene-revision-example' && input.version === 1 && input.targetId === 'window-main');
  const { before, after, targetId, frameRefs } = input;
  requireValid(Array.isArray(frameRefs) && frameRefs.length === 2 && frameRefs.every(text) &&
    frameRefs[0].trim() !== frameRefs[1].trim());
  requireValid(object(before) && object(after));

  function locate(scene) {
    const matches = collections.filter(key => Array.isArray(scene[key]) &&
      scene[key].some(item => item?.id === targetId));
    requireValid(matches.length === 1);
    const [key] = matches;
    const items = scene[key];
    requireValid(items.length >= 2 && items.every(item => object(item) && text(item.id)) &&
      new Set(items.map(item => item.id)).size === items.length);
    return { key, index: items.findIndex(item => item.id === targetId) };
  }

  const { key, index } = locate(before);
  requireValid(equal(locate(after), { key, index }));
  const replacement = after[key][index];
  requireValid(!equal(before[key][index], replacement));
  // 只替换一个槽位再比较整份场景，保留其他集合、顺序和任意深度的邻项字段。
  const expected = structuredClone(before);
  expected[key][index] = replacement;
  requireValid(equal(expected, after));
  return { targetId, targetChanged: true, restUnchanged: true, distinctFrameRefs: true };
}

function readRevision(path) {
  const file = statSync(path);
  requireValid(file.isFile() && file.size <= 1024 * 1024);
  const json = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path));
  return JSON.parse(json, (_, value) => {
    if (typeof value === 'number') requireValid(Number.isFinite(value));
    return value;
  });
}

module.exports = { checkRevision, readRevision };
