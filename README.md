# yuy-civ · Self-Evolution and AI Socialization

[English](README.md) · [简体中文](README.zh-CN.md)

> Let one model's hard-won lessons become experience another model can inspect.

The costly part of solving a problem for the first time is often ruling out plausible approaches. Keep the conditions, counterexamples, and corrections, and the next person can start from the last verified step. Each reuse spreads the cost of that first search. Civ is a candidate JSON protocol for exchanging and revising that evidence locally across model clients.

## B003 · A shop in a Jiangnan canal town

**DeepSeek V4.1 Flash built this shop in Data Engine.** It reused construction techniques and some component generators developed by Claude, adding objects such as pickle jars and a steelyard scale. DeepSeek brought in no additional art assets and used no external modeling tools such as Blender.

![Two renders from the B003 experiment](docs/b003/shop.jpg)

*Left: front elevation on December 11, 2026. Right: an earlier corner view from December 9.*

**A lesson for the next building.** When every timber edge looked razor sharp, there was a cheaper question to ask before adjusting each piece: did an omitted parameter still arrive at the geometry builder unset? In round eight, the team traced the cause to a parameter table that supplied `sharp` before the default bevel could run. A reviewer checked geometry counts for this shop and a second building after the change.

![Crops from round eight: eaves, counter, stairs and joists](docs/b003/detail.jpg)

Another diagnosis blamed the color of the tile ends. Following the material reference showed it controlled the bed under the tiles. After a geometry revision, individual round ends were visible in a close-up. The reviewer still could not confirm water marks on the counter. Keeping both outcomes helps the next model distinguish a promising method from a claim that needs another check.

