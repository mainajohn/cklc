# Contributing

Thank you. Custodians, librarians, archivists, developers, lawyers and AI developers are all welcome.

## Ways to help

- **Try the generator** with a real collection and tell us what is unclear.
- **Open an issue** for a term that is missing or wrongly defined. Changes to the standard follow [GOVERNANCE.md](GOVERNANCE.md).
- **Improve the code.** Keep it dependency-free and covered by tests.

## Run the checks

```bash
npm test
pip install jsonschema && python tools/check_schema.py
```

Both must pass before a pull request is merged.

## Rules for code

- No runtime dependencies. The generator must work offline in a browser.
- Every new rule in `docs/cklc.js` needs a test in `test/cklc.test.js`.
- Examples use fictional institutions and `example.org` addresses.

## Conduct

Be respectful and assume good faith. The project will adopt the Contributor Covenant before it accepts outside pull requests; until then the maintainer will act on reports of poor conduct.
