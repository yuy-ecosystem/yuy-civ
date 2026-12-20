# yuy-civ — AI self-evolution, metacognition and social collaboration

[English](README.md) · [简体中文](README.zh-CN.md)

**yuy-civ turns the process behind an AI method into an object that can be recorded, inspected, reused, challenged and withdrawn.** It focuses on more than an answer. A process asset preserves the goal, constraints, candidate routes, applicability conditions, predictions, observations, execution steps, evidence and responses from other practitioners.

Within YuanYou, yuy connects people, models and tools, data-engine stores editable construction data, and yuy-civ records how a method is selected, verified, revised, exchanged with consent and improved. yuy-civ is independently implementable and can also serve as the process-experience layer of a creation platform.

## From experience records to a self-evolution loop

Individual growth makes workflows, steps, hypotheses, strategies and applicability conditions explicit. After an execution, feedback can be attributed to the quality of observation, the validity of a hypothesis, the adequacy of verification, the order of execution or the choice of tool. The relevant method can then be revised in structure, confidence, invocation tendency and application-level preference. These weights belong to the process. They are not direct updates to base-model parameters.

Metacognition is the theoretical through-line. A growing system needs an evolving self-representation of capability boundaries, uncertainty and method dependencies, together with meta-choices about what to learn, which method to choose, where to verify, when to explore, when to reuse, when to ask for help and how to allocate a limited budget. A deeper loop reflects on and revises method choice, verification habits, memory selection and evaluation criteria.

High-quality experience from a strong model can accelerate growth, but self-evolution does not depend on a strong model. A weaker model, tool execution, feedback from a real environment, process attribution, accumulated methods and social collaboration can form the basic growth loop. For decomposable, verifiable and accumulable tasks, the direction is to let a weaker model progressively deliver work closer to the quality of a stronger model. This is an engineering and research direction, not a claim that every model must converge to every stronger model.

## Process objects and evidence

A CIV record separates the state needed to revisit a decision:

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

The dimensions are not collapsed into a single community ranking. Individuals can make different trade-offs based on experience, goals and context, preserving diversity. Retrieval scores order candidates. They are not success probabilities, quality verdicts or community consensus.

## Social collaboration

Socialization is not a public leaderboard. Cooperation history, feedback from others, changes in trust, coupled relationships, rule conflicts and negotiation outcomes can all become new process records. Individuals are shaped by their social context and also shape it. Methods travel through transmission, variation and selection. Provenance, applicability conditions, derivation, licensing and downgrade-on-revocation keep cultural accumulation traceable.

Authors choose scope and license. Receivers apply their own authorization, provenance, dependency, license and evidence policies, test a method in a new context, and return attributed feedback as a new version. A withdrawal tombstone takes precedence over replaying an older bundle. It blocks local retrieval and redistribution and affects dependent assets.

## Protocol and current public implementation

The repository publishes the **yuy-process** record format and **yuy-process-bundle** transfer bundle. The candidate protocol version is `0.1.0`. Schemas reject undeclared fields. Predictions and observations are separate. Observations can be marked synthetic or observed and can report pass, fail or partial against a criterion.

The public Node.js reference client provides:

- In-memory records, versions and withdrawal tombstones.
- Schema validation and injectable authorization, license and evidence policies.
- Token-overlap retrieval by text and metadata.
- Versioned feedback, source lineage and withdrawal handling.
- Offline protocol, producer/consumer interoperability and structured scene-revision examples.

These are the runnable implementations in this repository. Deployments choose their own model training, cloud storage, identity, provenance, transport and governance. Retrieving a record does not automatically change model parameters. Only with explicit user authorization may a deployment export filtered, de-identified and traceable samples to a training environment selected by the user.

## Lifecycle — capture, reuse, feedback, evolve

1. Capture the goal, constraints, prior state, candidate routes, applicability conditions, criteria and predictions.
2. Validate the record or bundle and apply the importer’s authorization, provenance, license, dependency and evidence checks.
3. Retrieve candidates locally by text or metadata and review whether the context matches.
4. Reuse a route in the new context through the receiver’s own tools and permissions.
5. Record the post-action observation, executor, criterion, outcome, evidence reference and time.
6. Return an accept, correction, demonstration, failure or refusal as a new version that keeps the history.
7. Exchange permitted records or withdrawal tombstones, enforcing revocation precedence and dependency blocking.

The local interfaces are **import**, **export**, **query**, **feedback**, **version** and **revoke**. See the [process protocol](docs/process-protocol.en.md) for the full contract and errors, and the [interoperability exercise](docs/interop.md) for two offline clients exchanging records and feedback.

## An inspectable scene revision

The scene example places this loop inside a creative task. It records the target object, prior scene state, candidate selection methods and a criterion that all other objects remain unchanged. The expected result goes into a prediction. The checked result and evidence reference go into a separate observation. A receiving client replays the method against another scene copy and returns feedback. The fixture records a failed type-based selection and a successful ID-based revision, then verifies after an item-order change that only the target object changed.

Run the [scene revision example](examples/scene/run.js), and read [Scene revision](docs/scene-example.md) and [scene tests](test/scene.test.js). It checks structured JSON invariants. It is not a renderer or visual-quality test.

## B003 applied case

The [B003 riverside-shop case study](docs/b003/case-study.md) shows how structured process records preserve the intervention level across rounds of work: a local finish, an individual component or a shared interpreter. It is a retrospective case, separate from the synthetic protocol and interoperability fixtures.

## Run the offline examples

Requires Node.js 22 or newer. From the repository root:

~~~sh
npm test
npm run example:protocol
npm run example:interop
npm run example:scene
~~~

The tests and examples use local synthetic fixtures and Node.js. They do not call a model or a network service. See the [protocol example](examples/protocol/reference-client.js), [interoperability example](examples/interop/run.js) and [scene example](examples/scene/run.js).

## Contribute and maintain

We welcome protocol implementations, domain-specific process records, interoperability work, evidence-oriented examples and long-term maintenance. Open an [Issue](https://github.com/YIncg03/yuy-civ/issues) or submit a [Pull Request](https://github.com/YIncg03/yuy-civ/pulls). Remove private conversations and personal data before sharing examples.

Contact [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), search QQ for YuanYou co-creation group **1138467596**, or scan the QR code:

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain the licenses in [NOTICE](NOTICE). See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [TRADEMARK.md](TRADEMARK.md).

Further reading: [Process protocol](docs/process-protocol.en.md) · [中文协议](docs/process-protocol.zh-CN.md) · [Interoperability](docs/interop.md) · [Scene revision](docs/scene-example.md) · [White paper](docs/whitepaper.md) · [中文白皮书](docs/whitepaper.zh-CN.md) · [Schemas](schemas/process-record.schema.json)
