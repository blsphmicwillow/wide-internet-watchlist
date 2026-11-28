# Wide Internet Watchlist

A public list of the technology practices that should be prohibited, and a running record of where they are in use.

Free to read, free to copy, free to argue with. No company, no membership, no sponsor, and no funding to declare.

## Why this exists

The evidence about these practices is scattered: a judgment in one jurisdiction, a procurement record in another, a forensic report somewhere else. Nobody keeps it in one place in a form that a regulator, a journalist, or a curious person can use. This is an attempt to keep that place.

## What is here

- `docs/01-manifesto.md` - Eleven prohibitions, each with a definition, a red-line test, and observable indicators; the evidence standard; the signatory pledge.
- `docs/02-registry-schema.md` - The entry, evidence, and audit-log model, with status gates and a spreadsheet layout.
- `docs/03-case-dossier-wiw-2026-0001.md` - First entry, on NSO Group and Pegasus, at alleged status with fourteen graded citations.
- `docs/04-project-brief.md` - What the project is, what it costs, and what it needs instead of money.
- `site/` - The public site and the signal feed.

## Running the site

```
bun site/dev-server.js
```

Serves `http://127.0.0.1:8788`, with the feed API at `/api/signals`. No dependencies, no build step.

`site/lib/signals.js` aggregates ten public RSS feeds, tags headlines against P01 to P11 by weighted keyword, and marks every row unreviewed. `site/worker.js` is the Cloudflare Worker entry point for later hosting; it has not been run under workerd yet.

Two maintenance scripts sit beside it:

```
bun site/refresh.js        # rebuild site/data/signals.json, the static fallback
bun site/tag-audit.js      # score the tagger on labelled headlines, audit live tags
bun site/verify-sources.js # check every feed, sample links, re-check dossier citations
```

`tag-audit.js` runs the keyword tagger against twenty hand-labelled headlines and exits non-zero if fewer than ninety percent get the code a reader would give. It then audits the live feed and records how many tags rest only on the publisher's summary rather than the headline; those rows carry a dashed code on the site. Written to `site/data/tag-audit.json`.

`refresh.js` writes only when the collected content changes, so the repository does not fill with identical snapshots. `.github/workflows/refresh.yml` runs it hourly and commits the result, which keeps the list current without anyone opening the page. If live collection fails, the site serves the snapshot and says so.

## How an entry works

A claim that a named entity meets one stated test, supported by documents anyone can open. Primary documents first, reproducible technical work second, reporting third. A second reviewer opens every citation. The entity gets fourteen days to reply, and the reply is published beside the entry. Two signatures before anything is verified.

There is currently one maintainer, so nothing is verified. The first entry is at alleged for exactly that reason.

## Independence

No sponsor, no vendor, no government, no advertising. The site has no accounts, no analytics, and no cookies. If the project ever needs money, it will be for a domain or a lawyer, and it will be written on the page.

## Status

Phase 1, draft, November 2026. Eleven prohibitions, one entry at alleged, zero verified. Missing: archived copies for the first entry, a second reviewer, and a legal read before anything is published as verified.

## Corrections

Corrections are wanted. Until there is a public address, the issue tracker on this repository is the route.
