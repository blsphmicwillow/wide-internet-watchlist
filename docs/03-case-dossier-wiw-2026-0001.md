# Case Dossier: NSO Group Technologies Limited and Pegasus

Entry `WIW-2026-0001`. Practice code P04, export and transfer of repression technology.

Draft v1, 28 November 2026. Status: **alleged**, pending independent second review. This is a proof of concept for the schema, not a published finding.

---

## 1. Entry record

| Field | Value |
| --- | --- |
| `entry_id` | WIW-2026-0001 |
| `version` | 1 |
| `practice_code` | P04 |
| `secondary_codes` | none |
| `entity_name` | NSO Group Technologies Limited |
| `entity_aliases` | NSO Group; Q Cyber Technologies Limited (co-defendant in the US proceedings) |
| `entity_type` | private_company |
| `entity_jurisdiction` | IL |
| `deployment_jurisdiction` | AZ, BH, HU, IN, KZ, MA, MX, RW, SA, TO, AE, US (see 6.3 on attribution) |
| `system_name` | Pegasus |
| `supplier_name` | NSO Group Technologies Limited |
| `event_start_date` | 2016-01-01 (earliest selection dates in the leaked data, per E-09) |
| `event_end_date` | ongoing |
| `ongoing` | yes |
| `scale_description` | More than 50,000 phone numbers in nearly 50 countries were listed as selected for targeting, at least 188 of the identified owners being journalists; of 67 numbers forensically examined by Amnesty International, 37 showed traces of Pegasus and 23 were confirmed infected. |
| `status` | alleged |
| `status_reason` | The supply and the unlawful intrusion are established by a US federal judgment and a US government export-control determination (Grade A). The client-attribution element rests on consortium reporting corroborated by forensic analysis and is contested by the entity (Grade B and C). The Watcher scores collected headlines, not dossier entries, so this entry stays at alleged until its sources can be scored under the published rule. |
| `watcher_score` | not applicable, this is a dossier entry rather than a feed item |
| `reply_sent_date` | not sent |
| `individuals_named` | no |
| `legal_review_date` | not required |
| `first_published_date` | not published |
| `last_verified_date` | 2026-11-28 |
| `next_review_date` | 2027-05-28 |
| `related_entries` | none |

---

## 2. Public summary

NSO Group Technologies Limited, an Israeli company, develops and licenses Pegasus, a spyware suite that is installed on mobile phones without the user's interaction and gives its operator access to the device's messages, calls, camera, microphone, and location (E-07).

NSO states that it licenses Pegasus only to government agencies, that it does not operate the systems it sells, and that every sale requires an export licence from the Israeli Ministry of Defense's Defense Exports Control Agency (E-11, E-12).

In December 2024, the United States District Court for the Northern District of California held NSO liable for unauthorised access to WhatsApp's servers and for installing Pegasus on approximately 1,400 devices, in violation of the Computer Fraud and Abuse Act, California's computer access statute, and WhatsApp's terms of service (E-01). A jury set damages in May 2025; the court reduced the punitive award and entered a permanent injunction and final judgment in November 2025 (E-02).

In November 2021, the US Department of Commerce added NSO Group to the Entity List, stating that NSO had developed and supplied spyware to foreign governments that used it to target journalists, activists, academics, and embassy workers, and that the tools had enabled transnational repression (E-03).

A 2021 consortium of 17 news organisations, working with Amnesty International's Security Lab, examined a leaked list of more than 50,000 phone numbers and reported that the numbers had been selected for targeting by NSO clients in more than 10 countries (E-08, E-09). Amnesty's forensic examination of 67 phones found 23 confirmed infections (E-08). NSO disputes that the list represents targeting (E-10).

In September 2023, Citizen Lab documented a zero-click exploit chain, BLASTPASS, used to deliver Pegasus to a fully patched iPhone belonging to a staff member of a Washington DC civil society organisation (E-05, E-06).

---

## 3. Red-line test

**P04 red line, quoted.** "A capability listed under P01, P02, P03, P05, or P09 is transferred where the exporter knew, or a reasonable inquiry would have shown, that the recipient uses such capability against journalists, activists, minorities, political opponents, or religious groups, or where the transfer proceeds without enforceable end-use restrictions, auditing, and suspension clauses."

**Element 1: a covered capability is transferred.** Met on Grade A. Pegasus is a surveillance capability that performs identification and tracking of individuals and interception of communications, and NSO licenses it to state agencies for a fee (E-11, E-12, E-13).

