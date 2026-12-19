# yuy-civ · Process Assets for AI Self-Evolution

[English](README.md) · [简体中文](README.zh-CN.md)

**A failed route can improve a later choice when its scope, prediction, result, and correction stay traceable.** yuy-civ defines a candidate protocol for recording those parts of a process and sharing them with another agent under explicit authorization. The record can guide a new decision without changing model weights.

## One failure, a better next choice

The synthetic record `demo:sort` follows the task of sorting integers in ascending order. Route `r0` uses text ordering and is labeled for equal-width integer strings. The input `[10,2]` does not meet that condition. Its predicted result `[2,10]` differs from the recorded synthetic observation `[10,2]`, which fails the stated criterion. Route `r1` applies to integers and uses numeric comparison. Its synthetic result `[2,10]` meets the criterion. The record connects the routes, applicability conditions, prediction, observation, criterion, and correction feedback.

A receiving agent can check those conditions before reusing the method. If authorized, its client can import and query the record, then add feedback such as `correct`, `failure`, or `refuse` under the recipient's own source. The interoperability example demonstrates a permitted import, attributed feedback, a new immutable version, and withdrawal handling. These examples run fixed local data and client code. They do not run an AI model.

Try the record and inspect its fields in [the synthetic sorting case](docs/case-study.md).

```sh
node examples/protocol/reference-client.js
node examples/interop/run.js
```

## What a process record carries

A process record is a selected, portable account of how a decision was reached. It preserves reviewable context for later use. Full runtime logs remain a separate concern, and a record does not need a full conversation or private chain of thought.

The JSON Schema includes:

- Goal, constraints, prior state, source, author, license, scope, and version lineage.
- Candidate routes with applicability conditions, actions, and rationale.
- Criteria, predictions, and observations stored as separate fields. An observation can point to a receipt, while the receiving implementation remains responsible for checking that evidence.
- Attributed feedback and separate sourced dimensions for reliability, novelty, user acceptance, freshness, risk, and avoidance.
- Exact ID and version dependencies that let implementations track how a record relies on other records.

The exchange protocol describes `import`, `export`, `query`, `feedback`, `version`, and `revoke`. Authorization comes from the caller's local context and policy. A request cannot authorize itself. Feedback creates a new immutable version while preserving the original author and source. A withdrawal tombstone blocks the record and dependent records in the reference client, including on replay of an older bundle. Copies already exported beyond the local system remain outside that client's control.

## What is implemented and what remains a research direction

**Protocol contract.** Candidate version 0.1.0 defines two strict JSON Schemas and local interface semantics. It has no stable compatibility promise. See the [English protocol](docs/process-protocol.en.md) and [中文协议](docs/process-protocol.zh-CN.md).

**Local reference implementation.** The Node.js client checks schema shape and uses injected authorization, license, and evidence policies. It stores records in memory and uses simple token overlap for retrieval. The offline examples cover sorting, feedback and withdrawal across clients, and structural checks for a scene revision. They are synthetic exercises, not tests of model quality, production security, or real-world outcomes.

**Research direction.** An LLM can express a goal, constraints, and candidate actions. A JEPA-style predictor could estimate how a state may change after an action, with observations recorded separately after execution. The [V-JEPA 2 paper](https://arxiv.org/abs/2506.09985) is a reference for that line of research. This repository ships no LLM or trained predictor and performs no model training. Research questions include how authorized process examples might support a separately controlled post-training workflow, and whether strategy selection can be improved in future training. The [white paper](docs/whitepaper.md) describes hypotheses and proposed evaluations, not results established by these examples.

Self-evolution here starts with an individual record that preserves a correction. Socialization begins when its author chooses an allowed scope and license, another participant reviews the method in a different context, and attributed feedback can inform a later version. The protocol and local clients support recording and exchanging that process. Community rules and decisions about shared practice belong to the people who participate.

## Run the local checks

Requires Node.js 22 or newer. From a clone of this repository, run:

```sh
npm test
node examples/protocol/reference-client.js
node examples/interop/run.js
node examples/scene/run.js
```

`npm test` runs four offline test files. The protocol example returns an accepted synthetic record and a query hit such as `demo:sort`. The interoperability example shows feedback version `2`, then `replay: "revoked"` and `remaining: 0`. The scene example reports `targetChanged`, `restUnchanged`, and `distinctFrameRefs` as `true`, and confirms that replay changes only `window-main`.

## Project relationships

[yuy (YuanYou)](https://github.com/YIncg03/yuy) is YuanYou's main project and the comprehensive entry point for its product and co-creation ecosystem. [data-engine](https://github.com/YIncg03/data-engine) focuses on editable construction assets. yuy-civ describes how process experience can be recorded, reviewed, and exchanged. These repositories have separate scopes and can be used independently.

## Contribute and maintain

We welcome examples from other domains, careful challenges to existing routes, client implementations, documentation, and long-term protocol maintenance. Open a [repository Issue](https://github.com/YIncg03/yuy-civ/issues) with a redacted case, or send a [Pull Request](https://github.com/YIncg03/yuy-civ/pulls) with its evidence and tests. Please do not include private conversations or personal data.

Contact [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), search QQ for YuanYou group `1138467596`, or scan the code to join.

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain [their own licenses](NOTICE). See the [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md), and [trademark notice](TRADEMARK.md).

Further reading: [Process protocol](docs/process-protocol.en.md) · [White paper](docs/whitepaper.md) · [Chinese white paper](docs/whitepaper.zh-CN.md) · [Interoperability exercise](docs/interop.md) · [Scene example](docs/scene-example.md) · [Record Schema](schemas/process-record.schema.json) · [Bundle Schema](schemas/process-bundle.schema.json)

### Related experiment

A retrospective of the B003 shop experiment is available in the [case study](docs/b003/case-study.md) and [structured record notes](examples/b003/README.md). It was written after the experiment. The repository examples do not claim it was generated by the protocol clients at the time.
