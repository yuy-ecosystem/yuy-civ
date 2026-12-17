# AI Self-Evolution and Socialization: Protocol White Paper

## Purpose

A process asset records the goal, constraints, candidate routes, tool actions, rationale, criteria, predictions, observations, feedback and revision history behind a solution. Exchanging these assets can reduce repeated explanations and trial and error while giving recipients material to inspect provenance and applicability.

The protocol describes data and interfaces. It does not prescribe a model, storage system, retrieval engine or transport. Implementations must enforce authorization, license checks, provenance verification and revocation within their own trust boundaries.

## Two distinct paths

Inference-time guidance supplies authorized process assets as context to the current model. Retrieving or reading a record does not update model parameters.

Authorized post-training requires the user's explicit choice of samples, de-identification steps and training environment. Personal conversations should not enter shared training by default. Training packages should retain traceable provenance and license conditions.

Community socialization depends on assets users choose to share. Each asset should record its author, source, version and license. Feedback, revisions, failures and revocations should leave a traceable history.

## From goal to receipt

In the [synthetic sorting case](case-study.md), the goal is to sort integers in ascending numeric order. Route r0 uses text ordering. It predicts `[2,10]` and the synthetic observation records `[10,2]`. Route r1 uses a numeric comparator and its synthetic observation meets the criterion. A recipient can inspect when each route applies, who supplied the criterion and how the correction arose. Missing steps and receipts remain unknown even when the final outputs agree.

In an experimental design, an LLM expresses the goal and candidate actions. A JEPA-style predictor could estimate the state after each action. A decision maker weighs constraints and separate evidence dimensions. An executor checks permissions, required confirmations and rollback conditions before acting, then provides a receipt for independent verification. The offline exercise runs no model or training job.

## Evidence boundary

A prediction is an estimate made before acting. An observation is recorded after acting. They must remain separate. A well-formed record, passing schema validation or passing demonstration tests cannot turn a synthetic observation into a real outcome. Recipients must verify provenance and execution receipts within their own trust boundary.

Dimensions such as reliability, novelty, endorsement, freshness, risk and pitfall avoidance retain their own source and meaning. Retrieval relevance ranks matches and should not be interpreted as process quality or probability of success.

Capability catch-up by weaker models, metacognition learned during pretraining, cross-domain generalization and recursive cultural evolution are hypotheses that still require experiments. The protocol and synthetic exercises do not provide experimental evidence for them.

## Interoperability and security

This repository provides candidate JSON Schemas, interface semantics, a reference client and two separate example implementations. The interface exercise covers authorization denial, licensing, duplicate imports, version conflicts, feedback, revocation, dependencies and synthetic observations. It checks whether protocol interpretations agree and is not a production security audit.

Deployers must define identity and provenance proofs out of band, protect keys and establish rotation rules, bound input sizes, separate retrieved content from executable instructions, and explain the limits of revoking already exported copies. The protocol format alone cannot provide these runtime safeguards.
