# Tech Prohibitions Registry

Working title. Private draft repository.

A public registry of prohibited technology practices, and a manifesto that defines them.

## What this is

We publish two things. A manifesto that sets out a short list of technology practices no state or company should design, deploy, export, or operate, each with a test that can be applied to facts. And a registry that records specific instances of those practices, each tied to verifiable public evidence and each carrying a review status.

The purpose is to give legislators, regulators, courts, procurement officers, and journalists a vocabulary and an evidence record, so that prohibition can be argued from documents rather than from sentiment.

## Scope

Commercial and state abuse of technology in peacetime governance and in the private sector: policing, borders, welfare, migration, employment, education, essential services, and online expression. Conduct in armed conflict is out of scope and is left to the institutions that govern it.

See `docs/01-manifesto.md`, section 1.2, for the full scope statement.

## Principles

- Evidence before assertion. No entry is published without a citation that a second reviewer has opened and checked.
- Bright lines, not balancing tests. A practice either meets a stated test or it does not.
- Actor-neutral. The same practice is prohibited whether a state or a company operates it.
- No silent edits. Corrections are versioned and dated.
- Non-profit, independent of both vendors and governments.

## Contents

- `docs/01-manifesto.md` - Manifesto structure: preamble, 11 bright-line prohibitions (P01 to P11), evidence standard, signatory pledge, open questions.
- `docs/02-registry-schema.md` - Entry, evidence, and audit-log data model, status rules, and the spreadsheet layout.
- `docs/03-case-dossier-tpr-2026-0001.md` - Proof-of-concept entry on NSO Group and Pegasus, with graded citations and the review gate.
- `docs/04-funder-brief.md` - One-page brief for funders and partners, with a minimal budget.

## Website

`site/` holds the public site and the signal service.

- `index.html`, `styles.css`, `app.js`: the static front end.
- `lib/signals.js`: feed list, RSS parser, keyword tagger, cache.
- `dev-server.js`: local preview, no dependencies, on `127.0.0.1:8788`.
- `worker.js`: Cloudflare Worker entry point serving assets and `/api/signals`.

Run it locally:

```
bun site/dev-server.js
```

The signals feed aggregates ten public RSS feeds, tags headlines against P01 to P11 by keyword, and marks every item unreviewed. It is not part of the registry and makes no findings.

## Status

Phase 1, internal draft. Nothing in this repository is published, citable, or open for signature yet. The case dossier is a schema demonstration, not a finding.

## Roadmap

1. Manifesto structure (done, v0.1 draft)
2. Registry schema (done, v0.1 draft)
3. First case dossier (done, draft at alleged status)
4. Funder and partner brief (done, v0.1 draft)
5. Second review of the first entry, archive copies, and legal opinion on publication liability

## Legal form

Intended as a Swiss non-profit. Legal form, liability for published findings, and funding rules are unresolved and recorded as open questions in the manifesto, section 5.

## Contributing

By invitation during Phase 1.
