# The Wide Internet Watchlist Manifesto

Working draft v0.1, 28 November 2026.
Status: internal draft. Not published, not citable, not yet open for signature.

---

## 1. Preamble

### 1.1 Purpose

This document sets out a short list of technology practices that no state, public authority, or commercial provider should design, procure, deploy, export, or operate, and that we hold should be prohibited in law rather than left to official discretion.

It has two functions. First, it is a normative instrument: it states the prohibition and the test by which a practice is recognised as falling inside it. Second, it is the definitional basis for a public registry that records specific instances of those practices, each tied to verifiable evidence and each carrying a review status.

The registry does not create law. It establishes a record, a vocabulary, and a standard of proof that legislators, courts, regulators, journalists, and procurement officers can use.

### 1.2 Scope

**In scope.** Abuse of technology by states and by commercial actors in peacetime governance and in the private sector, in any jurisdiction, including:

- policing, intelligence, and border control;
- welfare, taxation, and public administration;
- migration and asylum processing;
- employment and education;
- healthcare and insurance;
- financial and essential services;
- online expression, assembly, and access to information;
- the design, sale, transfer, and servicing of the systems that perform the above.

Actors within scope include states and their agencies, state-owned and state-linked enterprises, private companies and their subcontractors, and public-private arrangements in which a private party performs a public function.

**Out of scope.** This document does not adjudicate:

- conduct in armed conflict, which is governed by international humanitarian law and addressed by existing institutions. The registry may cross-reference such findings but issues no finding of its own on the laws of war;
- individual criminal responsibility. The registry describes practices and the entities that deploy them. It does not determine guilt, and a registry entry is not a criminal allegation;
- product defects, data breaches caused by negligence, competition law, consumer pricing, and ordinary commercial disputes;
- conduct that satisfies the conditions in section 1.4(4).

The distinction between commercial and state abuse is not a distinction between public and private harm. The same practice is prohibited regardless of who operates it.

### 1.3 Why bright lines

Standards that balance interests in the abstract ("respect privacy", "use AI responsibly") produce no findings. Every deployment can be described as proportionate by the party that benefits from it. A registry built on such standards would record opinions.

A bright-line test is a factual test. It asks what a system does, at what scale, under whose authority, with what safeguards, and with what evidence. That is answerable. It is also reviewable: a reviewer can disagree with a finding by pointing to a fact, not to a value.

Each prohibition below therefore states a definition, a red line, and indicators that tend to establish whether the line has been crossed. The indicators are not elements of the test. They are the observable facts a reviewer looks for.

### 1.4 Interpretation rules

These rules apply to every prohibition in section 2.

1. **Actor-neutral.** A practice is prohibited whether performed by a state, a company, or an arrangement between them, and whether performed domestically or abroad.
2. **Design, deployment, and effect, not stated intent.** A practice meets a test on the basis of what the system is built to do, how it is deployed, and what it demonstrably does. Published intentions, ethical guidelines, and terms of service do not cure a prohibited design.
3. **Local legality is not a defence.** A practice may be prohibited under this document notwithstanding that it is authorised by national law, regulation, contract, or procurement rule. Legality is a fact about a jurisdiction, not a finding about permissibility.
4. **Necessity and proportionality carve-out.** Conduct is not prohibited where all of the following hold: (a) it is targeted at identified individuals or a bounded, individually identified set of accounts or devices reasonably suspected of specific conduct; (b) it is authorised in advance by an independent judicial or quasi-judicial authority on individualised written grounds; (c) it is time-limited and its use is logged in a form available to the person affected or to a court; and (d) the person affected has notice and a route to contest the measure, subject only to narrowly defined and time-limited delay. Where any of these conditions fails, the carve-out does not apply.
5. **Numbers are defaults.** Where a test states a threshold ("population scale", "more than 24 hours", "at least 1,000 persons"), the number is a reviewable default for version 0.x, not a fixed element. Reviewers record the number applied.
6. **No obligation on individuals.** Nothing in this document obliges an individual to act, report, or refrain. The prohibitions address institutions and the people who direct them.
7. **Versioned and severable.** Prohibitions are individually numbered and individually amendable. Withdrawal or amendment of one does not affect the others.

