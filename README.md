# yuy-civ — AI Self-Evolution and Socialization Protocol

[English](README.md) · [简体中文](README.zh-CN.md)

`yuy-civ` is a candidate protocol for exchanging inspectable process assets between AI clients. A process asset captures how a task was approached, what evidence was recorded, who contributed it, and under which scope and license it may be used.

People and teams often have to explain the same task again, repeat experiments, and guess why a previous attempt worked or failed. A portable, versioned process record is intended to make those decisions inspectable and reusable. It can reduce repeated explanation and trial and error while preserving attribution and the ability to review applicability. The protocol does not guarantee that a retrieved process will work in a new context.

## What a process asset contains

A `yuy-process` record can describe:

- a goal, constraints, prior state, candidate routes, actions, and rationale
- criteria for evaluating a route, kept separate from predictions and observations
- feedback such as acceptance, correction, demonstration, failure, or refusal
- sourced dimensions for reliability, novelty, user acceptance, freshness, risk, and avoidance
- source, author, license, personal or public scope, version history, and exact dependencies

An observation marked `observed` is not proof by itself. Implementations must independently verify its receipt and provenance. The synthetic examples use synthetic observations only. A `yuy-process-bundle` carries records and revocation tombstones for exchange.

## Architecture and data flow

The protocol defines JSON Schemas and local interface semantics. It does not prescribe a model, retrieval service, database, network transport, or identity provider.

1. An author records a task's goal, context, alternatives, criteria, and evidence as a versioned process asset.
2. A client validates the record or bundle, checks authorization, license policy, provenance, dependencies, and evidence within its own trust boundary, then imports permitted content.
3. A client can query records by text and metadata filters. The example's score is a simple relevance signal. It does not measure quality or probability of success.
4. Feedback appends a new immutable version while preserving the original author and source. Revocation adds a tombstone that blocks retrieval, export, and re-import in the receiving implementation, including for dependent assets.

This structure helps users inspect why an approach was proposed, compare it with prior work, and trace which author supplied or revised an asset. Creators can retain attribution and publish changes as new versions. These are protocol goals. This repository does not provide a hosted community, accounts, payments, storage, or model execution. A recipient may have copies already exported by other systems, so revocation cannot guarantee their remote deletion.

## Quick start

Requires Node.js 22 or newer. There are no external dependencies. From the repository root, run:

```sh
npm ci
npm test
node examples/protocol/reference-client.js
node examples/interop/run.js
```

The first example imports the synthetic `demo:sort` record and queries version 1. The offline interoperability exercise exchanges a record between two independent local implementations, appends feedback as version 2, then checks that revocation blocks replay and leaves zero records available for export.

## Who this is for

- Engineers implementing process-asset import, export, retrieval, feedback, versioning, or revocation.
- Teams evaluating whether independently written clients can exchange records under compatible authorization and license policies.
- Creators and community designers who need explicit provenance, attribution, reuse terms, and revision history in a process-asset format.

The intended technical value is inspectability, reuse, and traceability. It is not evidence that a particular model or community will improve outcomes.

## Current capabilities and limits

This public snapshot contains the candidate protocol, JSON Schemas, synthetic records, a reference client, and offline interoperability examples and tests. The examples use local code and fixtures. They do not run an AI model or training job.

The wider product direction includes external metacognition, optional post-training with user-authorized data, and community sharing with recursive improvement. This repository provides only the exchange protocol and local examples for process assets. It does not implement those platform workflows. The protocol does not provide cryptographic identity, network isolation, malicious-storage resistance, or production privacy and security controls. Integrators must provide and review those protections.

Model improvement, weaker models catching up with stronger models, cross-domain generalization, and recursive cultural evolution remain unverified. Local schema checks and synthetic interoperability tests do not establish those outcomes, production safety, or independent production interoperability.

## Documentation

- [Process protocol](docs/process-protocol.en.md) · [过程协议（简体中文）](docs/process-protocol.zh-CN.md)
- [Protocol white paper](docs/whitepaper.md) · [协议白皮书](docs/whitepaper.zh-CN.md)
- [Independent interoperability exercise](docs/interop.md)
- [Synthetic sorting case](docs/case-study.md)
- [Record schema](schemas/process-record.schema.json) · [Bundle schema](schemas/process-bundle.schema.json)
- [Contribution guide](CONTRIBUTING.md) · [Synthetic bundle](examples/protocol/synthetic-bundle.json)

## Support and license

- **Runtime:** Node.js 22 or newer. CI checks Node.js 22, 24, and 26.
- **Dependencies:** no runtime or development dependencies.
- **License:** original content in this repository is licensed under the Apache License, Version 2.0. Third-party dependencies remain under their respective licenses.

Project names and marks are not licensed by Apache-2.0. Names may be used to identify this project's source or compatibility accurately, without implying endorsement. See [NOTICE](NOTICE) and [TRADEMARK.md](TRADEMARK.md).
