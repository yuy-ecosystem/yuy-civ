# yuy-civ — A Protocol for Reusable Process Experience

[English](README.md) · [简体中文](README.zh-CN.md)

**CIV makes the reasoning behind a method portable: what the situation was, when a route applies, what it was expected to do, what happened, and how another practitioner responded.** Instead of exchanging raw conversations or isolated answers, it records selected process experience as attributable, versioned assets that people and clients can inspect, reuse, challenge, and revise.

A process record separates **context, candidate routes, criteria, predictions, observations, feedback, and evidence references**. A receiving client can evaluate applicability before reuse, record its own outcome afterward, and return attributed feedback as a new version. This creates an auditable path from individual correction to cross-context collaboration without treating model output as verified fact.

## A decision trace, not an answer archive

A CIV record captures the structure needed to revisit a decision:

| Record layer | What it preserves |
| --- | --- |
| Identity and lineage | Source, record ID, immutable version, parent version, compatibility declaration, change note, author, license, and scope |
| Context | Domain, tags, goal, constraints, and a serialized description or reference for the prior state |
| Candidate routes | Each route’s applicability conditions and ordered actions, including tool, input, and rationale |
| Evaluation basis | Criteria with descriptions and their sources |
| Expected and observed state | Predictions tied to a route and predictor; separate observations tied to a route, criterion, outcome, executor, evidence reference, and time |
| Learning history | Attributed accept, correction, demonstration, failure, or refusal events |
| Evidence dimensions | Separately sourced reliability, novelty, user acceptance, freshness, risk, and avoidance values |
| Dependencies | Exact process-asset IDs and versions required by this record |

Records use the yuy-process format; transfer bundles use yuy-process-bundle and carry records plus tombstones identified by record ID, source, revocation time, and reason. The record schema keeps predictions distinct from observations. An observation can be marked synthetic or observed and can report pass, fail, or partial against a criterion. A label or evidence-reference string does not authenticate itself: the receiving implementation decides whether a receipt is trustworthy within its own trust boundary. The schemas are strict and versioned; candidate protocol 0.1.0 rejects undeclared fields. See the [record schema](schemas/process-record.schema.json), [bundle schema](schemas/process-bundle.schema.json), and [protocol specification](docs/process-protocol.en.md).

## Lifecycle: capture, reuse, feedback, evolve

A process asset moves through a controlled lifecycle:

1. **Capture a decision.** Describe its goal and constraints, the prior state, alternative routes, applicability conditions, criteria, predictions, and any available observations.
2. **Validate and authorize.** Validate the record or bundle against the schemas. Importers apply their own caller authorization, source and provenance checks, license policy, dependency checks, and evidence verifier.
3. **Index and retrieve locally.** Query by text and metadata such as ID, source, domain, license, and tags. Retrieval supplies candidates for review; the consumer decides whether the context matches.
4. **Reuse under the new context.** Inspect the route’s conditions and criteria, then apply it through the recipient’s own tools and permissions.
5. **Record what happened.** Keep the pre-action prediction separate from the post-action observation and its executor, criterion, outcome, evidence reference, and timestamp.
6. **Return attributable feedback.** Append an accept, correction, demonstration, failure, or refusal from the responding source. Feedback creates a new immutable version, preserving the original author and source while retaining prior versions.
7. **Exchange or withdraw.** Export permitted records and tombstones in a bundle. A withdrawal tombstone takes precedence over an older replay, blocks local retrieval and redistribution, and also blocks dependent assets. Copies already exported beyond a receiver’s control remain governed by their own custodians.

The local interfaces are **import**, **export**, **query**, **feedback**, **version**, and **revoke**. Authorization comes from implementation-held context and policy, never from a claim inside the request. The full operation contract and error behavior are in the [protocol specification](docs/process-protocol.en.md); the [interoperability exercise](docs/interop.md) shows two offline clients exchanging records and feedback.

## The technical idea behind self-evolution and socialization

**Individual improvement becomes traceable.** When a route fails or needs correction, the record can retain the relevant applicability conditions, criterion, observation, and correction event. A later task can retrieve that history as inference-time context. Reusing a record does not itself alter model parameters; it gives the current model inspectable material for its next decision.

**Shared practice grows through consent and evidence.** An author chooses the record’s scope and license. A receiving client applies its local authorization and license policy, tests the route in its own context, and can return feedback under its own source. The new version preserves provenance and the earlier history, so the method can travel while context-specific results remain attributable.

