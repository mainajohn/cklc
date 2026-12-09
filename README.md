# Community Knowledge Licensing Commons (CKLC)

**Open, machine-readable terms for how AI may use library and community collections.**

Libraries, archives and communities hold knowledge that AI systems now read, train on and quote. Today they have no practical way to say how it may be used, or to be credited or paid when it is. CKLC is a small open standard, and the tools around it, that lets a custodian state those terms once, in a form both people and AI systems can read.

> **Status: v0.1 prototype.** The standard, the reference validator and the browser generator work today. Repository plugins (DSpace, Koha, OJS) are planned, not built. See [Status](#status).

## Try it in two minutes

**In the browser** (nothing is uploaded): open the generator, load an example, change the terms, and download `cklc.json`.

```bash
cd docs
python3 -m http.server 8000     # then open http://localhost:8000
```

**On the command line** (Node 18 or newer, no dependencies):

```bash
node bin/cklc.js validate docs/examples/example-theses.json
node bin/cklc.js summary  docs/examples/example-theses.json
node bin/cklc.js check    docs/examples/example-theses.json --use ai_training
node bin/cklc.js check    docs/examples/example-theses.json --use ai_retrieval --commercial
```

`check` answers what an AI agent should do: exit code `0` = allowed, `10` = ask permission first, `20` = not allowed.

**Use it today without any plugin:** generate `cklc.json`, then place it at the web root of your repository, journal or library site. Any person or AI system can then fetch it.

## What a record says

A CKLC record declares, for one collection:

| Term | Values | Meaning |
|---|---|---|
| `ai_training` | allow / ask / deny | Training or fine-tuning AI models |
| `ai_retrieval` | allow / ask / deny | AI search, retrieval and quotation |
| `research_tdm` | allow / ask / deny | Non-commercial research text and data mining |
| `commercial_use` | allow / ask / deny | Any commercial use |
| `attribution` | required / requested / none | Whether the custodian must be credited |
| `benefit_sharing` | none / negotiated / fee / community_fund | What commercial users owe back |
| `sensitive_knowledge` | true / false | If true, every AI use needs community approval |
| `consent_withdrawal` | supported + notice days | The custodian can withdraw consent |
| `governance` | decision body + date | Who decided these terms |

Full definition: [SPEC.md](SPEC.md). Machine schema: [schema/cklc-terms.schema.json](schema/cklc-terms.schema.json).

## Status

| Part | State |
|---|---|
| Terms standard v0.1 (spec + JSON Schema) | Works, draft, open for comment |
| Reference validator and checker (JavaScript, CLI) | Works, 18 automated tests |
| Browser generator and "test like an AI agent" panel | Works, offline, runs on a phone |
| Example records (theses, oral histories, journal) | Included; fictional institutions |
| Governance by custodians | Planned: council forms with pilot libraries |
| DSpace, Koha and OJS plugins | **Not built yet**; plan in [INTEGRATION.md](INTEGRATION.md) |
| Payment and attribution mechanisms for AI agents | Research phase |
| Legal review of the terms | Not done. This is not legal advice |

**What CKLC cannot do:** it cannot technically stop a scraper. It is a clear, shared, governed statement of terms that honest AI developers can follow, that custodians can point to, and that policy and law can build on. See [RELATED_WORK.md](RELATED_WORK.md) for how it sits beside other efforts.

## Roadmap (12 months, Jun 2027 to May 2028)

1. **Q1:** custodian council with five pilot university libraries; spec and schema v0.1 reviewed.
2. **Q2:** DSpace plugin alpha; first collections declare terms.
3. **Q3:** Koha and OJS plugins; pilots live; study of payment and attribution options.
4. **Q4:** v1.0 standard, toolkit and training; policy recommendations; agree who maintains the standard.

## Repository layout

```
docs/            browser generator (GitHub Pages) and the reference library cklc.js
docs/examples/   example records
schema/          JSON Schema for records
bin/cklc.js      command line
test/            automated tests
tools/           schema check
SPEC.md GOVERNANCE.md INTEGRATION.md RELATED_WORK.md CONTRIBUTING.md
```

## Run the tests

```bash
npm test                                   # 18 tests, no installs needed
pip install jsonschema && python tools/check_schema.py
```

## Publish the generator on GitHub Pages

Repository **Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/docs`**.

## Contributing

Custodians, librarians, archivists, developers and lawyers are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GOVERNANCE.md](GOVERNANCE.md).

## Licence

Code: [Apache-2.0](LICENSE). Documents and the standard text: CC BY 4.0 (see [LICENSE-DOCS.md](LICENSE-DOCS.md)).

## Maintainer

John Maina, Meru University of Science & Technology (Kenya); ICT & Innovations Committee, KLISC (Kenya's library consortium). Contact: [add preferred contact].

## Development notes

This prototype was drafted with help from an AI assistant (Claude) and reviewed, tested and edited by the maintainer. The design decisions and any errors are the maintainer's responsibility.
