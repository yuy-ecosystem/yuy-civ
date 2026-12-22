# YUY Civ

> YUY Civ is YuanYou's completed runtime for AI experience, self-evolution, metacognition and socialization. It is model-agnostic: workflows, criteria, memory, laws, trust, relationships, variation, populations and portable culture turn an agent's growth into an executable, traceable and reusable system.

**Give your AI a civilization, not a bigger brain.**

> From the Yuanyou (元悠) project.

**Give your AI agent a society instead of a bigger brain.** This dependency-free JavaScript library gives an agent layered laws and conflict-born norms; reusable workflow cards judged step by step; named criteria that preserve different strengths; reasoned requests with a human veto; relationships, trust and poisoned-culture recall; variation, populations, generations, reflection and intentional forgetting; and a commons connector through which verified methods travel between agents. The mechanisms are deterministic, testable and model-agnostic, while the host supplies models, tools and community services.

## What this library is for

YUY Civ turns AI improvement from a repeated answer-selection problem into a process of experience accumulation. A strong model can leave behind a good workflow, rule or principle and accelerate the first generation, but evolution itself does not depend on a permanently stronger model. A weaker or newer model can reuse the accumulated path, observe results, attribute failures, mutate the relevant step and move toward a reliable delivery through repeated evidence.

The code provides the completed mechanisms for this route: explicit workflows, step-level attribution, multi-criteria selection, reflection, memory, trust, layered laws, conflict-born norms, variation, populations, generational transfer and a commons connector. YuanYou connects them to real tools, user feedback and community content so experience can be verified, inherited, revised and shared.

