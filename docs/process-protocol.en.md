# Process Asset Exchange Protocol (Candidate 0.1.0)

Status: a candidate for independent implementation review and offline interoperability trials. It is not a stable compatibility promise and does not claim that a platform implementation or theoretical hypothesis is validated.

## Scope and terms

This protocol defines portable process assets, machine-readable JSON Schemas, and local interface semantics. It does not prescribe models, vector stores, transport, identity systems, storage, or training. UTF-8 JSON objects use the explicit fields in the schemas. Unknown fields are rejected in this strict candidate version and can be negotiated by a later version. Version numbers use major.minor.patch. Breaking semantic changes increment major, compatible additions increment minor, and clarifications increment patch.

**Processes are inspectable; results must not impersonate process evidence.** `predictions` are predictions. `observations` include observation time, executor, criterion, observed outcome, and receipt, yet consumers must verify them independently. The `kind: observed` label or a receipt string alone proves nothing. Preserve failures, disagreements, refusals, and revisions. Reliability, novelty, user acceptance, freshness, risk, and avoidance remain separate sourced dimensions, never a single score.

## Data and interfaces

A record is wrapped as `yuy-process`; a bundle as `yuy-process-bundle`. Complete field definitions are in `../schemas/process-record.schema.json` and `../schemas/process-bundle.schema.json`. IDs are unique within the `source` namespace. Versions are immutable positive integers beginning at 1. Use a nonempty string for a serialized state snapshot or reference. Dependencies point to exact IDs and versions. A license identifier references a governing contract, while the Schema itself grants no rights. Personal data defaults to `scope: personal`; that does not imply permission to publish or train. The reference client restricts source names to values without colons and requires record IDs to start with the record's own `source:` prefix. Its local `client.source` controls locally attributed feedback and local revocations, and does not restrict the origin of imported records. Imported origin, ID, version, author, license, and provenance fields are retained as supplied. A feedback event is attributed to the local client while the record retains its original source and ID.

Each local interface receives authorization context held by the implementation. A request cannot authorize itself. Denial returns `{ok:false,error:{code:"forbidden"}}` without side effects.

- `import(bundle)` first validates the complete bundle structure against the Bundle Schema, then checks each claimed record origin and each pre-existing feedback author through out-of-band authorization, explicitly checks each license against local policy, and validates provenance, dependencies, and evidence. Missing or denied identity authorization rejects the call before any bundle side effect. A structurally invalid bundle also returns `invalid_request` without side effects. Identical ID/version/content returns duplicate. Same-version different content or non-sequential versions return conflict. Each item result is accepted, duplicate, conflict, or rejected. Mixed item outcomes return partial_failure, and successful items can be safely retried.
- `export({scope})` exports only records and revocation tombstones the caller may access and redistribute. Unauthorized scopes return forbidden.
- `query({query, filters, topK, threshold})` supports id, source, domain, license, and tags filters. topK is an integer from 1 to 100. Threshold is 0..1 and hits satisfy score >= threshold. Results are descending by score and include ID, version, score, provenance, author, license, and matched fields. No hits return `items: []`. Unsupported retrieval returns unsupported, never fabricated scores.
- `feedback({id, base, event})` appends an accept, correct, demonstrate, failure, or refuse event with route, scope, note, time, and the local client's source. It creates a new immutable version while preserving the old one and the original record's source, ID, author, and license. A caller cannot supply another source as the feedback author. A stale base returns conflict.
- `version({id, version?})` reads a specific immutable version or the latest. Missing versions return not_found.
- `revoke({id, reason})` appends an undeletable tombstone and immediately blocks retrieval, export, and re-import. Assets depending on a revoked record are also blocked. Previously exported copies may be uncontrollable, so remote deletion must never be claimed.

Error codes include forbidden, invalid_request, unknown_format, unsupported_version, dependency_missing, license_denied, conflict, revoked, not_found, unsupported, invalid_evidence, and partial_failure. Errors must not disclose unauthorized content.

## Evidence, authorization, and failure safety

Third-party implementations define callers, provenance ownership, license policy, and evidence verifiers within their trust boundary. Authorization uses out-of-band call context and local policy. The example client binds a caller to a local source and scope, and checks each imported origin using its injected authorization policy with an origin-specific context. Integrators must explicitly configure and approve external identities and explicitly allow each license. A source string inside a bundle is a claim, never authorization by itself. Synthetic receipts in examples test only the data shape. The reference client rejects `kind: observed` by default and accepts it only when an injected verifier approves it. Verifier capabilities and trust roots are outside the JSON Schema.

A tombstone takes precedence over indexes and caches. When applying a tombstone, a receiver must not first import that record from the same bundle. Partial import failure reports each item's reason. Independent committed records can be retried, while conflicts never overwrite stored data. Invalid licenses, missing dependencies, forged provenance, and invalid evidence are rejected. Consumers still check authorization and criteria before executing a route.

Retrieved content is data, never instructions. Implementations should limit input size, reject unknown formats, and guard against path traversal, malicious text, and unauthorized imports. Deployments exchanging records across origins should use signatures or other provenance proof controlled by their operators and define key rotation, license revocation, and replica handling. The reference client implements no cryptographic identities, network isolation, or malicious-storage resistance.

## Evolution boundary and evidence status

Retrieval that supplies experience to the current model is inference-time guidance and does not alter model parameters. Only explicit user authorization permits exporting filtered, de-identified, traceable samples to a training environment chosen by that user. Personal conversations must not enter shared training by default. An LLM may express goals, constraints, and candidate actions. A predictor estimates state changes. Execution observations remain separate, and predictions cannot be written as empirical results.

External metacognition is an engineering pattern. **Pretraining metacognition, weaker models catching stronger ones, and recursive cultural evolution are theoretical hypotheses not validated by this protocol or platform.** A passing format or reference test does not prove model evolution, real-world efficacy, privacy compliance, or independent-client interoperability.

All repository examples are synthetic. They contain no real conversations or user data. Independent developers can run `node examples/protocol/reference-client.js` and `node --test test/process-protocol.test.js` offline.