---

## 2. Bright-line prohibitions

Eleven practices. Each carries a code (P01 to P11), a one-line definition, a red-line test, and two example indicators. Codes are stable identifiers used by the registry.

### P01. Mass biometric identification and tracking

**Definition.** Identification, verification, or tracking of persons by face, voice, gait, iris, or other biometric signature, applied across a population or in public space rather than to individually suspected persons.

**Red line.** A system is capable of identifying or following individuals in public or publicly accessible space, or across a population not individually suspected of anything, and operates without prior individualised judicial authorisation for each use, or without a published legal framework providing independent authorisation, defined purpose limitation, retention limits, and a right to contest.

**Indicators.**
1. Procurement or deployment records showing biometric matching against a watchlist, database, or live camera network open to a population rather than a named set of persons.
2. Absence of a published authorisation instrument, of retention limits, or of any route by which an affected person can learn that a match was made and contest it.

### P02. Population-scale social scoring

**Definition.** Assignment of a score, rating, or risk band to persons on the basis of behaviour, associations, or inferred characteristics, where that score materially affects access to public or essential private services.

**Red line.** A score derived from data beyond the specific transaction being assessed materially determines access to a public service, an essential private service, or freedom of movement for a population, without statutory notice to the person scored, an explanation of the factors that produced the score, and an effective appeal to a body independent of the scoring authority.

**Indicators.**
1. Legal or administrative instruments authorising composite scores that draw on non-financial behavioural or association data and that gate services such as travel, housing, credit, employment, or education.
2. Publicly documented cases in which individuals learned of a downgrade only after losing access, with no mechanism to obtain reasons.

### P03. Automated censorship at scale

**Definition.** Systematic suppression, demotion, throttling, or blocking of lawful expression by automated means, by state order, or under state pressure, without individualised review.

**Red line.** Lawful expression is suppressed at scale through keyword lists, hash-matching, upload filters, ranking changes, or account action, where the deciding operator is a state, acts on state instruction, or acts under legal or commercial pressure from a state, and where no independent review of individual decisions and no published, specific rulebook exist.

**Indicators.**
1. Blocklists, filter sets, or removal orders that are not published and that are applied without notice to the speaker.
2. documented periods in which removal volume rises sharply around political events, elections, or protests, without a corresponding change in published rules.

### P04. Export and transfer of repression technology

**Definition.** Sale, licence, brokering, servicing, training, financing, or gift of surveillance, censorship, or population-control capability to an actor that uses it, or is reasonably likely to use it, against protected groups or against political opposition.

**Red line.** A capability listed under P01, P02, P03, P05, or P09 is transferred where the exporter knew, or a reasonable inquiry would have shown, that the recipient uses such capability against journalists, activists, minorities, political opponents, or religious groups, or where the transfer proceeds without enforceable end-use restrictions, auditing, and suspension clauses.

**Indicators.**
1. Export licence records, customs data, or contractual documents linking a named vendor to a named agency with a documented record of such use.
2. Delivery of training, maintenance, or updates after the recipient's use has been publicly documented, with no suspension.

### P05. Predictive policing without individualised suspicion

**Definition.** Allocation of police attention, stop powers, or enforcement resources to individuals or places on the basis of algorithmic risk prediction rather than specific, articulable grounds.

**Red line.** A person's risk of being stopped, searched, investigated, or placed under supervision is materially determined by a model whose inputs include protected characteristics or proxies for them, or whose output the deciding officer cannot explain and does not independently review.

**Indicators.**
1. Contracts or policy documents describing individual-level risk scores feeding patrol, stop, or visit decisions, with no requirement of articulable suspicion.
2. Audit findings, litigation records, or published research showing that model outputs track ethnicity, religion, nationality, or neighbourhood composition rather than conduct.

### P06. Manipulative design and covert persuasion at scale

**Definition.** Interface or content systems engineered to impair informed choice, and covert or undisclosed influence campaigns, applied at population scale, particularly against vulnerable groups.

**Red line.** An interface, ranking, or messaging system is designed and tested to produce decisions the user would not make with accurate information and adequate reflection, and is deployed at scale on a population, or influence is exerted through undisclosed authorship, funding, or coordination, in each case where the effect falls on health, finances, civic participation, or the rights of children.

