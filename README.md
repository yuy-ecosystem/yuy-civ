# yuy-civ · Self-Evolution and AI Socialization

[English](README.md) · [简体中文](README.zh-CN.md)

**Civ is a proposed JSON protocol for exchanging working methods across models and tools.** Records connect alternative approaches, conditions, predictions, observations and corrections. Recipients can inspect why a method worked, where it failed and whether to reuse it.

If you build agents, memory systems or tools for model collaboration, use the two JSON Schemas and local reference client to try importing, querying, revising, exporting and revoking records. The protocol captures reviewable evidence without requiring full conversations or private reasoning traces.

## Try the local examples

Requires Node.js 22 or newer. From a clone of this repository, run:

```sh
npm ci
npm test
node examples/protocol/reference-client.js
node examples/interop/run.js
node examples/scene/run.js
```

The test command runs the repository's four offline test files. The reference-client example prints an accepted synthetic record and a query hit such as `demo:sort`. The interoperability example reports feedback version `2`, then `replay: "revoked"` and `remaining: 0`. The scene example reports `targetChanged`, `restUnchanged`, and `distinctFrameRefs` as `true`, then shows that replay changed only `window-main`. These are local synthetic checks, not measurements of model quality or production security.

Records use model-independent JSON fields, IDs, versions, and interface semantics. A client can present an authorized record to a different model, which must assess whether its conditions and evidence fit the current task. Reuse across models is a protocol goal, not a guarantee that every model understands or benefits from every record.

## How records change through use

Records keep predictions separate from observations, and both separate from feedback. A recipient can append attributed feedback against a specific version. The source can revise the record as a new immutable version or revoke it with a tombstone. Receivers can then stop returning the withdrawn record and its dependent records, including when an old bundle is replayed. A local tombstone cannot erase uncontrolled remote copies.

Evidence remains inspectable. A label such as `observed`, a receipt string, or a passing schema check is not proof by itself. Implementations decide how to verify sources, authorization, licenses, and execution evidence. Reliability, novelty, acceptance, freshness, risk, and pitfall avoidance keep their own meanings and sources. Civ does not collapse them into one success score.

## Relationship to other approaches

| Approach | Main purpose | What a Civ record adds | Boundary |
|---|---|---|---|
| RAG and search | Find material relevant to a prompt | Conditions, candidate routes, criteria, feedback, and revision history | The reference client uses simple token overlap, not semantic retrieval |
| Personal memory | Retain information for later use | Versioned, attributable records that an author may choose to share | Civ provides no memory service or identity system |
| Execution traces | Record events from a tool or runtime | A portable account of goals, alternatives, predictions, and later review | A process record is not a complete runtime log and does not execute actions |
| Training samples | Change model parameters through a training process | Provenance and review context for separately selected samples | Civ does not train models; personal data is not included by default |

## From individual practice to shared methods

An individual can keep local records of useful and failed routes, their conditions, and corrections. Authors may share selected records under stated licenses. Others can inspect the grounds, add attributed feedback, preserve disagreement, or propose a revision. A community can review recurring practices as shared norms while retaining dissent and history.

This is one engineering path for external metacognition: a client supplies selected experience as context so a model can inspect it at inference time. Separately authorized post-training may use user-selected, traceable samples and changes model parameters. Longer-term ideas—including recursive social learning, metacognition learned during pretraining, and weaker models narrowing gaps with stronger models—remain research hypotheses. The protocol and examples do not establish them.

The white paper describes these distinctions and outlines experiments that compare relevant records with ordinary context and stale or irrelevant controls under equal budgets. It also separates criteria such as constraint violations, recovery, calibration, and provenance errors. See the [AI Self-Evolution and Socialization white paper](docs/whitepaper.md) and its [Chinese edition](docs/whitepaper.zh-CN.md).

## Two independent repositories

[Data Engine](https://github.com/YIncg03/data-engine) provides executable construction rules and work data that can be inspected, changed, composed, and read back. Civ records routes, conditions, evidence, feedback, and revisions for people and clients to inspect. They address complementary needs and can run independently. Data Engine does not require Civ, and Civ does not call Data Engine or require the YUY platform.

An optional local exchange example can pass a scene revision envelope from Data Engine to a Civ example for structural checks. It checks object IDs, frame references, and which object changed. Civ does not open the frames or assess image quality, and the example does not establish automatic repository interoperability.

## Evidence and scope

The repository contains candidate protocol version 0.1.0, two JSON Schemas, a reference client, and offline synthetic examples. The protocol has no stable compatibility promise. Treat imported records as untrusted data. Integrators remain responsible for identity and provenance checks, authorization, license policy, secure storage and transport, privacy, and execution permissions. Passing tests or exchanging a synthetic bundle does not establish real-world effectiveness, privacy compliance, production safety, or model improvement.

A compact B003 shop retrospective illustrates a documented diagnosis and its limits. It was written after the experiment and is not a protocol exchange produced by the clients at the time. See the [B003 case study](docs/b003/case-study.md) and [structured retrospective](examples/b003/README.md).

## Contributing and license

See the [contribution guide](CONTRIBUTING.md). Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain [their own licenses](NOTICE). The license grants no rights to project [names or marks](TRADEMARK.md).

Further reading: [English process protocol](docs/process-protocol.en.md) · [中文过程协议](docs/process-protocol.zh-CN.md) · [Interoperability exercise](docs/interop.md) · [Synthetic sorting case](docs/case-study.md) · [Record schema](schemas/process-record.schema.json) · [Bundle schema](schemas/process-bundle.schema.json)
