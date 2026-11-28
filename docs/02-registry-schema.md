# Registry Schema

Deliverable 2. Draft v0.1, 28 November 2026.

A data model for one registry entry. Designed to run in a spreadsheet with three tabs and no software, and to migrate to a database later without re-keying.

---

## 1. Design rules

1. **One entry, one alleged practice.** An entry records one entity's use, supply, or transfer of one prohibited practice. A programme that spans several practices gets several entries, linked by `related_entries`.
2. **Evidence lives in its own table.** Entries never contain citations in prose. Each citation is a row in `Evidence`, referenced by `entry_id`. This keeps the two-source rule checkable by formula.
3. **Nothing is deleted.** Superseded entries and failed citations stay, marked withdrawn, with a date and a reason.
4. **Every status change is logged.** The `Log` tab records who changed what, when, and on what basis.
5. **Human-entered facts only.** No field is populated by an automated process without a named human recording the source in `Evidence`.

---

## 2. Tab 1: Entries

One row per entry.

| # | Field | Type | Required | Rule |
| --- | --- | --- | --- | --- |
| 1 | `entry_id` | text | yes | Format `WIW-YYYY-NNNN`, sequence assigned once, never reused. |
| 2 | `version` | integer | yes | Starts at 1. Any material edit increments. |
| 3 | `practice_code` | enum | yes | One of P01 to P11 from the manifesto. |
| 4 | `secondary_codes` | list | no | Other applicable codes, comma separated. |
| 5 | `entity_name` | text | yes | Legal name as registered. Trading names go in `entity_aliases`. |
| 6 | `entity_aliases` | list | no | Other names, comma separated. |
| 7 | `entity_type` | enum | yes | `state_agency`, `state_owned`, `private_company`, `public_private`, `intermediary`, `unknown`. |
| 8 | `entity_jurisdiction` | text | yes | ISO 3166-1 alpha-2 code of incorporation or seat. |
| 9 | `deployment_jurisdiction` | list | yes | ISO codes where the practice is deployed. |
| 10 | `system_name` | text | no | Product, platform, or programme name. |
| 11 | `supplier_name` | text | no | Vendor, if distinct from the entity. |
| 12 | `event_start_date` | date | yes | Earliest documented date the practice operated. |
| 13 | `event_end_date` | date | no | Blank while ongoing. |
| 14 | `ongoing` | boolean | yes | `yes` requires a check date in `last_verified_date`. |
| 15 | `scale_description` | text | yes | Who was affected and how many, in one sentence, with a source. No adjectives. |
| 16 | `public_summary` | text | yes | Max 400 words. What happened, who did it, when, at what scale, what evidence. No characterisation. |
| 17 | `red_line_met` | text | yes | The specific clause of the prohibition that is met, quoted, plus one sentence naming the facts that satisfy it. |
| 18 | `status` | enum | yes | `alleged`, `verified`, `disputed`, `withdrawn`. |
| 19 | `status_reason` | text | yes | One sentence. For `disputed` and `withdrawn`, required and specific. |
| 20 | `evidence_count_a` | integer | auto | Count of Grade A rows for this `entry_id`. |
| 21 | `evidence_count_b` | integer | auto | Count of Grade B rows. |
| 22 | `evidence_count_c` | integer | auto | Count of Grade C rows. |
| 23 | `reviewer_1` | text | yes | Reviewer public identifier. |
| 24 | `reviewer_1_date` | date | yes | Date review completed. |
| 25 | `watcher_score` | integer | cond. | 0 to 100. Required for `verified`. Set by the scoring pass, not by a person. |
| 26 | `watcher_reasons` | list | cond. | The signals that produced the score. |
| 27 | `watcher_version` | text | cond. | Version of the scoring rules applied. |
| 28 | `third_reviewer` | text | no | Deprecated. Retained for older rows. |
| 29 | `reply_sent_date` | date | cond. | Required before `verified`. |
| 30 | `reply_received` | enum | cond. | `yes`, `no`, `no_response`. |
| 31 | `reply_url` | url | cond. | Required if `reply_received` is `yes`. |
| 32 | `reply_changed_entry` | enum | cond. | `yes`, `no`. |
| 33 | `individuals_named` | boolean | yes | `yes` requires the entry to describe conduct, not character. |
| 34 | `legal_review_date` | date | no | Optional. Recorded if a legal question was reviewed. |
| 35 | `first_published_date` | date | no | Blank until published. |
| 36 | `last_verified_date` | date | yes | Re-check at least every six months. |
| 37 | `next_review_date` | date | auto | `last_verified_date` + 6 months. |
| 38 | `related_entries` | list | no | `entry_id` values. |
| 39 | `to_verify` | text | no | Open questions, semicolon separated. Anything uncertain goes here, not in the summary. |
| 40 | `withdrawn_reason` | text | cond. | Required when `status` is `withdrawn`. |