**Indicators.**
1. Internal or leaked experimentation records showing measured conversion gains from obscuring costs, consent, cancellation, or risk, retained after the harm is known.
2. Networks of accounts or sites presenting coordinated content as independent, with concealed operators or funders.

### P07. Secondary data exploitation and data laundering

**Definition.** Use of personal data for a purpose materially different from the one it was collected for, including through intermediaries, where that use affects the data subject's rights, access to services, or exposure to risk.

**Red line.** Personal data collected for one stated purpose is used to determine a person's access to services, price, eligibility, employment, or risk profile, with neither fresh and specific consent nor a statutory basis subject to independent oversight, and where the person cannot discover the use or object to it.

**Indicators.**
1. Data-sharing agreements or marketplace listings moving health, location, or behavioural data into eligibility or pricing decisions.
2. Technical analysis showing data flows from a collection context to a materially different use without notice.

### P08. Pervasive workplace and education surveillance

**Definition.** Continuous monitoring, scoring, or inference about workers or students imposed as a condition of employment or study, including productivity scoring, location tracking, and emotion or attention inference.

**Red line.** Monitoring extends into private time, private space, or bodily and emotional states, or is used to make or support decisions about pay, discipline, admission, or assessment, without collective agreement or statutory safeguards, notice of what is measured, and an effective route to contest a decision.

**Indicators.**
1. Deployment of keystroke, screen, camera, microphone, or location monitoring across a workforce or student body as a condition of participation.
2. Use of inferred attention, emotion, or "engagement" metrics in formal assessment or discipline.

### P09. Compelled insecurity

**Definition.** Legal, regulatory, or contractual compulsion on providers to weaken encryption, insert interception capability, retain content for state access, or withhold security updates in a jurisdiction.

**Red line.** A state requires a provider to build or maintain a capability that lets a third party access communications or devices at scale, or to disable or degrade protection for a class of users, whether by mandating a backdoor, a key-escrow arrangement, a client-side scanning obligation, or a prohibition on end-to-end encryption.

**Indicators.**
1. Draft or enacted instruments requiring providers to enable access to encrypted content, or to scan content before encryption.
2. Provider disclosure statements, or technical analysis, identifying a jurisdiction-mandated capability or a withheld update.

### P10. Population-scale connectivity and service denial

**Definition.** Shutting down, degrading, or blocking communications or essential digital services to control a population, rather than as a narrowly tailored response to a specific, imminent, and published emergency.

**Red line.** A shutdown or degradation lasting more than 24 hours affects a region, a population, or a class of services, without a published legal order stating grounds and scope, a proportionality assessment, a defined end condition, and independent review.

**Indicators.**
1. Network measurement data showing a sustained drop in connectivity coinciding with protest, election, or examination periods.
2. Orders or instructions to operators, or public statements by authorities, directing suspension of service.

### P11. Coordinated inauthentic manipulation of public discourse

**Definition.** Operation of networks of accounts, sites, or synthetic media that present coordinated content as independent opinion, or that impersonate real people or organisations, in order to influence public opinion or elections.

**Red line.** An actor runs or funds a set of accounts, pages, or outlets that conceal their common control or their state or commercial sponsorship, and that act in coordination to shape political opinion, or produces synthetic media depicting real persons saying or doing things they did not say or do, without disclosure, where the effect is on civic participation.

**Indicators.**
1. Platform disclosure reports, independent investigations, or technical analysis identifying coordinated networks with common infrastructure, funding, or content templates.
2. Procurement or payment records linking such networks to a state body, party, or contractor.

---

## 3. Evidence standard

This section governs what the registry will accept, how it is recorded, and who decides.

### 3.1 Admissible evidence

Evidence is graded. The grade determines what status an entry can reach.

**Grade A. Primary documents.** Court judgments and filings, regulatory decisions, official gazettes and statutes, procurement notices and award records, export and customs licences, contracts, corporate filings, patent filings, standards and certification records, official statements, and the published technical documentation of the system itself. Also admissible: authenticated internal documents obtained by leak or disclosure, subject to 3.2.

