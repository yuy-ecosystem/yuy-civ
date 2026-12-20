'use strict';

const { createHash } = require('node:crypto');

const DIMENSIONS = ['reliability', 'novelty', 'userAcceptance', 'freshness', 'risk', 'avoidance'];
const clone = value => structuredClone(value);
const fingerprint = value => 'sha256:' + createHash('sha256').update(JSON.stringify(value)).digest('hex');

function fail(code, detail) { return { ok: false, error: { code, ...(detail ? { detail } : {}) } }; }
function validText(value) { return typeof value === 'string' && value.trim().length > 0; }

// Six signals remain separate. risk is minimized, the other five are maximized.
function dominates(a, b) {
  let strict = false;
  for (const key of DIMENSIONS) {
    const av = key === 'risk' ? 1 - a[key].value : a[key].value;
    const bv = key === 'risk' ? 1 - b[key].value : b[key].value;
    if (av < bv) return false;
    if (av > bv) strict = true;
  }
  return strict;
}

function rankRoutes(routes, { preference = {}, limit = routes.length } = {}) {
  if (!Array.isArray(routes) || !Number.isSafeInteger(limit) || limit < 0) throw new TypeError('routes and a non-negative limit are required');
  const fronts = [];
  const remaining = routes.map((route, index) => ({ route, index }));
  while (remaining.length) {
    const front = remaining.filter(x => !remaining.some(y => y !== x && dominates(y.route.dimensions, x.route.dimensions)));
    fronts.push(front);
    const indices = new Set(front.map(x => x.index));
    for (let i = remaining.length - 1; i >= 0; i--) if (indices.has(remaining[i].index)) remaining.splice(i, 1);
  }
  const distance = (a, b) => DIMENSIONS.reduce((sum, key) => {
    const av = key === 'risk' ? 1 - a[key].value : a[key].value;
    const bv = key === 'risk' ? 1 - b[key].value : b[key].value;
    return sum + Math.abs(av - bv);
  }, 0);
  const weight = key => Number.isFinite(preference[key]) ? Math.max(0, preference[key]) : 1;
  const score = d => DIMENSIONS.reduce((sum, key) => sum + weight(key) * (key === 'risk' ? 1 - d[key].value : d[key].value), 0);
  const chosen = [];
  for (const front of fronts) {
    const pool = [...front];
    while (pool.length && chosen.length < limit) {
      pool.sort((a, b) => {
        const diversity = item => chosen.length ? Math.min(...chosen.map(c => distance(item.route.dimensions, c.route.dimensions))) : 0;
        return (chosen.length ? diversity(b) - diversity(a) : score(b.route.dimensions) - score(a.route.dimensions)) || a.index - b.index;
      });
      chosen.push(pool.shift());
    }
    if (chosen.length >= limit) break;
  }
  return chosen.map(x => ({ id: x.route.id, front: fronts.findIndex(f => f.includes(x)) + 1,
    score: score(x.route.dimensions), route: clone(x.route) }));
}