**Element 2: transfer to recipients using it against protected groups, or transfer without enforceable safeguards.** Met on Grade A for the first limb, on the basis of the US Commerce determination, which rests on "evidence that these entities developed and supplied spyware to foreign governments that used these tools to maliciously target government officials, journalists, businesspeople, activists, academics, and embassy workers" (E-03). The published record does not disclose the underlying evidence, so the determination is treated as a government finding rather than as a substitute for the record.

**Countervailing material, recorded rather than omitted.** NSO requires end-user certificates addressed to the Israeli government, is licensed by DECA, states that it has terminated contracts over human rights concerns, and denies that the leaked list represents targeting (E-10, E-11, E-12, E-14). Whether those controls satisfy "enforceable end-use restrictions, auditing, and suspension clauses" is the contested question in this entry, and is the reason the entry is not at verified status.

**What the entry does not depend on.** The finding does not depend on the identity of any individual target, on the truth of any single news report, or on NSO's state of mind beyond what the export-control determination and the court record establish.

---

## 4. Evidence register

Grades follow manifesto section 3.1: A is a primary document, B is reproducible technical analysis, C is credible secondary reporting.

| ID | Grade | Type | Publisher | Date | Supports |
| --- | --- | --- | --- | --- | --- |
| E-01 | A | court_record | US District Court, N.D. Cal., No. 4:19-cv-07123-PJH, Dkt. 494 | 2024-12-20 | Liability for unauthorised access; approximately 1,400 devices |
| E-02 | A | court_record | Same court, Dkt. 810, Final Judgment | 2025-11-12 | Judgment, damages, permanent injunction |
| E-03 | A | official_statement | US Department of Commerce, BIS | 2021-11-03 | Supply to governments that targeted journalists and activists; transnational repression |
| E-04 | A | statute | 15 C.F.R. Part 744, Entity List final rule, 86 FR 60759 | 2021-11-04 | Legal instrument effecting the Entity List addition |
| E-05 | B | technical_analysis | Citizen Lab, University of Toronto | 2023-09-07 | Zero-click delivery of Pegasus; target class; CVEs |
| E-06 | A | official_statement | Apple Security Updates, iOS 16.6.1 | 2023-09-07 | Patch for CVE-2023-41064 and CVE-2023-41061 |
| E-07 | B | technical_analysis | Amnesty International Security Lab, forensic methodology report | 2021-07-18 | Capability of Pegasus on a device |
| E-08 | B | technical_analysis | Amnesty International, Pegasus Project release | 2021-07-18 | 67 phones examined, 37 traces, 23 infections; client countries |
| E-09 | C | news_investigation | The Guardian, Pegasus Project | 2021-07-18 | 50,000 numbers; ten governments identified |
| E-10 | A | official_statement | NSO Group, responses to the consortium | 2021-07-18 | Denial that the list is a targeting list; HLR explanation |
| E-11 | A | corporate_filing | NSO Group, Transparency and Responsibility Report 2024 | 2025-01-23 | DECA licensing; sales to governments only |
| E-12 | A | court_record | Declaration of Yaron Shohat, No. 4:19-cv-07123-PJH, Dkt. 813-1 | 2025-11-19 | Licences Pegasus exclusively to governments, with MoD licences |
| E-13 | C | news_investigation | Reuters | 2024-12-21 | Complaint alleged surveillance of 1,400 people including journalists and activists |
| E-14 | C | news_investigation | OCCRP, Pegasus Project explainer | 2021-07-18 | Consortium's account of NSO's response, including two terminated contracts |

### 4.1 Full citations and quoted language

**E-01.** United States District Court for the Northern District of California, *WhatsApp Inc. et al. v. NSO Group Technologies Limited et al.*, No. 19-cv-07123-PJH, Order Re Motions for Summary Judgment (20 December 2024), Dkt. 494.
Quote: "plaintiffs filed this lawsuit, alleging that defendants sent malware, using WhatsApp's system, to approximately 1,400 mobile phones and devices designed to infect those devices for the purpose of surveilling the users of those phones and devices."
URL: https://www.govinfo.gov/content/pkg/USCOURTS-cand-4_19-cv-07123/pdf/USCOURTS-cand-4_19-cv-07123-24.pdf
Archive: pending. Access: public.

**E-02.** Same court, Final Judgment (12 November 2025), Dkt. 810.
Quote: "On May 6, 2025, a jury entered a unanimous verdict in favor of Plaintiffs and against Defendants in the total amount of $167,698,719 ... On October 17, 2025, the Court granted Plaintiffs' motion for a permanent injunction and remitted the punitive damages award to $4,002,471." The final judgment enters judgment of $4,447,190.
URL: https://www.govinfo.gov/content/pkg/USCOURTS-cand-4_19-cv-07123/pdf/USCOURTS-cand-4_19-cv-07123-44.pdf
Archive: pending.