**Grade B. Reproducible technical analysis.** Measurement of networks, application and firmware analysis, dataset audits, model or system testing, and forensic examination of devices, where the method is published, the artefacts are retained or described in sufficient detail to be reproduced, and the author is identified.

**Grade C. Credible secondary reporting.** Investigations by established newsrooms, NGOs, and academic researchers with a documented methodology and named authors. Grade C evidence may be used to open a case and to support an "alleged" entry. It cannot by itself support "verified".

Evidence that is anonymous, unattributed, or unreproducible is not admissible at any grade. A single Grade C source is not sufficient for an entry at any status.

### 3.2 Leaked and disclosed material

Internal documents obtained without the holder's consent are admissible only where all of the following hold:

1. authenticity can be established by at least one independent means (metadata, cross-reference to known documents, confirmation by a party, forensic examination);
2. the material is not the sole basis for the finding;
3. publication serves a public interest that outweighs the intrusion, and personal data of non-public individuals is minimised or redacted;
4. no payment was made to obtain it, and the registry did not solicit or direct its acquisition;
5. provenance and the limits of authentication are described in the entry.

### 3.3 Sourcing requirements

Every factual assertion in a public summary carries a citation. Each citation records: author or issuing body; title; date of the document; URL; an archive copy (permanent archive link) and the date it was archived; and the language, with a translator credited where translated. Key operative language is quoted verbatim rather than paraphrased.

Each entry requires at least two independent sources for each material assertion. Collected items are scored by the process in 3.5; the score rewards items that point to a Grade A or B document.

Sources must be publicly accessible at the time of publication, or, where that is impossible, the entry must explain the access limitation and retain an archived copy in a private evidence file referenced by hash.

### 3.4 Dating and currency

Every entry records four dates: the date of the underlying event, the date of each source document, the date of last verification, and the date of publication of the entry. Entries carry an "as of" date in the public summary.

Entries are re-checked at least every six months. A re-check that finds no change updates the verification date. A re-check that finds a material change creates a new entry version.

### 3.5 Automated scoring

Verification of collected items is done by The Watcher, a scoring pass in the code, not by a person.

1. Every collected headline is scored from 0 to 100. The score sums weighted signals: the kind of publisher, whether the text points to a court, a regulator, documents, or technical work, whether another publisher ran the same story, whether a practice code matched, whether the headline carries figures, and how recent the item is. Hedging, promotion, and tags that match only a summary are scored down.
2. An item at 50 or above moves to the verified base, and only where a documentary signal or a second publisher is present. Below that it stays in the open pool. The threshold is published on the site and stated in the code.
3. The score travels with its parts. Every row can be opened to show which signals produced the number, including the ones that reduced it.
4. The Watcher reads the headline and the publisher's summary. It does not read the article, and it cannot establish that a claim is true. The site says so wherever the word verified appears.
5. The score is calibrated against a hand-labelled sample stored in `site/data/calibration.json`, and the agreement is reported in `site/data/calibration-report.json`. The current sample is thirty items, stratified across the score range; it is one labeler's judgment and is treated as a check on the rule, not as ground truth.

The rules are in `site/lib/watcher.js`. They are versioned with the repository, and a change to them changes every score.

### 3.6 Status definitions

| Status | Meaning | Minimum evidence |
| --- | --- | --- |
| Alleged | A specific, sourced claim exists and has not yet been verified. Publication at this status states the allegation and its source, without endorsement. | At least one Grade A, B, or C source, plus a documented verification plan |
| Verified | The item cleared the published score. The word describes the threshold, not a finding that the claim is true. | Watcher score of 50 or above with a documentary or corroboration gate, and the signals recorded |
| Disputed | Verification produced a material conflict between sources, or the named entity has contested a material fact and the registry cannot resolve it. Published with the conflict stated. | Recorded reviewer disagreement or a documented contest with sources |
| Withdrawn | An entry that no longer meets the standard, for example because a source failed, a deployment ended, or a finding was corrected. Retained with a public reason. | Decision recorded by both reviewers |

No entry is deleted. Corrections are made by version.

### 3.7 Right of reply

