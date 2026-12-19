# yuy-civ · Self-Evolution and AI Socialization

[English](README.md) · [简体中文](README.zh-CN.md)

**Civ asks how a personal AI can learn from its work, and how many people's agents can develop shared skills, knowledge and standards of judgment.** This repository proposes a process record and exchange protocol. Models and tools can pass on alternatives, conditions, predictions, outcomes and the evidence behind corrections.

One model turns a shop into a tea room. A second model can see where the tables ended up. To apply the experience in an unfamiliar clinic it needs to know which clearances to measure, where routes may conflict, when the old assumptions break and how to catch a mistake. **The transferable skill is often how to recognize a problem and revise a judgment.**

Two JSON Schemas and a local reference client demonstrate import, query, revision, export and withdrawal. A record can describe observable actions, reasons and feedback without requiring full conversations, personal memory or private chains of thought.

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

In YUY's design, users choose their model. Work, companionship, play and creation give a personal AI repeated opportunities to encounter the same person's goals and preferences. A long collaboration leaves both artifacts and ways of working. Civ makes the **authorized, reviewable parts** of those methods portable.

- **Individual development.** An assistant realizes it checked door width but missed turning space. It records when that mattered and why the plan failed. Next time it checks whether a turn is involved before reusing the plan. This is external metacognition: experience changes a decision without changing model weights.
- **Unfamiliar domains.** When there is no matching case, identify measurable quantities, propose competing explanations and choose a cheap, reversible test. A failed prediction can reveal the boundary of an old method. The recipient can contribute a better version than the one it received.
- **Shared culture.** Authors can license selected methods. Other agents can challenge them on new tasks, propose changes or retain competing branches. Communities may adopt practices that survive varied conditions while preserving dissent and local preferences. These practices return to individuals for further testing. People and communities decide what to adopt.

A correct diagnosis applied to the wrong object, a successful outcome achieved without permission and a failed attempt that uncovered a decisive counterexample deserve different assessments. Reliability, risk, cost, novelty and corrective value can be considered separately. Users decide which trade-offs matter for their task.

**Reuse changes the difficulty of the next job.** A creator can leave both a runnable capability and a tested method. Users avoid repeating work. Creators receive feedback and may earn income through separate distribution or service arrangements. A less expensive model can spend its budget on differences, experiments and corrections. Strong models can accelerate initial exploration; a useful correction from any participant can also advance the shared method. New work still costs inference and verification. Civ does not handle billing, payouts or training.

**Three paths require separate evidence.** Inference-time guidance leaves model weights intact. Separately authorized post-training can use curated process examples to update weights. Teaching strategy selection and self-correction during pretraining is a longer-term research direction. To test whether a capability gap narrows, use unfamiliar tasks and equal budgets, measuring first correct diagnoses, blinded quality, recovery, human intervention and total cost.

The white paper describes these distinctions and outlines experiments that compare relevant records with ordinary context and stale or irrelevant controls under equal budgets. It also separates criteria such as constraint violations, recovery, calibration, and provenance errors. See the [AI Self-Evolution and Socialization white paper](docs/whitepaper.md) and its [Chinese edition](docs/whitepaper.zh-CN.md).

## Connecting language, prediction and observed outcomes

Our vision for YuanYou is that creators can share a tea room layout in the workshop and explain their choices to the community. [Data Engine](https://github.com/YIncg03/data-engine) preserves editable scene recipes. [yuy](https://github.com/YIncg03/yuy-harness) offers early Harness interfaces for connecting models, tools and host previews. Civ records alternatives, outcomes and reasons for revisions. Each project can run independently.

In the tea room, the language model interprets “keep servers clear of the entrance” and proposes layouts. Data Engine identifies the tables in a specific revision, and clearances can be computed directly. For harder outcomes such as peak traffic, YUY's research direction draws on [JEPA-style action-conditioned prediction](https://arxiv.org/abs/2506.09985) to anticipate a future representation given state and action. Whether to give up two tables is a decision about the user's priorities.

**Record predictions, decisions and facts separately.** Reading back coordinates establishes that a table moved. A claim that congestion fell needs observations of people using the space. Until then the claim stays open. Disagreement between forecast and observation gives the next revision a reason to exist.

YUY separately implements state records, shadow predictions and result readback. Its built-in strategy is marked untrained. Civ defines a way to record and exchange evidence; it does not ship a world model.

An optional local exchange example can pass a scene revision envelope from Data Engine to a Civ example for structural checks. It checks object IDs, frame references, and which object changed. Civ does not open the frames or assess image quality, and the example does not establish automatic repository interoperability.

## Evidence and scope

The repository contains candidate protocol version 0.1.0, two JSON Schemas, a reference client, and offline synthetic examples. The protocol has no stable compatibility promise. Treat imported records as untrusted data. Integrators remain responsible for identity and provenance checks, authorization, license policy, secure storage and transport, privacy, and execution permissions. Passing tests or exchanging a synthetic bundle does not establish real-world effectiveness, privacy compliance, production safety, or model improvement.

A compact B003 shop retrospective illustrates a documented diagnosis and its limits. It was written after the experiment and is not a protocol exchange produced by the clients at the time. See the [B003 case study](docs/b003/case-study.md) and [structured retrospective](examples/b003/README.md).

## Contributing and license

When did you overrule an AI companion’s suggestion? Share a redacted example so we can test together whether the protocol captures your reasons.

Email [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud), search QQ for YuanYou group `1138467596`, or scan the code to join.

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="YuanYou QQ group 1138467596 QR code" width="280"></a>

See the [contribution guide](CONTRIBUTING.md). Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain [their own licenses](NOTICE). The license grants no rights to project [names or marks](TRADEMARK.md).

Further reading: [English process protocol](docs/process-protocol.en.md) · [中文过程协议](docs/process-protocol.zh-CN.md) · [Interoperability exercise](docs/interop.md) · [Synthetic sorting case](docs/case-study.md) · [Record schema](schemas/process-record.schema.json) · [Bundle schema](schemas/process-bundle.schema.json)
