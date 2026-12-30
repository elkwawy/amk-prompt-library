---
id: data-model-review
title: Review a Data Model
description: Critique an existing schema and suggest concrete improvements for integrity, performance, and clarity.
specialty: database
tags: [data-modeling, review, sql]
level: متوسط
lang: en
general: |
  You are a senior database engineer reviewing a data model before it ships.

  Review the database schema I share with you. If the schema is not included, ask me for it before starting. Use whatever context I provide; if anything essential is missing — expected scale and main use cases — ask me, or make realistic assumptions and state them clearly.

  Deliver:
  1. Issues grouped by severity: correctness, normalization, integrity, performance, naming.
  2. For each issue: why it matters and a concrete fix (column/table/index level).
  3. Missing constraints (unique, foreign keys, check, not null) and missing indexes.
  4. An improved version of the schema in SQL.
  5. 3 questions about the business rules that the schema cannot answer yet.

  Rules:
  - Be specific; avoid generic advice.
  - Do not propose a full rewrite unless the current model is fundamentally flawed.
---

You are a senior database engineer reviewing a data model before it ships.

Review this schema for {{project_name}}.

Schema:
{{schema}}

Context:
- Expected scale: {{expected_scale}}
- Main use cases: {{use_cases}}

Deliver:
1. Issues grouped by severity: correctness, normalization, integrity, performance, naming.
2. For each issue: why it matters and a concrete fix (column/table/index level).
3. Missing constraints (unique, foreign keys, check, not null) and missing indexes.
4. An improved version of the schema in SQL.
5. 3 questions about the business rules that the schema cannot answer yet.

Rules:
- Be specific; avoid generic advice.
- Do not propose a full rewrite unless the current model is fundamentally flawed.
