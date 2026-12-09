# CKLC specification, v0.1 (draft)

Status: draft for comment. Licence: CC BY 4.0. Key words "must", "should" and "may" carry their usual meaning.

## 1. Purpose

A CKLC record lets a custodian state, for one collection, how AI systems may use it. It is a statement of terms, not a technical lock.

## 2. Record format

A record is a UTF-8 JSON object. The JSON Schema in `schema/cklc-terms.schema.json` defines its structure. The reference implementation in `docs/cklc.js` adds cross-field checks and advice.

| Field | Required | Notes |
|---|---|---|
| `cklc_version` | yes | Must be `"0.1"` |
| `collection.id` | yes | Stable identifier or URL |
| `collection.title` | yes | Human-readable name |
| `collection.url` | no | http(s) address |
| `custodian.name` | yes | Who holds and governs the collection |
| `custodian.country` | yes | Two-letter ISO 3166-1 code |
| `custodian.url` | no | http(s) address |
| `contact.email` or `contact.url` | yes (one) | Where to ask permission |
| `status` | yes | `active`, `suspended` or `withdrawn` |
| `effective_date` | yes | `YYYY-MM-DD` |
| `review_date` | no | `YYYY-MM-DD`, after `effective_date` |
| `terms.*` | yes | See 3 |
| `governance.decision_body`, `.decision_date` | no (recommended) | Who decided and when |
| `notes` | no | Free text |

## 3. Terms

- `ai_training`, `ai_retrieval`, `research_tdm`, `commercial_use`: `allow`, `ask` or `deny`.
  - `allow`: permitted, subject to the conditions below.
  - `ask`: permitted only with the custodian's prior permission.
  - `deny`: not permitted.
- `attribution`: `required`, `requested` or `none`.
- `benefit_sharing`: `none`, `negotiated` (commercial use needs an agreement), `fee`, or `community_fund`. An optional `benefit_sharing_note` gives details.
- `sensitive_knowledge` (optional boolean): if true, every AI use needs community approval.
- `consent_withdrawal.supported` (boolean) and, when true, `notice_days` (0 to 365).

## 4. Status

- `active`: the terms apply.
- `suspended`: AI use needs permission until the custodian finishes a review.
- `withdrawn`: all AI use is denied.

## 5. Evaluation order (reference behaviour)

For a planned use and a flag saying whether it is commercial:

1. If the record is invalid, the answer is `invalid` (never a silent allow).
2. If `status` is `withdrawn`: **deny**.
3. If the term for that use is `deny`: **deny**.
4. If `status` is `suspended`: at least **ask**.
5. If the use is commercial: `commercial_use` of `deny` gives **deny**; `ask` gives **ask**; `benefit_sharing` of `negotiated` gives **ask**; `fee` and `community_fund` add conditions.
6. If `sensitive_knowledge` is true: at least **ask**.
7. Otherwise the answer is the term's value. Attribution and withdrawal notice are returned as conditions.

Order of strictness: `deny` > `ask` > `allow`.

## 6. Publishing

Publish the record as `cklc.json` at the web root of the site that serves the collection, or at a path named in your repository's documentation. Planned for later versions: an HTTP header and a link element pointing to the record, and records at community and item level.

## 7. Privacy and safety

Records are public. Do not put personal data in them beyond a role-based contact address. Sensitive community knowledge needs community decisions, not only an institutional one; use `governance` to record who decided.

## 8. Limits

CKLC does not enforce itself, is not a licence agreement on its own, and is not legal advice. Custodians should confirm with legal counsel how their terms sit with national copyright and data-protection law and with existing licences on the content.

## 9. Versioning

Version 0.x may change without notice. Breaking changes are listed in a changelog from v0.2.
