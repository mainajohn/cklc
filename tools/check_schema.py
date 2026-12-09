"""Check that the JSON Schema accepts the shipped examples and rejects the broken fixtures.
Run: pip install jsonschema && python tools/check_schema.py
"""
import json, pathlib, sys
from jsonschema import Draft202012Validator, FormatChecker

root = pathlib.Path(__file__).resolve().parent.parent
schema = json.loads((root / "schema" / "cklc-terms.schema.json").read_text())
Draft202012Validator.check_schema(schema)
v = Draft202012Validator(schema, format_checker=FormatChecker())

failed = False
for f in sorted((root / "docs" / "examples").glob("*.json")):
    errs = list(v.iter_errors(json.loads(f.read_text())))
    print(("OK   " if not errs else "FAIL ") + str(f.relative_to(root)))
    failed |= bool(errs)
for name in ("invalid-no-contact.json", "invalid-bad-values.json"):
    f = root / "test" / "fixtures" / name
    errs = list(v.iter_errors(json.loads(f.read_text())))
    print(("OK   (rejected) " if errs else "FAIL (accepted) ") + str(f.relative_to(root)))
    failed |= not errs
sys.exit(1 if failed else 0)