Where an entry names an entity, the entity is invited to respond before the entry is promoted, and any response is published alongside it, in full or as a summary with a link to the full text.

### 3.8 Corrections, conflicts, and legal hygiene

Corrections are published with a date and a reason. Silent editing is prohibited.

Findings are stated as findings about practices and systems, not about the character or intent of individuals. Where a claim is contested, the entry says so.

Entries describe practices and documents, not the character or intent of individuals. Where a claim is contested, the entry says so. Nothing in this document is legal advice.

The Watcher sets the status of collected items under 3.5. It does not create registry entries: those remain hand-written, and the same published score governs whether an item is shown as verified.

---

## 4. Signatory pledge

### 4.1 Purpose

The pledge exists so that individuals and organisations can associate themselves with the prohibitions before any state does, and so that the registry has a constituency that is public, dated, and accountable.

### 4.2 Individual pledge

I support the prohibitions in this document and will not knowingly design, build, procure, sell, deploy, or operate a system that meets any of the red lines in section 2. Where I become aware of such a system in my organisation or a client's, I will raise it internally, and, where internal remedy fails and the public interest requires it, I will consider disclosure through lawful means. I accept that this pledge is a statement of commitment and not a legal instrument, and that it creates no obligation enforceable against me.

### 4.3 Organisational pledge

Our organisation supports the prohibitions in this document. We will assess our products, procurement, and contracts against the red lines in section 2, and we will not knowingly supply, integrate, resell, or operate a system that meets any of them. We will publish the result of that assessment in summary form within twelve months of signing, and annually thereafter. We will not retaliate against staff who raise a concern in good faith.

### 4.4 What signing does not mean

Signing is not an admission of past conduct. It is not an endorsement of any registry entry, any finding, or any statement about a third party. It is not legal advice, and it does not create a contractual or fiduciary relationship with the registry. A signatory may withdraw at any time, and withdrawal is recorded with the date.

### 4.5 Process

Signatories are listed publicly with name, affiliation where the signatory consents, and the date of signature. Signatures are verified by a confirmation message to a verifiable address, or for organisations by confirmation from an authorised officer. Signatures are not accepted from anonymous parties, from accounts that impersonate others, or in exchange for payment.

The pledge is opened for signature at version 1.0. Versions before 1.0 are drafts and carry no signature list.

### 4.6 From pledge to state adoption

The path to adoption as a reference code runs in stages, and each stage is public:

1. **v0.x internal drafts.** Circulated for expert comment only. No signatures, no findings.
2. **v1.0 public draft.** Published with the registry schema and the first case dossiers. 60-day public comment period, comments published with responses.
3. **v1.x stable text.** Frozen for a defined period. Signatures open. The text is submitted to standards bodies, procurement authorities, and legislative committees as a candidate reference code.
4. **Adoption.** Adoption is by a state, regulator, or standards body, by reference to a frozen version. The registry does not itself certify compliance and does not act as an auditor.

The registry's authority at each stage rests on the evidence record, not on the number of signatories.

---

## 5. Open questions

Items to resolve before version 1.0. Each is marked with the reason it is open.

1. **Continuity.** The project has one maintainer and no legal entity. What happens to the archive if that person stops, and whether the record should be mirrored or escrowed somewhere independent. To decide.
2. **Publication liability.** Whether naming entities at "alleged" status, before right of reply, creates unacceptable exposure under Swiss personality law. To verify with counsel.
3. **Reviewer independence.** Whether paid reviewers can satisfy 3.5, and what conflict-of-interest disclosure is sufficient. To verify.
4. **Threshold numbers.** The defaults in 1.4(5) and P10 (24 hours) need empirical grounding before they are frozen.
5. **Cross-border effect.** Whether a Swiss entity can lawfully publish findings about actors in jurisdictions with blocking or anti-defamation regimes, and what jurisdictional exposure follows.
6. **Pressure.** How to answer a legal threat from a well-resourced entity when there is no organisation to absorb it, and what counsel or insurance arrangement is proportionate. To decide with counsel.
7. **Publication liability without an entity.** Whether a sole maintainer publishing findings from Switzerland carries personal exposure that an incorporated body would not, and whether that changes what may be published. To verify with counsel.