**E-03.** US Department of Commerce, Office of Public Affairs, "Commerce Adds NSO Group and Other Foreign Companies to Entity List for Malicious Cyber Activities", 3 November 2021.
Quote: "NSO Group and Candiru (Israel) were added to the Entity List based on evidence that these entities developed and supplied spyware to foreign governments that used these tools to maliciously target government officials, journalists, businesspeople, activists, academics, and embassy workers." Also: "These tools have also enabled foreign governments to conduct transnational repression".
URL: https://www.commerce.gov/news/press-releases/2021/11/commerce-adds-nso-group-and-other-foreign-companies-entity-list
Archive: pending.
Access: automated requests receive HTTP 403 from this host. The page is public in a browser. Checked 2026-11-28.

**E-04.** Bureau of Industry and Security, "Addition of Certain Entities to the Entity List", final rule, 86 FR 60759, effective 4 November 2021.
URL: https://www.federalregister.gov/documents/2021/11/04/2021-24123/addition-of-certain-entities-to-the-entity-list

**E-05.** Citizen Lab, "BLASTPASS: NSO Group iPhone Zero-Click, Zero-Day Exploit Captured in the Wild", 7 September 2023.
Quote: "Last week, while checking the device of an individual employed by a Washington DC-based civil society organization with international offices, Citizen Lab found an actively exploited zero-click vulnerability being used to deliver NSO Group's Pegasus mercenary spyware."
URL: https://citizenlab.ca/blastpass-nso-group-iphone-zero-click-zero-day-exploit-captured-in-the-wild/
Archive: pending.

**E-06.** Apple, "About the security content of iOS 16.6.1 and iPadOS 16.6.1", 7 September 2023, CVE-2023-41064 and CVE-2023-41061.
URL: https://support.apple.com/en-us/HT213905

**E-07.** Amnesty International Security Lab, "Forensic Methodology Report: How to Catch NSO Group's Pegasus", 18 July 2021. Technical method for detecting Pegasus traces on a device, including infrastructure indicators.
URL: https://www.amnesty.org/en/latest/research/2021/07/forensic-methodology-report-how-to-catch-nso-groups-pegasus/

**E-08.** Amnesty International, "Massive data leak reveals Israeli NSO Group's spyware used to target activists, journalists, and political leaders globally", 18 July 2021.
Quote: Pegasus, "when surreptitiously installed on victims' phones, allows an attacker complete access to the device's messages, emails, media, microphone, camera, calls and contacts."
Also: "Amnesty International's Security Lab examined data from 67 phones whose numbers were in the list. Thirty-seven phones showed traces of Pegasus activity: 23 phones were successfully infected, and 14 showed signs of attempted targeting." (also E-14 for this sentence)
URL: https://www.amnesty.org/en/latest/press-release/2021/07/the-pegasus-project/

**E-09.** The Guardian, "Revealed: leak uncovers global abuse of cyber-surveillance weapon", 18 July 2021; and "Demonstrations and inquiries: the global impact of the Pegasus project", 23 July 2021.
Quote: "media partners were able to identify 10 governments believed to be responsible for selecting the targets: Azerbaijan, Bahrain, Kazakhstan, Mexico, Morocco, Rwanda, Saudi Arabia, Hungary, India, and the United Arab Emirates. Citizen Lab has also found evidence of all 10 being clients of NSO."
URL: https://www.theguardian.com/news/2021/jul/23/demonstrations-and-inquiries-the-global-impact-of-the-pegasus-project

**E-10.** NSO Group, responses to the Pegasus Project, reproduced by OCCRP, 18 to 21 July 2021.
Quote: "NSO Group has good reason to believe that this list of 'thousands of phone numbers' is not a list of numbers targeted by governments using Pegasus, but instead, may be part of a larger list of numbers that might have been used by NSO Group customers for other purposes." And: "due to contractual and national security considerations, NSO cannot confirm or deny the identity of our government customers."
URL: https://www.occrp.org/en/the-pegasus-project/nso-group-responds

**E-11.** NSO Group, Transparency and Responsibility Report 2024, published January 2025.
Quote: "all sales are subject to approval by the Israeli Ministry of Defense's Defense Exports Control Agency (DECA)."
URL: https://www.nsogroup.com/wp-content/uploads/2025/02/2024-Transparency-and-Responsibility-Report.pdf