### 2.1 Status rules

| Status | Gate |
| --- | --- |
| `alleged` | At least one admissible source. `status_reason` names the source type and the verification step planned. |
| `verified` | `watcher_score` of 50 or above with the documentary or corroboration gate met, and `watcher_reasons` present. The score reads how the claim is reported, not whether it is true. |
| `disputed` | Recorded reviewer disagreement, or a contest by the entity that the evidence cannot settle. Conflict stated in `status_reason`. |
| `withdrawn` | Score and reason recorded. `withdrawn_reason` set. Row retained. |

A `verified` row that loses a source becomes `disputed` or `withdrawn`. It never silently reverts.

---

## 3. Tab 2: Evidence

One row per citation. Many rows per entry.

| # | Field | Type | Required | Rule |
| --- | --- | --- | --- | --- |
| 1 | `evidence_id` | text | yes | `E-YYYY-NNNN`. |
| 2 | `entry_id` | ref | yes | Must exist in `Entries`. |
| 3 | `grade` | enum | yes | `A`, `B`, `C` per manifesto section 3.1. |
| 4 | `evidence_type` | enum | yes | `court_record`, `contract`, `procurement_record`, `export_licence`, `statute`, `official_statement`, `corporate_filing`, `patent`, `leaked_document`, `technical_analysis`, `dataset_audit`, `network_measurement`, `news_investigation`, `ngo_report`, `academic_paper`. |
| 5 | `title` | text | yes | Title as published. |
| 6 | `publisher` | text | yes | Issuing body or author. |
| 7 | `document_date` | date | yes | Date on the document, not the retrieval date. |
| 8 | `url` | url | yes | Direct link. No search result pages, no aggregators. |
| 9 | `archive_url` | url | yes | Permanent archive copy. |
| 10 | `archive_date` | date | yes | Date archived. |
| 11 | `language` | text | yes | ISO 639-1. |
| 12 | `translation_by` | text | cond. | Required when the quote is translated. Named translator or "registry". |
| 13 | `quote` | text | cond. | Verbatim operative language, max 60 words. Required for Grade A. |
| 14 | `assertion_supported` | text | yes | The specific factual claim this source supports, one sentence. Not "background". |
| 15 | `authenticity_note` | text | cond. | Required for `leaked_document`: how authenticity was established, per manifesto 3.2. |
| 16 | `access_note` | text | cond. | Required if the source is not publicly reachable. |
| 17 | `hash` | text | no | SHA-256 of the retained copy in the private evidence store. |
| 18 | `checker` | text | cond. | Reviewer 2 identifier once checked. |
| 19 | `check_result` | enum | cond. | `verified`, `unsupported`, `unresolvable`. |
| 20 | `check_date` | date | cond. | Date checked. |

### 3.1 Evidence rules