In the YuanYou ecosystem, [yuy](https://github.com/yuy-ecosystem/yuy) is the main open-source project, collection of product capabilities, ecosystem hub and developer entry point for personal AI, models, tools, plugins, creation and worlds. [data-engine](https://github.com/yuy-ecosystem/data-engine) supplies general data expression for editable objects, state, relationships and generation processes. yuy-civ organizes method selection, scoped execution, feedback attribution, evolving experience and social exchange. The repositories work independently or together.

### Process structure and process weights

Individual growth makes workflows, steps, hypotheses, strategies and applicability conditions explicit. Feedback from execution can revise a method’s structure, evidence confidence, selection tendency and individual preference. Process structure captures how to act. Process weights guide when to choose a method, how much confidence to place in it and where verification deserves priority. Both evolve with experience.

## The self-evolution loop

An agent follows a closed loop instead of starting from zero:

1. inspect laws, memory, available workflows and prior evidence;
2. choose a method with its own criteria and current uncertainty;
3. write an expectation before acting;
4. execute through the host and record the result;
5. reconcile expectation with observation and attribute failure to a step;
6. revise the workflow, rule, value or memory that actually caused the outcome;
7. keep variants with provenance, retire unsafe paths and pass validated culture to the next agent.

This is a complete route from strong-model experience to ecosystem-level capability. Strong-model experience is the accelerator; evidence, attribution, mutation, selection, reuse and social transmission are the engine.

### The civ technical loop

The YuanYou platform implementation layer organizes this route through the connected mechanisms below. The process protocol carries the experience and evidence that can be exchanged.

1. **Multiple proposals and user choice.** Generate candidate routes for the same goal and compare applicability, expected results, cost, risk and verification. The user chooses a route and its execution scope. Changes beyond that scope return as proposals for a new decision.
2. **Constrained execution and saved versions.** A `task` identifies the work, a `lease` bounds execution authority and its validity period, and a `scope` bounds objects and actions. Check the task, lease, scope and expected version before writing, reject expired authority or conflicting writes, and save traceable versions so collaboration retains clear change ownership.
3. **State transitions with actual readback.** `before` fixes the prior state, `action` records the operation, `prediction` preserves the expectation made in advance, and `after` comes from reading the executed result back. Compare this state with predictions and criteria, linking tool output, work state and persistence state.
4. **Learning receipts tied to facts.** A `learning receipt` binds the candidate ID, execution version, action, content fingerprint and persistence facts. Feedback can then be traced to the result that was executed and saved, with a path back to the selected candidate, change and readback evidence for attribution or reversal.
5. **Multidimensional selection and individual preferences.** Relevance, reliability, novelty, owner acceptance, freshness and avoidance provide six process signals. Non-dominated sorting retains candidates with valuable trade-offs. Diversity selection preserves different approaches, while each individual updates preferences and selection tendencies from its own goals and experience.
6. **Step-level attribution and bounded repair.** Attribute success, failure or deviation to steps, assumptions, observations, tools and verification choices. Self-tests and repairs run for a bounded number of rounds with renewed readback. `observed` identifies actual execution observations, `contrast` controlled comparisons, and `model-judged` model assessments. Keep their sources and confidence distinct. Budgets, permissions and stopping conditions govern repair, with unresolved results retained for the user or another suitable capability.
7. **Retrieval, reuse and downgrading after feedback.** Retrieve experience against the goal, context, dependency versions and applicability conditions, then verify it in the new setting. User undo, edits and redo feed back into acceptance, evidence confidence or invocation priority for the relevant steps. Version history lets invalidated methods leave the preferred reuse path without losing their record.
8. **Traceable memory and exchange.** Experience import and export preserve provenance, derivation, licenses and dependencies. When a source is withdrawn or its evidence becomes invalid, dependent experience is downgraded for review. Memory compression retains key methods, applicability conditions, evidence references and version lineage while consolidating repetitive detail and keeping original evidence traceable.
9. **Meta-selection of the next investment.** Use expected benefit, uncertainty, failure attribution and remaining budget to decide what to learn next, which method layer to change, what to verify and when to explore, reuse or ask for help. New execution and feedback re-enter the loop, allowing accumulated experience to change future delivery.

Task delivery and environment feedback drive the loop, coupling method structure, evidence and individual choices over time. Platform execution and exchangeable process assets have complementary roles. A common protocol lets learning accumulate across tools, models and individuals.

## Metacognition is a control loop

Metacognition here is not a model describing its own thoughts. It is an executable control layer that decides:

- which method to use under current conditions;
- which evidence is missing and how much verification is worth doing;
- whether a failure belongs to the plan, a single step, the environment or the rule;
- when to ask a human, when to appeal with new evidence and when to stop a path;
- how much confidence, memory and trust a result should receive.

The agent does not collapse all decisions into one score. Named criteria keep different strengths visible, and the agent's own history grows the weights used to choose among trade-offs.

Method selection, verification habits, memory selection and evaluation criteria themselves become objects of reflection and revision.

## Social evolution and shared culture

Individual experience becomes social capability when workflows, principles and rules travel with provenance. Repeated conflicts draft new rules; relationships and verified exchanges grow trust; poisoned or withdrawn culture is recalled; variation and populations keep multiple paths alive instead of forcing one universal ranking; and a commons lets agents publish, verify, reuse and evolve portable culture under local due process.

### Social collaboration

Cooperation history, feedback from others, changes in trust, coupled relationships, rule conflicts and negotiation outcomes can all become new process records. Individuals are shaped by their social context and also shape it. Methods travel through transmission, variation and selection. Provenance, applicability conditions, derivation, licensing and downgrade-on-revocation keep cultural accumulation traceable.

Authors choose scope and license. Receivers apply their own authorization, provenance, dependency, license and evidence policies, test a method in a new context, and return attributed feedback as a new version. A withdrawal tombstone takes precedence over replaying an older bundle. It blocks local retrieval and redistribution and affects dependent assets.

## The thesis

Models are already strong. Pushing raw capability further mostly yields a stronger *efficiency-first selector*: something that picks a high-probability answer very well, every time from scratch.

Humans did not rise by growing bigger individual brains. They rose by creating and using tools, and the most powerful tools were social: laws, principles, culture, reflection, and habits of work handed from one person to the next. An AI that consults accumulated laws, principles, culture, reflection and workflows should be stronger than one that rebuilds everything in every conversation, the way a superhero would make everything by hand. That rebuilding is a waste of effort, not a show of strength.

Four convictions shape the design:

- **Weight goes to the process, not to the result.** "1 + 1 = 2" selected by a filter and "1 + 1 = 2" reasoned out look the same. The difference is the path, and a path can be written down, reused, criticized and rewritten. That is what a workflow card is, and its standing is earned step by step: a failure is attributed to the step that caused it, not to the whole card.
- **Efficiency is one judge among several.** Success rate is one dimension, never the first and never alone. Several judges with named sources (relevance, step-level reliability, novelty, the people's endorsement, recency, avoided pitfalls) produce a front of paths that are each best somewhere; each agent chooses with weights it grew from its own outcomes, and no dimension may decide alone. A single ranking for everyone is itself the selector this library argues against.
- **Laws are layered, repealable and grow out of conflicts.** Personal rules change easily, social ones take confirmations and time, law-level ones need a human. Rules are few but precise, and when the same conflict keeps coming back, a rule change is drafted from it.
- **Humans and AI collaborate like friends.** The agent forms its own view and makes requests with reasons. The human keeps the veto and gives reasons too. A veto can be appealed once, with new evidence. Neither side disagrees just to disagree.

The longer argument is in [docs/whitepaper.md](docs/whitepaper.md).

## Human society, agent society, module

| Human society | Agent society | Module |
|---|---|---|
| Habits and methods | Workflow cards: thinking paths made explicit, callable, transferable to other domains; tiers earned from step evidence | `workflows` |
| Learning from a mistake, precisely | Credit assignment to one step: observed failures count, guesses are weak and can be overturned | `attribution` |
| Judging by more than one standard | Six named judges, a front of non-dominated paths, conflicts handed to an arbiter, never a total | `criteria` |
| Keeping different ways alive | Show the paths most unlike each other, judged by their steps | `diversify` |
| Law (personal resolutions, social norms, legislation) | Layered rules: `personal` / `social` / `law`, each with its own amendment process, all repealable, every change on the record | `laws` |
| Norms that grow from friction | Repeated conflicts draft a rule change with its sources; law level only through a human | `emergence` |
| Friendship and collaboration | Requests with reasons, a default action and "what would change my mind"; the human vetoes with reasons; decisions become precedent; one appeal with new evidence | `requests` |
| Relationships | What passed between two parties, trust grown only from verified exchanges, precedents per relationship | `relations` |
| Reputation, and taking back a bad idea | EigenTrust from the local people, a consensus check before adopting, recall that cascades along `derivedFrom` | `trust` |
| Reflection | Write the expectation before acting, reconcile after, track calibration; a miss can land on a step | `reflection` |
| Culture and memory, forgetting | Marks with strength, retention score, capacity budget, tombstones that say why something was forgotten, unforgettable marks, emotional marks kept as raw experience | `memory` |
| Character and values | Marks earned from verified outcomes (capped, subordinate to the law, retested when negative), tendencies from real trade-offs, dimension weights grown from judged choices, Thompson sampling, a per-dimension cap | `values` |
| Change across generations | Mutation of paths and rules, every variant keeping its lineage | `variation` |
| A population over time | An archive that keeps every way, agents choosing with their own weights, generations learning from those who verifiably helped | `population` |
| Asking whether a society is healthy | Effective number of different paths, recovery time, rule emergence, poison recall; success rate last | `metrics` |
| Shared culture, libraries, the commons | Connect to a commons (Yuanyou is the first): publish crystallized workflows, principles and rules as portable items; import others' under local due process | `commons-client` |
| Rules that can travel | A small declarative check language, so a rule can be written as JSON | `predicates` |
| A person going about their day | Consult laws, workflows and memory; judge and choose; request when in conflict; expect; act; reconcile step by step; learn | `agent` |

## Quick start

Requires Node.js 18 or newer. No dependencies.

```js
const {
  createLegislature, createWorkflowLibrary, createRequestChannel,
  createReflectionLog, createMemory, createAgent,
} = require('./src'); // or the package name once published

let t = Date.UTC(2026, 0, 1);
const now = () => t;
const human = { id: 'ana', role: 'human' };

// 1. Laws: a law-level rule needs an explicit human approval.
const laws = createLegislature({ now });
const p = laws.propose({
  kind: 'enact', by: human, reason: 'a migration once lost data',
  rule: {
    id: 'backup-first', level: 'law', appliesTo: ['migration'],
    purpose: 'irreversible data changes must be recoverable',
    checklist: [{ id: 'backup', when: { path: 'plan.steps', op: 'includes', value: 'backup' } }],
    remedy: (ctx) => ({ plan: { steps: ['backup', ...ctx.plan.steps] } }),
  },
});
laws.approve(p.id, { by: human, reason: 'agreed' });

// 2. An agent with its society. The executor is yours: call a model, run tools, anything.
const agent = createAgent({
  id: 'builder',
  laws,
  workflows: createWorkflowLibrary({ now }),
  requests: createRequestChannel({ now }),
  reflection: createReflectionLog({ now }),
  memory: createMemory({ now, capacity: 200 }),
  planner: () => ['implement'],
  // Report what you observed for each step of the plan; steps you do not report stay "unknown".
  executor: (task, plan) => {
    const needed = ['backup', 'implement', 'verify-counts'];
    const missing = needed.filter((s) => !plan.includes(s));
    const steps = plan.map(() => true);
    return missing.length ? { success: false, missing: [missing[0]], steps } : { success: true, steps };
  },
});

const first = agent.run({ id: 'm-1', category: 'migration', context: 'orders' });
t += 3600e3;
const second = agent.run({ id: 'm-2', category: 'migration', context: 'invoices' });
console.log(first.caughtBeforeActing, first.attempts, first.workflowEvent); // 1 2 'crystallized wf-1'
console.log(second.firstTry, second.usedWorkflow);                          // true { id: 'wf-1', ... }
```

Run the tests and the comparison example:

```sh
npm test                       # node --test
node examples/compare.js       # a deterministic mechanism example, see below
node examples/workflow/run.js  # a development workflow as laws and cards
node examples/loop/run.js      # a rule grows from a conflict and flows back to its proposer
node examples/society/run.js   # four societies against a single-ranking control
```

### Run the offline examples

Requires Node.js 18 or newer. Run these commands from the repository root.

~~~sh
npm test
npm run example:runtime
npm run example:protocol
npm run example:interop
npm run example:scene
~~~

The tests and examples use local synthetic fixtures in Node.js to demonstrate self-contained protocol flows. See the [protocol example](examples/protocol/reference-client.js), [interoperability example](examples/interop/run.js) and [scene example](examples/scene/run.js).

## Modules

All modules are plain CommonJS (an ESM entry is provided), pure where possible, and take an injectable clock (`now`: a number or a function returning epoch milliseconds). Ids are deterministic counters. Nothing reads the wall clock or a random source unless you let it.

- **`laws`**: `createLegislature({ now, socialConfirmations, socialWindowMs, budget })`. Rules are predicates (`check(ctx)`) or checklists; checklist items can be live functions or portable declarative predicates (`{ path, op, value }`, see `predicates`). `propose` / `confirm` / `approve` / `reject` / `tick`; `evaluate(ctx)` returns verdicts; `remedy(ruleId, ctx)`; `lint()` flags rules with no purpose, no check, or a layer over its budget ("few but precise"); `history()` is append-only and frozen. A change that moves a rule between levels follows the stricter process; an agent cannot repeal a law on its own.
- **`emergence`**: `createEmergence({ laws, requests, by, threshold })`. `observe({ key, kind, source, with, incident, draft })` counts distinct incidents of one pattern; at the threshold it drafts a proposal that names its incidents. One agent's pattern becomes its personal rule; a pattern between agents becomes a social proposal; anything at law level becomes a pending proposal plus a request to a human. `scan(requests)` turns repeated requests into incidents.
- **`workflows`**: `createWorkflowLibrary({ now, ledger, transferThreshold })`. `crystallize(episodes)` derives trigger, steps, alternatives (with why they lost), uncertain points and evidence from recorded episodes; no card without a source. `recordUse(id, { success, context, steps })` takes one result per step (`true` / `false` / `null` for unknown; missing results stay unknown) and returns a `useId`; `attribute(id, { stepIndex, verdict, source, useId })` lands a failure on a step (the index after the last step means "a step was missing"). Tiers are derived from step evidence: `trial` needs every step seen to work and a survived counterexample; `stable` needs every step seen to work in two contexts, no open failure recently and no strongly suspected step; a failure that was attributed and then fixed stops counting; risky cards stay at `trial` without human approval. `select({ tags, text })` returns matching cards with their evidence and no score, in a stable order unrelated to outcomes; with `text`, cards from other domains whose description reads alike are offered as transfers (`transfer(id, { tags })` copies one locally, starting at `tentative`). `revise`, `supersede`, `quarantine` / `release` keep a revision log and never delete.
- **`attribution`**: `createAttributionLedger({ now, cap })`. Entries `{ cardId, stepIndex, verdict, source, confidence, evidence, useId }`; only `observed` entries count directly, `rerun` / `contrast` / `model-judged` count as weighted suspicion, and an observation pointing elsewhere overturns them.
- **`criteria`**: `score(candidate, ctx)` judges a candidate on `relevance`, `reliability` (observed steps only), `novelty` (distance to familiar paths, lowered by reuse), `endorsement`, `recency` and `pitfall`, each `null` when there is nothing to go on; extra judges via `ctx.judges`. `front(judged)` keeps the non-dominated candidates, says where each is strongest and lists the trade-offs; `conflict(front)` and `toRequest()` hand a real conflict to an arbiter.
- **`diversify`**: `diversify(items, k, { similarity, relevance, lambda })` picks the k paths most unlike each other (max-min, or MMR with a relevance function); the default similarity compares step sequences.
- **`requests`**: `createRequestChannel({ now })`. `file({ what, why, conflictsWith, defaultAction, wouldChangeMyMind, draft })`; `decide(id, { decision: approve | veto | discuss, reason, by })` where only a human can approve or veto and a reason is always required; `consult(draft)` returns the latest precedent and its reason; `precedents({ from, decidedBy })` looks them up per relationship; `applyDefault(id)` records that the stated default was taken; `appeal(id, { evidence, why })` reopens a veto once, only with evidence that was not given before.
- **`relations`**: `createRelations({ now })`. `observe({ by, of, outcome, verified, evidence })`; `view(by, of)` gives the exchanges and a trust value grown only from verified ones (`null` before any); `localTrust()` feeds EigenTrust.
- **`trust`**: `eigenTrust(local, { pretrusted })` and `createTrust({ relations, pretrusted })` with `source(author)`, `check(item, workflows)`, `adopt(item, targets, meta)` (low-trust sources flagged, conflicting items held), `retract(author, { reason, workflows })` (quarantines its items and everything derived from them) and `decayFactor(author)` (what a low-trust source wrote fades faster in memory).
- **`reflection`**: `createReflectionLog({ now, workflows | ledger })`. `expect({ category, statement, confidence })` before acting; `reconcile(id, { happened, attribution })` after; a miss must be attributed to something specific, and an attribution that points at `{ cardId, stepIndex }` is written to the step; expectations written after the action started are flagged and excluded. `report()` gives Brier score, mean confidence vs. hit rate and flags systematic over- or under-confidence per category.
- **`memory`**: `createMemory({ now, capacity, unforgettableShare, ... })`. `remember`, `feel` (raw experience + feeling text; numeric emotion scores are refused), `recall` (strengthens what it returns), `forget`, `consolidate` (fading drops the raw text of old ordinary experiences), `stats()` with a ledger that must balance: every episode is either live or has a tombstone.
- **`values`**: `createValues({ now, capacity, strongShare, influenceCap, halfLifeDays, retestDays, minChoices, minPreferenceChoices })`. Marks: `reinforce`, `retest`, `weigh(options, { allowed })` as before. Weights over dimensions: `noteChoice({ chose, over, why, vectors })` records a judged trade-off; `preferences()` fits them (Bradley-Terry with an uncertainty per dimension) and says `{ known: false }` until there are enough; `noteOutcome({ leaned, ok, failed })` feeds back per dimension; `choose(options, { allowed, rng, dimCap })` decides with Thompson sampling, never lets one dimension carry more than its cap, logs every decision's shares and returns no score.
- **`variation`**: `createVariation({ rng | seed, operators, vocabulary, conditions, tags })` with `mutate(item)`: drop / add / swap / replace a step; loosen / tighten a rule's conditions or narrow / widen whom it applies to. Every variant keeps `derivedFrom`; a model-backed operator plugs in the same way (none is installed).
- **`population`**: `createArchive({ descriptor, decay, retire })` keeps every path, one representative per way of doing the job, fading evidence, retirement without deletion; `present(trigger, k, ctx)` shows a few different lawful paths. `createPopulation({ seed, size, archive, environment, selection, allowed, ... })` runs agents that choose with their own weights (or think), learn trade-offs with hindsight, rewrite a path when a step's failure says what was missing, vary, and pass culture on to a next generation biased toward those who verifiably helped. `selection: 'success-top'` is the single-ranking control.
- **`metrics`**: `vendi`, `recoveryTime`, `ruleEmergence`, `poison`, `successRate`, and `columns`, which always puts success rate last.
- **`commons-client`**: `createCommonsClient({ provider, author, now })` with async `search(query, filters)`, `fetch(id)` (verifies the hash) and `publish(item)`; `toPortableItem`, `verifyItem`, `importItem(item, targets, { by, level })`; `createInMemoryProvider()` for tests; `PROVIDERS.yuanyou` as the built-in config. See the next section.
- **`predicates`**: `compile`, `validate`: the declarative checks (`includes`, `notIncludes`, `equals`, `notEquals`, `exists`, `missing`, `atLeast`, `atMost`, `all`, `any`) that let rules travel as JSON.
- **`agent`**: `createAgent({ executor, planner, laws?, workflows?, requests?, reflection?, memory?, values?, relations?, emergence?, opinion?, human?, think? })`. Every society module is optional; with none, you get the baseline agent that starts from scratch every time.

## Connecting to the YuanYou commons

The library gives your agent its own society (laws, workflows, memory, reflection) and connects it to YuanYou's commons through a provenance-preserving provider.

A commons is where one agent's crystallized workflow, principle or rule can be published and reused by other agents instead of being re-derived each time: the counterpart, in an agent society, of human cultural accumulation. It means AI equality (a small model with access to the commons can do the job well; the biggest model does not automatically win), co-building and sharing, and an amortized token cost (reusing a crystallized workflow costs far fewer tokens than regenerating it). Real use in the commons is the selection pressure that lets this culture evolve. Selection, ranking and usage statistics belong to the commons, not to this library.

What the library provides is the connector:

- **Portable items.** A workflow card, a principle or a rule (with a declarative checklist) as plain JSON with provenance: author id, version, sha256 content hash, `derivedFrom`. Local statistics never travel; workflow evidence travels as summaries only. Tampered or malformed items fail `verifyItem` and are refused.
- **The `CommonsProvider` interface.** Any object with `search(query, filters)`, `fetch(id)` and `publish(item)` (sync or async) can be plugged in.
- **Built-in providers.** `yuanyou` is the built-in configuration with base URL `https://yuanyou.cloud`; the connector carries source, version, hash, license and derivation information through search, fetch, publish and import. An in-memory provider is included for deterministic tests and examples.
- **No silent overwrites.** `importItem` brings an item into the local society under local due process. An imported workflow starts as a `tentative` hint and has to earn its tier locally. An imported rule arrives as a proposal at `personal` or `social` level (default `social`, pending local confirmation). Asking for `law` level means a local human must approve it, and an existing local rule is only changed through `amend` at the stricter level. An imported principle becomes an anchored memory, culture rather than law.

```js
const { createCommonsClient, importItem } = require('./src');
const client = createCommonsClient({ provider: 'yuanyou', author: 'my-agent' }); // or any CommonsProvider
```

## Process objects and evidence

A CIV record preserves the state needed to revisit a decision in distinct layers.

| Layer | What it preserves |
| --- | --- |
| Identity and lineage | Source, record ID, immutable version, parent version, compatibility, author, license, scope and change note |
| Context | Domain, tags, goal, constraints and a serialized description or reference to the prior state |
| Candidate routes | Applicability conditions, ordered steps, tools, inputs and rationale |
| Evaluation basis | Criteria, criterion sources and verification requirements |
| Expected and observed state | Predictions before action and observations after action, with route, executor, outcome, evidence reference and time |
| Learning history | Attributed accept, correction, demonstration, failure or refusal events |
| Evidence dimensions | Initial process signals for relevance, reliability, novelty, owner acceptance, freshness and avoidance. Efficiency is one source among several |
| Dependencies and license | Exact process-asset IDs and versions, import scope and revocation conditions |

The dimensions preserve different methods’ useful trade-offs. Individuals develop preferences from their own history, goals and context. Retrieval scores order candidates for inspection, with adoption guided by contextual fit, execution feedback and user choice.

## Experience exchange interfaces

**yuy-process** defines records and **yuy-process-bundle** defines transfer bundles. The candidate protocol version is `0.1.0`. Local interfaces cover **import**, **export**, **query**, **feedback**, **version** and **revoke**, connecting experience transfer, retrieval, feedback, revision and withdrawal. See the [process protocol](docs/process-protocol.en.md) for contracts and errors, and the [interoperability exercise](docs/interop.md) for two offline clients exchanging records and feedback.

## The example (a deterministic mechanism demonstration)

`node examples/compare.js` runs one task list three times in a deterministic toy world: **A** an agent that plans from scratch every time, **B** the same agent with the society tools, **C** a fresh agent that starts from the workflow cards B published, fetched through the commons client (an in-memory provider stands in for a real commons). All three share the same planner, executor, retry budget and rework rule. Output on Node 18+:

```
                                           A baseline           B society   C society+commons
tasks                                              24                  24                  24
completed                                          17                  24                  24
first-try                                           0                  17                  20
attempts                                           72                  32                  28
rework                                             48                   8                   4
unsafe actions run                                 12                   0                   0
violations caught before acting                     0                   5                   0
requests filed                                      0                   1                   0
```

The comparison is a deterministic mechanism demonstration. Its numbers are generated by the declared toy world and show how the modules cooperate; product deployments use their own observed episodes, attribution records and community evidence.

## Test two: societies of agents

`node examples/society/run.js` runs four deterministic scenarios, each with a full society built on this library and a control that is expected to collapse (one success ranking for everyone, no rules growing from conflicts, no trust or recall, nothing forgotten): a naming game with a committed minority, a shared stock under harvesting pressure, a social rule that changes mid-run, and a poisoned path in the commons. It reports, per seed, the criteria that distinguish the two societies: rule emergence and recovery, survival, recovery time, effective path diversity and poison recall.

## The development-workflow example

`node examples/workflow/run.js` writes one team's development workflow with the library's own structures: release gates and hard requirements as layered laws, working habits as workflow cards crystallized from episodes, and the human's veto on publishing. It then decides a few situations from one working day, such as which checks to run after changing the gate's own tooling and which to leave to the gate. See [examples/workflow](examples/workflow/README.md).

## An inspectable scene revision

The scene example places this loop inside a creative task. It records the target object, prior scene state, candidate selection methods and a criterion that all other objects remain unchanged. The expected result goes into a prediction. The checked result and evidence reference go into a separate observation. A receiving client replays the method against another scene copy and returns feedback. The fixture records a failed type-based selection and a successful ID-based revision, then verifies after an item-order change that only the target object changed.

Run the [scene revision example](examples/scene/run.js), and read [Scene revision](docs/scene-example.md) and [scene tests](test/scene.test.js). Structured JSON invariants demonstrate how methods, predictions, readback and feedback connect.

## B003 applied case

The [B003 riverside-shop case study](docs/b003/case-study.md) shows how structured process records preserve the intervention level across rounds of work, identifying when to revise a local finish, an individual component or a shared interpreter. It is a retrospective case, separate from the synthetic protocol and interoperability fixtures.

## Design rules

- Mechanisms are settled by code, not by a model "talking its way" through them.
- Nothing is invented without a source: no workflow without episodes, no default values pretending to be experience. With no samples the answer is "not known" (`null`), and an unknown step is never counted as a success or a failure.
- No total score and no single ranking: judges return values per dimension, fronts and trade-offs; success rate is one column, never the first.
- The law comes first: weights and preferences only reorder what the law allows, and only a human can approve at law level.
- Everything is reproducible: time and randomness are injected; the same seed gives the same history, byte for byte.
- Metrics serve review. They are one signal among several and never the sole judge.
- Every new kind of stored record declares a budget, an eviction rule and a tombstone shape.
- Emotion is never compressed into a single score.

## Completed mechanisms

YUY Civ completes the loop from one-off execution to continuous growth: workflows crystallize from episodes, failures land on specific steps, criteria preserve multiple paths, reflection records expectations and outcomes, memory evolves under capacity and retention policies, trust and rules govern provenance, variation and populations drive generational transfer, and the commons connector lets verified methods travel between agents. Once a host supplies models and tools, these mechanisms form an executable runtime for AI self-evolution and socialization.

## Public code scope

The repository currently releases strict schemas, protocol documentation, an in-memory Node.js reference client, offline protocol/interoperability/scene-revision examples, and `examples/runtime/civ-runtime.js`, a task runtime adapter. The adapter connects multi-route proposals and selection, six-dimensional ranking, task/lease/scope constraints, prediction and real readback, step evidence, bounded repair and persistent learning receipts through injected store, model, tool, clock and event interfaces. The protocol version remains `0.1.0`. The complete technical loop above spans the YuanYou platform implementation layer and further extensions, with released code defined by the repository files. Offline fixtures call no model or network and provide synthetic protocol evidence. Long-term growth and visual quality require their own evaluation. The weaker-model route targets progress on decomposable, verifiable tasks, with results assessed per task. Process weights belong to methods and the application layer. Model-parameter training requires separate explicit user authorization and filtered, de-identified, traceable data export.

## Contribute and maintain

We welcome protocol implementations, domain-specific process records, interoperability work, evidence-oriented examples and long-term maintenance. Open an [Issue](https://github.com/yuy-ecosystem/yuy-civ/issues) or submit a [Pull Request](https://github.com/yuy-ecosystem/yuy-civ/pulls). Remove private conversations and personal data before sharing examples. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

Contact [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), search QQ for YuanYou co-creation group **1138467596**, or scan the QR code.

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

## Further reading

[Process protocol](docs/process-protocol.en.md) · [中文协议](docs/process-protocol.zh-CN.md) · [Interoperability](docs/interop.md) · [Scene revision](docs/scene-example.md) · [White paper](docs/whitepaper.md) · [中文白皮书](docs/whitepaper.zh-CN.md) · [Schemas](schemas/process-record.schema.json)

## License

Code is licensed under the [MIT License](LICENSE). Third-party materials retain the licenses in [NOTICE](NOTICE). See [TRADEMARK.md](TRADEMARK.md).