**E-12.** Declaration of Yaron Shohat in support of defendants' motion to stay the permanent injunction, No. 4:19-cv-07123-PJH, Dkt. 813-1, 19 November 2025.
Quote: "NSO markets and licenses its Pegasus technology exclusively to sovereign governments and government agencies ... and it does so only after receiving required export control licenses from the Israeli Ministry of Defense."
URL: https://storage.courtlistener.com/recap/gov.uscourts.cand.350613/gov.uscourts.cand.350613.813.1.pdf

**E-13.** Reuters, "US judge finds Israel's NSO Group liable for hacking in WhatsApp lawsuit", 21 December 2024.
Quote: "The lawsuit alleged the intrusion allowed the surveillance of 1,400 people, including journalists, human rights activists and dissidents."
URL: https://www.reuters.com/technology/cybersecurity/us-judge-finds-israels-nso-group-liable-hacking-whatsapp-lawsuit-2024-12-21
Access: automated requests receive HTTP 401; the article is subscription-restricted. The underlying facts are carried by E-01 and E-02. Checked 2026-11-28.

**E-14.** OCCRP, "About the Project", 18 July 2021, and "NSO Group Responds", 18 July 2021.
Quote: "a list of over 50,000 phone numbers in nearly 50 countries, which is believed to be a list of numbers that have been 'selected for targeting' by NSO clients."
URL: https://www.occrp.org/en/the-pegasus-project/about-the-project

---

## 5. Right of reply

This draft has not been sent to NSO Group. Under manifesto section 3.7 the entity is invited to respond before the entry is promoted, and any response is published beside it.

The public record already contains the entity's position, and it is summarised here rather than paraphrased away:

1. NSO denies that the leaked list is a list of targets, and its retained counsel described the numbers as consistent with HLR lookup data (E-10).
2. NSO states that it does not operate the systems it sells and has no access to customer data (E-10, E-11).
3. NSO states that it licenses only to governments, that every sale requires DECA approval, and that customers sign end-user certificates (E-11, E-12).
4. NSO's chief executive stated in July 2021 that the company had terminated contracts with two clients over human rights concerns (E-14).
5. NSO states that Pegasus is not a mass surveillance tool and is used against pre-identified numbers one at a time (E-11).

A reply request should ask NSO for: the number of active licences by country; the number of contracts terminated and the grounds; the audit rights it holds over customers; and its response to the Commerce determination of November 2021.

---

## 6. What this entry does not establish

6.1 It does not establish that any named government actually infected any named person. The consortium's data is characterised as selection for targeting, not proof of infection for every number; only 23 infections were forensically confirmed (E-08, E-14).

6.2 It does not establish that NSO knew of specific targeting decisions in advance. The Grade A evidence establishes supply to governments that used the tools against the listed categories, which is the P04 test, not proof of intent as to each target.

6.3 Deployment jurisdictions are attributed from consortium reporting and Citizen Lab's client findings (E-09). NSO disputes the client list. The attribute applies to the jurisdiction, not to a named agency.

6.4 The court record concerns unauthorised access to WhatsApp's servers in 2019. It is not a finding that Pegasus was used lawfully or unlawfully in any other country.

6.5 No archive copies have been made yet for E-01 to E-14. Manifesto section 3.3 is therefore not satisfied, and the gate holds on that ground independently of the review status.

---

## 7. Review record

| Check | Status |
| --- | --- |
| Reviewer 1 assigned and signed | no |
| Reviewer 2 independent citation check | no |
| Grade A or B source per material assertion | yes, see 4 |
| Two independent publishers per assertion | partly: the client-attribution assertion rests on one consortium (E-09, E-14) |
| Archive copies made | no |
| Right of reply sent | no |
| Legal review | not required, no individuals named |
| Gate result | HOLD |

The entry is published here in draft to demonstrate the schema. It is not a registry finding, and the status field is set to alleged because the two-reviewer rule has not been met.

---

## 8. To verify

1. Whether the Commerce determination cites underlying evidence that can be obtained, or rests on classified material.
2. Whether the Israeli Defense Exports Control Agency has published any refusal or suspension decision concerning NSO.
3. The current ownership and corporate structure of NSO Group and Q Cyber Technologies.
4. Whether the Ninth Circuit has stayed the permanent injunction, and the status of the appeal as at the review date.
5. Whether NSO has published the number of terminated contracts since 2021.
6. Archive copies for every source, and a retained hash for each.
7. Whether the 2016 start date is supportable from the leaked data or only from secondary reporting.