- Two evidence rows per material assertion, from independent publishers. Same author or same syndicated text does not count twice.
- A row with `check_result` of `unsupported` or `unresolvable` stays in the table and blocks `verified` until replaced.
- Quotes are copied exactly, including errors, with `[sic]` where needed. Paraphrase is not permitted inside `quote`.

---

## 4. Tab 3: Log

Append-only. One row per change.

| # | Field | Type | Rule |
| --- | --- | --- | --- |
| 1 | `log_id` | text | `L-YYYY-NNNN`. |
| 2 | `entry_id` | ref | Target entry. |
| 3 | `timestamp` | datetime | ISO 8601, UTC. |
| 4 | `actor` | text | Reviewer identifier. |
| 5 | `change_type` | enum | `created`, `evidence_added`, `evidence_failed`, `status_changed`, `summary_edited`, `reply_received`, `verified_recheck`, `correction`, `withdrawn`. |
| 6 | `field_changed` | text | Field name, if applicable. |
| 7 | `old_value` | text | Prior value. |
| 8 | `new_value` | text | New value. |
| 9 | `reason` | text | One sentence. Required for `correction`, `status_changed`, `withdrawn`. |

---

## 5. Spreadsheet implementation

Three sheets in one workbook, named `Entries`, `Evidence`, `Log`. Row 1 holds the field names exactly as above, in order, so that a later export is unambiguous.

### 5.1 Derived columns (formulas, not typing)

In `Entries`, replace the manual evidence counts with formulas:

```
evidence_count_a  =COUNTIFS(Evidence!$B:$B, $A2, Evidence!$C:$C, "A")
evidence_count_b  =COUNTIFS(Evidence!$B:$B, $A2, Evidence!$C:$C, "B")
evidence_count_c  =COUNTIFS(Evidence!$B:$B, $A2, Evidence!$C:$C, "C")
next_review_date  =EDATE($AJ2, 6)
```

A gate column, placed at the far right and visually distinct, shows whether the row is publishable:

```
publishable  =IF(AND($R2="verified", $X2<>"", $Y2="all_supported",
                     OR($T2>0, $U2>0), $AD2<>"", $AH2<>""), "PASS", "HOLD")
```

Where column letters follow the field order in section 2. Confirm the letters once the header row exists rather than trusting this list.

### 5.2 Validation

Use spreadsheet validation lists for every enum field, sourced from a fourth hidden sheet `Vocab`, so that free text cannot enter a controlled field. `evidence_count_*` and `next_review_date` are locked against editing.

### 5.3 What the spreadsheet cannot enforce

- Independence of sources (manual check by reviewer 2).
- Recusal conflicts (recorded in `Log`, checked at review).
- Archive availability (checked at review).
- The restriction that a row naming individuals must describe conduct rather than character (checked by the gate formula only in part; the rest is an editorial control).

These are procedural controls, not technical ones. They belong in the reviewer checklist, not the sheet.

---

## 6. Migration path

The three tables map directly to a relational schema when volume or public access requires it:

- `entries` and `evidence` with `evidence.entry_id` referencing `entries.entry_id`;
- `log` as an insert-only audit table;
- enum fields as lookup tables under `Vocab`;
- `hash` enabling verification of retained copies.

No field changes meaning on migration. The public web view reads `entries` joined to published `evidence`, filtered on `status` and `first_published_date`.

---

## 7. Worked skeleton

One filled row to show the shape, using the structure only. The facts belong in deliverable 3 and are not asserted here.

| Field | Example value |
| --- | --- |
| `entry_id` | WIW-2026-0001 |
| `practice_code` | P04 |
| `entity_name` | [entity] |
| `entity_type` | private_company |
| `entity_jurisdiction` | IL |
| `deployment_jurisdiction` | [ISO codes] |
| `system_name` | [product] |
| `scale_description` | [affected population, with source] |
| `status` | alleged |
| `reviewer_1` | [id] |
| `to_verify` | end-use clause status; number of units delivered; whether support continued after public reporting |
