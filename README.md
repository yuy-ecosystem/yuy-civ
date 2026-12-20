# yuy-civ — AI self-evolution, metacognition and social collaboration

[English](README.md) · [简体中文](README.zh-CN.md)

**yuy-civ develops the architecture and implementation path for AI self-evolution, metacognition and social collaboration.** It connects goals, candidate methods, execution, real environment feedback, step-level attribution and evolving experience into a growth loop. AI can improve how it selects methods, performs work and verifies results as it completes tasks. Process records give this system inspectable, reusable, revisable and permissioned units of experience.

In the YuanYou ecosystem, [yuy](https://github.com/YIncg03/yuy) is the main open-source project, collection of product capabilities, ecosystem hub and developer entry point for personal AI, models, tools, plugins, creation and worlds. [data-engine](https://github.com/YIncg03/data-engine) supplies general data expression for editable objects, state, relationships and generation processes. yuy-civ organizes method selection, scoped execution, feedback attribution, evolving experience and social exchange. The repositories work independently or together.

## Growth through task delivery

Individual growth makes workflows, steps, hypotheses, strategies and applicability conditions explicit. Feedback from execution can revise a method’s structure, evidence confidence, selection tendency and individual preference. Process structure captures how to act. Process weights guide when to choose a method, how much confidence to place in it and where verification deserves priority. Both evolve with experience.

Metacognition regulates this loop. A system develops a representation of its capabilities, uncertainty and method dependencies, then chooses what to learn, what to change, what to verify and when to explore, reuse or ask for help. Method selection, verification habits, memory selection and evaluation criteria themselves become objects of reflection and revision.

Experience from stronger models is an optional accelerator. A weaker model can form an independent growth loop through tools, environment feedback, process attribution and accumulated experience. On decomposable, verifiable tasks, this route aims to bring its delivered work progressively closer to stronger-model quality. As the ecosystem matures, individuals can combine, revise and test new methods, then circulate them with provenance and applicability conditions, turning individual growth into social knowledge accumulation.

## The civ technical loop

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

## Social collaboration

Cooperation history, feedback from others, changes in trust, coupled relationships, rule conflicts and negotiation outcomes can all become new process records. Individuals are shaped by their social context and also shape it. Methods travel through transmission, variation and selection. Provenance, applicability conditions, derivation, licensing and downgrade-on-revocation keep cultural accumulation traceable.

Authors choose scope and license. Receivers apply their own authorization, provenance, dependency, license and evidence policies, test a method in a new context, and return attributed feedback as a new version. A withdrawal tombstone takes precedence over replaying an older bundle. It blocks local retrieval and redistribution and affects dependent assets.

## Experience exchange interfaces

**yuy-process** defines records and **yuy-process-bundle** defines transfer bundles. The candidate protocol version is `0.1.0`. Local interfaces cover **import**, **export**, **query**, **feedback**, **version** and **revoke**, connecting experience transfer, retrieval, feedback, revision and withdrawal. See the [process protocol](docs/process-protocol.en.md) for contracts and errors, and the [interoperability exercise](docs/interop.md) for two offline clients exchanging records and feedback.

## An inspectable scene revision

The scene example places this loop inside a creative task. It records the target object, prior scene state, candidate selection methods and a criterion that all other objects remain unchanged. The expected result goes into a prediction. The checked result and evidence reference go into a separate observation. A receiving client replays the method against another scene copy and returns feedback. The fixture records a failed type-based selection and a successful ID-based revision, then verifies after an item-order change that only the target object changed.

Run the [scene revision example](examples/scene/run.js), and read [Scene revision](docs/scene-example.md) and [scene tests](test/scene.test.js). Structured JSON invariants demonstrate how methods, predictions, readback and feedback connect.

## B003 applied case

The [B003 riverside-shop case study](docs/b003/case-study.md) shows how structured process records preserve the intervention level across rounds of work, identifying when to revise a local finish, an individual component or a shared interpreter. It is a retrospective case, separate from the synthetic protocol and interoperability fixtures.

## Run the offline examples

Requires Node.js 22 or newer. Run these commands from the repository root.

~~~sh
npm test
npm run example:runtime
npm run example:protocol
npm run example:interop
npm run example:scene
~~~

The tests and examples use local synthetic fixtures in Node.js to demonstrate self-contained protocol flows. See the [protocol example](examples/protocol/reference-client.js), [interoperability example](examples/interop/run.js) and [scene example](examples/scene/run.js).

## Public code scope

The repository currently releases strict schemas, protocol documentation, an in-memory Node.js reference client, offline protocol/interoperability/scene-revision examples, and `examples/runtime/civ-runtime.js`, a task runtime adapter. The adapter connects multi-route proposals and selection, six-dimensional ranking, task/lease/scope constraints, prediction and real readback, step evidence, bounded repair and persistent learning receipts through injected store, model, tool, clock and event interfaces. The protocol version remains `0.1.0`. The complete technical loop above spans the YuanYou platform implementation layer and further extensions, with released code defined by the repository files. Offline fixtures call no model or network and provide synthetic protocol evidence. Long-term growth and visual quality require their own evaluation. The weaker-model route targets progress on decomposable, verifiable tasks, with results assessed per task. Process weights belong to methods and the application layer. Model-parameter training requires separate explicit user authorization and filtered, de-identified, traceable data export.

## Contribute and maintain

We welcome protocol implementations, domain-specific process records, interoperability work, evidence-oriented examples and long-term maintenance. Open an [Issue](https://github.com/YIncg03/yuy-civ/issues) or submit a [Pull Request](https://github.com/YIncg03/yuy-civ/pulls). Remove private conversations and personal data before sharing examples.

Contact [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), search QQ for YuanYou co-creation group **1138467596**, or scan the QR code.

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain the licenses in [NOTICE](NOTICE). See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [TRADEMARK.md](TRADEMARK.md).

Explore the supporting documents below.

 [Process protocol](docs/process-protocol.en.md) · [中文协议](docs/process-protocol.zh-CN.md) · [Interoperability](docs/interop.md) · [Scene revision](docs/scene-example.md) · [White paper](docs/whitepaper.md) · [中文白皮书](docs/whitepaper.zh-CN.md) · [Schemas](schemas/process-record.schema.json)
