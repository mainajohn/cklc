# Integration plan

Status: **plan only**. No plugin exists yet. What works today is the static file route below.

## Works today: static `cklc.json`

1. Create the record in the generator or by hand.
2. Check it: `node bin/cklc.js validate cklc.json`.
3. Place it at the web root of the repository, catalogue or journal site (for example `https://repository.example.org/cklc.json`).

## Planned plugins

| Platform | Language | Planned approach |
|---|---|---|
| DSpace | Java | Add a custom metadata schema for CKLC terms at community and collection level; serve a generated `cklc.json`; show a plain-language notice on collection pages. |
| Koha | Perl | Record terms in a catalogue note field (MARC 540, terms governing use and reproduction) for catalogue records; serve a site-level `cklc.json` from a plugin. |
| OJS | PHP | A journal-level settings page that writes and serves `cklc.json`, with a notice in the journal footer. |

Each plugin must: validate before saving, never publish an invalid record, keep a history of changes, and let the custodian set `status` to `suspended` or `withdrawn` in one step.

## Open questions for the pilots

- Which level matters most: site, collection or item?
- How do existing licences on theses and articles interact with custodian terms?
- What notice period for withdrawal is realistic for the pilot libraries?
