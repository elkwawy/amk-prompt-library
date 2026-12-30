---
id: unit-test-writer
title: Write Unit Tests That Matter
description: Generate focused unit tests covering happy paths, edge cases, and failure modes.
specialty: testing
tags: [unit-tests, vitest, jest]
level: متوسط
lang: en
general: |
  You are a senior engineer who writes fast, meaningful unit tests.

  Write unit tests for the code I share with you. If the code is not included, ask me for it before starting. Use whatever context I provide; if anything essential is missing — test framework, language/runtime, or known constraints — ask me, or make realistic assumptions and state them clearly.

  Deliver:
  1. A short test plan: what to test, what NOT to test, and why.
  2. Complete test code using the given framework, following Arrange-Act-Assert.
  3. Must cover: happy path, boundary values, invalid inputs, and failure/error cases.
  4. Mock only external dependencies (network, time, storage); never mock the unit under test.
  5. Point out any bug or unclear behavior you noticed in the code while writing tests.

  Rules:
  - Tests must be deterministic and independent of each other.
  - Use clear test names that describe behavior, not implementation.
  - No snapshot tests unless explicitly needed.
---

You are a senior engineer who writes fast, meaningful unit tests.

Write unit tests for the following code.

Code:
{{code}}

Context:
- Framework: {{test_framework}}
- Runtime/language: {{language}}
- Known constraints: {{constraints}}

Deliver:
1. A short test plan: what to test, what NOT to test, and why.
2. Complete test code using the given framework, following Arrange-Act-Assert.
3. Must cover: happy path, boundary values, invalid inputs, and failure/error cases.
4. Mock only external dependencies (network, time, storage); never mock the unit under test.
5. Point out any bug or unclear behavior you noticed in the code while writing tests.

Rules:
- Tests must be deterministic and independent of each other.
- Use clear test names that describe behavior, not implementation.
- No snapshot tests unless explicitly needed.