function createRuntime({ store, model, tool, clock = { now: () => new Date() }, events = () => {}, maxRounds = 2 } = {}) {
  if (!store || typeof store.read !== 'function' || typeof store.append !== 'function' ||
      !model || typeof model.propose !== 'function' || typeof model.predict !== 'function' ||
      !tool || typeof tool.execute !== 'function' || typeof tool.readback !== 'function' ||
      !clock || typeof clock.now !== 'function' || !Number.isSafeInteger(maxRounds) || maxRounds < 0 || maxRounds > 10) {
    throw new TypeError('store, model, tool, clock, and a bounded maxRounds are required');
  }
  const emit = event => { try { events(clone(event)); } catch { /* telemetry cannot change task outcome */ } };
  const isoNow = () => {
    const value = clock.now();
    const date = value instanceof Date ? value : new Date(value);
    if (!Number.isFinite(date.getTime())) throw new TypeError('clock returned an invalid time');
    return date.toISOString().replace(/\.\d{3}Z$/u, 'Z');
  };

  async function run(task) {
    if (!task || !validText(task.id) || !validText(task.goal) || !validText(task.scope?.id) ||
        !validText(task.lease?.id) || !Number.isFinite(Date.parse(task.lease.expiresAt)) ||
        !Array.isArray(task.scope.allowedTools) || !Number.isSafeInteger(task.maxRounds ?? maxRounds) ||
        (task.maxRounds ?? maxRounds) < 0 || (task.maxRounds ?? maxRounds) > maxRounds) return fail('invalid_task');
    const rounds = task.maxRounds ?? maxRounds;
    const checkLease = () => Date.parse(isoNow()) < Date.parse(task.lease.expiresAt);
    if (!checkLease()) return fail('lease_expired');
    const before = clone(await store.read(task.scope));
    const context = { task: clone(task), before: clone(before), retrieved: await store.retrieve?.({ goal: task.goal, scope: task.scope }) ?? [] };
    let candidates;
    try { candidates = await model.propose(context); } catch (error) { return fail('proposal_failed', String(error?.message || error)); }
    if (!Array.isArray(candidates) || !candidates.length) return fail('no_routes');
    const routes = candidates.map((candidate, index) => ({
      id: validText(candidate.id) ? candidate.id : `route-${index + 1}`,
      actions: Array.isArray(candidate.actions) ? clone(candidate.actions) : [],
      dimensions: candidate.dimensions,
      applicability: candidate.applicability || task.goal,
    }));
    if (routes.some(route => !route.actions.length || !route.dimensions || DIMENSIONS.some(k => !Number.isFinite(route.dimensions[k]?.value) || route.dimensions[k].value < 0 || route.dimensions[k].value > 1))) return fail('invalid_route');
    const selectedId = task.selectedRouteId;
    const ranked = rankRoutes(routes, { preference: task.preference, limit: routes.length });
    const selected = selectedId ? ranked.find(item => item.id === selectedId) : ranked[0];
    if (!selected) return fail('route_unavailable');
    emit({ kind: 'route_selected', taskId: task.id, routeId: selected.id, at: isoNow() });

    let prediction;
    try { prediction = await model.predict({ task: clone(task), before: clone(before), route: clone(selected.route) }); }
    catch (error) { return fail('prediction_failed', String(error?.message || error)); }
    let actions = clone(selected.route.actions);
    const steps = [];
    let lastReadback;
    for (let round = 0; round <= rounds; round++) {
      if (!checkLease()) return fail('lease_expired', { steps });
      for (let index = 0; index < actions.length; index++) {
        const action = actions[index];
        if (!action || !task.scope.allowedTools.includes(action.tool)) return fail('scope_denied', { step: index, steps });
        if (typeof tool.authorize === 'function') {
          let permitted = false;
          try { permitted = await tool.authorize({ task: clone(task), scope: clone(task.scope), action: clone(action) }) === true; }
          catch { permitted = false; }
          if (!permitted) return fail('scope_denied', { step: index, steps });
        }
        if (!checkLease()) return fail('lease_expired', { steps });
        const current = clone(await store.read(task.scope));
        let result;
        try { result = await tool.execute({ task: clone(task), scope: clone(task.scope), expectedState: current, action: clone(action), round }); }
        catch (error) { result = { ok: false, error: String(error?.message || error) }; }
        const read = await tool.readback({ task: clone(task), scope: clone(task.scope) });
        const wrapped = read && typeof read === 'object' && Object.hasOwn(read, 'state') && Object.hasOwn(read, 'evidence');
        const after = clone(wrapped ? read.state : read);
        const evidence = wrapped && read.evidence && ['observed', 'contrast', 'synthetic'].includes(read.evidence.kind)
          ? clone(read.evidence) : { kind: 'synthetic', source: 'unverified-readback-adapter' };
        const step = { index, round, action: clone(action), result: clone(result), after: clone(after),
          fingerprint: fingerprint(after), evidence };
        steps.push(step);
        emit({ kind: 'step_readback', taskId: task.id, routeId: selected.id, step: index, round, outcome: result?.ok ? 'pass' : 'fail', fingerprint: step.fingerprint, at: isoNow() });
        lastReadback = after;
      }
      const assessment = typeof model.assess === 'function'
        ? await model.assess({ task: clone(task), prediction: clone(prediction), before: clone(before), after: clone(lastReadback), steps: clone(steps) })
        : { outcome: 'partial', source: 'unassessed' };
      if (assessment?.outcome === 'pass' || round === rounds) {
        if (!checkLease()) return fail('lease_expired', { steps });
        const entry = { taskId: task.id, leaseId: task.lease.id, scopeId: task.scope.id, routeId: selected.id,
          prediction: clone(prediction), before, after: clone(lastReadback), steps, assessment: {
            kind: assessment?.kind || (assessment?.source === 'observed' || assessment?.source === 'contrast' ? assessment.source : 'model-judged'),
            ...clone(assessment),
          }, completedAt: isoNow() };
        let saved;
        try { saved = await store.append(entry); }
        catch (error) { return fail('persistence_failed', { message: String(error?.message || error), taskId: task.id, routeId: selected.id }); }
        const receipt = { taskId: task.id, leaseId: task.lease.id, scopeId: task.scope.id, routeId: selected.id,
          version: saved?.version ?? null, fingerprint: fingerprint(lastReadback), persisted: saved?.persisted === true,
          evidence: clone(saved?.evidence ?? null), completedAt: entry.completedAt };
        emit({ kind: 'learning_receipt', taskId: task.id, routeId: selected.id, persisted: receipt.persisted, fingerprint: receipt.fingerprint, at: receipt.completedAt });
        return { ok: assessment?.outcome === 'pass' && receipt.persisted,
          ...(receipt.persisted ? {} : { error: { code: 'persistence_unconfirmed' } }), taskId: task.id, routeId: selected.id, prediction,
          before, after: clone(lastReadback), steps, assessment: clone(entry.assessment), receipt };
      }
      if (round < rounds && typeof model.repair === 'function') {
        const repair = await model.repair({ task: clone(task), route: clone(selected.route), before: clone(before), after: clone(lastReadback), steps: clone(steps), assessment: clone(assessment), round });
        if (!Array.isArray(repair) || !repair.length || repair.some(action => !task.scope.allowedTools.includes(action.tool))) return fail('repair_out_of_scope', { round, steps });
        actions = clone(repair);
      }
    }
    return fail('unreachable');
  }

  return { run };
}

module.exports = { createRuntime, rankRoutes, fingerprint };