**Retrieval is not consensus.** The Node.js reference client uses in-memory storage and simple token-overlap scoring. Scores rank textual matches; they are not success probabilities, quality judgments, endorsements, or community votes. Reliability, novelty, user acceptance, freshness, risk, and avoidance are distinct sourced dimensions. Review and adoption of shared practice belong to the participating people and the policies they choose.

## A scene-construction workflow

CIV can carry structured experience for creative work as well as general decision tasks. The scene example demonstrates a narrow, inspectable revision loop:

- Record the target, prior scene state, intended change, candidate selection methods, and the criterion that the rest of the scene must remain unchanged.
- Keep the expected result in predictions and the checked result in a separate observation with an evidence reference.
- Let a receiving client replay the method against a separate local scene copy, then record feedback under the receiving source.
- Exchange the resulting version and, when needed, propagate a withdrawal tombstone.

Run the [scene revision example](examples/scene/run.js). Its synthetic fixture records one failed type-based selection and a successful ID-based revision, then checks that only the target object changed, including after the receiving scene’s item order changes. It checks structured JSON invariants; it is not a renderer or visual-quality test. The complete example is documented in [Scene revision](docs/scene-example.md) and exercised by [scene tests](test/scene.test.js).

## What this repository provides

| Layer | Included here |
| --- | --- |
| Protocol | Candidate 0.1.0 record and bundle schemas, local interface semantics, versioning, authorization and evidence boundaries |
| Node.js reference client | In-memory records and tombstones, schema validation, injected authorization/license/evidence policies, token-overlap retrieval, versioned feedback, and withdrawal handling |
| Offline examples | Synthetic protocol, independent producer/consumer interoperability, and a structured scene-revision exercise |
| Research | A proposed architecture in which language models express goals and candidate actions, a predictor estimates possible state changes, and post-action observations remain separate |

The reference client is an implementation aid, not a hosted service. Deployments select their own storage, identity and provenance mechanisms, authorization and license policies, evidence verification, transport, and operational safeguards. The [white paper](docs/whitepaper.md) describes research questions separately from protocol and example behavior; predictions about model capability or social evolution are not presented as experimental outcomes.

## How yuy-civ fits the ecosystem

[yuy](https://github.com/YIncg03/yuy) is the main project and the entry point to the YuanYou product and co-creation ecosystem. [data-engine](https://github.com/YIncg03/data-engine) focuses on editable construction data and scene generation. **yuy-civ focuses on recording, evaluating, versioning, and exchanging process experience.** The three projects have distinct responsibilities; yuy-civ can be implemented and used independently.

## Run the offline examples

Requires Node.js 22 or newer. From the repository root:

~~~sh
npm test
npm run example:protocol
npm run example:interop
npm run example:scene
~~~

The test command runs four offline suites. The examples use local synthetic fixtures and Node.js; they do not call a model or a network service. See the individual [protocol example](examples/protocol/reference-client.js), [interoperability example](examples/interop/run.js), and [scene example](examples/scene/run.js).

## Contribute and maintain

We welcome protocol implementations, domain-specific process records, interoperability work, evidence-oriented examples, and long-term maintenance. Open an [Issue](https://github.com/YIncg03/yuy-civ/issues) or submit a [Pull Request](https://github.com/YIncg03/yuy-civ/pulls). Please remove private conversations and personal data before sharing examples.

Contact [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), find YuanYou QQ group **1138467596**, or scan the QR code:

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

Original content is licensed under [Apache-2.0](LICENSE); third-party materials retain their own licenses in [NOTICE](NOTICE). See the [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md), and [trademark notice](TRADEMARK.md).

Further reading: [Process protocol](docs/process-protocol.en.md) · [中文协议](docs/process-protocol.zh-CN.md) · [Interoperability](docs/interop.md) · [Scene revision](docs/scene-example.md) · [White paper](docs/whitepaper.md) · [中文白皮书](docs/whitepaper.zh-CN.md) · [Schemas](schemas/process-record.schema.json)

### Applied case: B003

The [B003 riverside-shop case study](docs/b003/case-study.md) shows how structured process notes can preserve where to intervene—at a local finish, an individual component, or a shared interpreter—across rounds of work. It is a retrospective case report, distinct from the synthetic protocol and interoperability fixtures.