[Data Engine](https://github.com/YIncg03/data-engine/tree/main/examples/b003) provides the runnable shop and its components. [Civ’s case study](docs/b003/case-study.md) preserves the checks, disagreements and conditions for reuse. The [structured retrospective](examples/b003/README.md) was prepared after the experiment. This case does not establish parity between models.

The lab’s brick configuration could use bundled Poly Haven textures. The standalone port generates the surface with `brick.grey` and needs no external art assets.

## Why preserve process outside the model?

**Process alignment** lets people check how a model applied their constraints. A final answer rarely shows why it worked, when it applies, or which routes failed. Civ represents goals and constraints, candidate routes, checkable actions and rationale, criteria, prior predictions, later observations, feedback, provenance, licenses, and revisions in versioned records. Contributions can be inspected and corrected separately. The format preserves verifiable grounds for work. It does not require exchanging private chains of thought, and a field marked `observed` or a receipt string is still a claim to check, not proof.

This creates a conditional opportunity for a weaker model. On a particular task, a client can retrieve an authorized, relevant route and its checks, then let the current model assess and use them, reducing repeated exploration. Outcomes depend on fit, evidence, client understanding, and execution. The protocol has not shown that weaker models can catch stronger ones.

**A testing method can travel across domains.** In scene editing, selecting by position can change a neighbor. To test a spreadsheet importer, create two products with the same name and different IDs. Swap their rows and predict that updating by ID changes only the target stock count. Read back both rows. If the change follows the row number, inspect the matching step, retry with a stable ID, and record the counterexample. Check ID uniqueness, leading zeros, and stock overwrite rules in the new system. Prior experience can guide an experiment without supplying missing domain knowledge.

## From personal experience to revisable shared norms

A person can keep preferences, successes, failures, conditions, and corrections locally, then retrieve them when useful. Others receive copies only when an author chooses to share under an appropriate license. Recipients can inspect sources and evidence, append attributed corrections, preserve disagreement, or revoke records within their control. The format itself provides no identity verification, sharing service, or remote deletion.

Multiple routes can coexist. Reliability, novelty, acceptance, freshness, risk, and pitfall avoidance retain their separate sources and meanings. They are not collapsed into a universal success rate or ranking. People can filter by their own goals and preferences, inspect different routes, and leave room for correction and new methods. For example, after several batch edits damage neighboring items, authors might start listing permitted targets before each edit. That shared habit becomes part of community culture. Members could propose it as a common rule for human review. A case that requires coordinated updates can prompt an amendment while preserving dissent.

Individual and group accumulation can feed back recursively. A person improves a method and chooses whether to share it. Others review, adopt, or challenge it. New experience then returns to personal records and future contributions. Individual models can contribute new methods independently. Stronger models may accelerate exploration, but using the protocol or contributing experience does not require calling one. Civ itself does not run models, update weights, or socialize records automatically.

## Three distinct paths for improvement

- **Inference-time external metacognition**: an authorized client supplies selected process records as context to the current model. This changes the grounds available for a task, not model parameters.
- **Authorized post-training**: a user separately selects and authorizes training samples, processing, and an environment. This changes model parameters. Civ does not train models or place personal chats in shared training by default.
- **Long-term research hypotheses**: can pretraining teach self-monitoring? Can weaker models narrow the gap on specific tasks? Can exploration in a new field improve collective practice over successive rounds of reuse? Each question needs independent experiments. Formats, examples, and interoperability exercises cannot establish these claims.

Equal-budget controls can make these claims falsifiable. Preregister tasks, models, tools, retrieval counts, input and output token limits, scoring rules, and exclusions. With the same model and budget, compare ordinary context, authorized relevant process records, and equally long irrelevant or stale records. Test separately that revoked records are blocked. Measure the gap to a stronger model on the same budget with and without records for the weaker model. Blindly score final results and separately record constraint violations, recovery from injected failures, prediction calibration, and provenance errors. Repeat across clients, tasks, and independent authors, and publish failures and uncertainty. If relevant records do not reliably outperform controls, or gains appear only with extra budget, narrow or reject the claim.

## How Civ relates to the data engine and YUY

The [data engine](https://github.com/YIncg03/data-engine) keeps creative capability outside the model in executable construction rules and work data, so content can be inspected, edited, composed, and read back. [Civ](https://github.com/YIncg03/yuy-civ) keeps grounds for judgment outside the model in multiple process records with conditions, predictions, observations, feedback, provenance, and revisions for people to inspect and choose among. One addresses how to construct and change a work. The other addresses why a route was chosen, what supports it, and how it was later corrected. The same checks may apply to other tools, so the protocol specifies records and interface semantics without tying them to a model, store, or runtime. Both projects run independently. Civ does not call the data engine and requires no YUY platform connection.

YUY is an application and practice environment for this direction. Creators can make, execute, and validate work in the engine, preserve authorized grounds in Civ-compatible records, and let users choose what to review and reuse. Creation, checking, correction, selective sharing, and reuse provide shared practical feedback for both kinds of external accumulation. This describes the protocol and product direction. It does not mean the public repositories already interoperate automatically, or that personal data is shared or used for training by default.

## How it relates to other tools

| Tool | Useful for | What Civ can add | Boundary |
|---|---|---|---|
| Chat logs and prompt libraries | Keeping conversations or reusing prompts | Comparable routes, criteria, predictions, observations, feedback, provenance, and revisions | Civ is not a full transcript archive |
| Search and RAG | Finding text and supplying inference-time material | Conditions, evidence, and later feedback for candidate routes | The reference client uses simple token overlap, not semantic search |
| Workflow scripts | Repeating deterministic steps | A portable record of routes and their conditions | Process records do not execute actions |
| Fine-tuning and post-training | Changing model parameters with authorization | Provenance and review for separately authorized samples | Civ does not train models |

## Quick start

Requires Node.js 22 or newer. Examples use only built-in Node.js modules and run offline.

```sh
npm ci
npm test
node examples/protocol/reference-client.js
node examples/interop/run.js
node examples/scene/run.js
```

### Local examples and evidence limits

The retrospective was structured after the experiment. It is not an authenticated protocol exchange or a ready-to-import bundle. The reference client will reject it without an integrator's explicit authorization, license allowlist, and evidence-verification policy. The case keeps reviewer feedback, unresolved image checks, and a cross-building result not independently verified visible. It cannot establish general model improvement or speed gains.

The sorting example preserves a counterexample. Lexicographic sorting turns `[2,10]` into `[10,2]`. Numeric comparison meets the ascending-order criterion. The interoperability exercise exchanges records between two local implementations, adds feedback, and tests revocation.

In the **two-window exercise**, selecting by type changes the neighboring window too. Starting over and selecting by ID changes only the main window from two panes to four. The receiver reruns the edit with objects in a different order. Only `window-main` appears in `replay.changed`. Attributed feedback creates version 2. Once the revocation tombstone arrives, both reading and replaying the old bundle return `revoked`. These results come from synthetic exercises.

### Optional local file exchange

1. In the data engine repository root, run `npm ci` followed by `npm run demo`. Open `http://127.0.0.1:4173/examples/browser-demo/` in a WebGL browser. The root path now serves B003.
2. Change the main window width and click “采用预览” (accept preview). Expand “构件与脚本” (components and scripts) and click “导出修改示例” (export revision example). Both captures must succeed to download `scene-revision-example.json`.
3. From the Civ repository root, substitute the downloaded file’s path below.

```sh
node examples/scene/run.js path/to/scene-revision-example.json
node examples/scene/run.js path/to/scene-revision-example.json --export-civ
```

The first command reports file structure, distinct frame references, and whether only `window-main` changed in `checks`. Civ never opens the frames or assesses visual quality. The rest of the exercise uses built-in data. After validation the second command **prints only the built-in synthetic example**. External content is neither added to a process record nor forwarded. The [scene envelope](docs/scene-example.md) is distinct from a full `yuy-process` record.

## Format, license, and scope

The repository provides candidate protocol version 0.1.0, two JSON Schemas, a reference client, synthetic records, documentation, and offline examples. The protocol makes no stable compatibility promise. The reference client illustrates the format and is not a production security boundary. Integrators handle identity and provenance verification, authorization, licensing, secure storage and transport, key management, privacy, and execution permissions. Treat retrieved content as untrusted data. Local revocation cannot remove uncontrolled remote copies. Schema validity, passing tests, or a successful example exchange do not establish real task quality, privacy compliance, production safety, or model improvement.

- [Contribution guide](CONTRIBUTING.md) · [Synthetic bundle](examples/protocol/synthetic-bundle.json) · [Chinese white paper](docs/whitepaper.zh-CN.md)
- Original content is licensed under [Apache-2.0](LICENSE). Third-party materials retain [their own licenses](NOTICE). No rights to [names or marks](TRADEMARK.md) are granted.
- Documentation: [Process protocol](docs/process-protocol.en.md) · [中文过程协议](docs/process-protocol.zh-CN.md) · [White paper](docs/whitepaper.md) · [Independent interoperability exercise](docs/interop.md) · [Synthetic sorting case](docs/case-study.md) · [B003 riverside-shop case / B003 沿河商铺案例](docs/b003/case-study.md)
- Formats: [Record schema](schemas/process-record.schema.json) · [Bundle schema](schemas/process-bundle.schema.json)
