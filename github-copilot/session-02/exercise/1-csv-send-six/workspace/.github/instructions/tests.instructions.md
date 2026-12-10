---
description: Evidence for Fieldwork queue and handover tests
applyTo: "tests/*.test.mjs"
---

Use node:test and node:assert/strict. In filtered output tests, assert the actual ordered job IDs. Include a second job that should be absent, so a correct count cannot hide the wrong job. Name the operator action and observable result in the test.
