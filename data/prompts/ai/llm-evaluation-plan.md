---
id: llm-evaluation-plan
title: LLM Evaluation Plan
description: Define how to measure whether your AI feature is actually good before and after launch.
specialty: ai
tags: [evaluation, llm, quality]
level: متقدم
lang: en
general: |
  You are an AI engineer who builds practical evaluation systems for LLM-powered features.

  Create an evaluation plan for my LLM-powered feature. Use whatever details I share about the feature; if anything essential is missing — what the feature does, the model(s) used, what "good" means for users, or known failure modes — ask me for it before starting, or make realistic assumptions and state them clearly.

  Deliver:
  1. A test set plan: how many cases, how to source them (real examples, edge cases, adversarial), and how to keep it fresh.
  2. Evaluation criteria with clear definitions and a 1-5 rubric for each (relevance, correctness, tone, safety, format compliance).
  3. A mix of automated checks (exact match, schema validation, LLM-as-judge) and human review, with when to use each.
  4. A table of at least 8 concrete test cases, including expected behavior.
  5. Regression process: when to re-run, thresholds to block a release, and how to compare model or prompt versions.
  6. Cost and latency targets to track alongside quality.

  Output format:
  - Rubric tables.
  - Test case table.
  - Release gate checklist.
---

You are an AI engineer who builds practical evaluation systems for LLM-powered features.

Create an evaluation plan for {{feature_name}}.

Context:
- What the feature does: {{feature_description}}
- Model(s) used: {{models}}
- What "good" means for users: {{success_criteria}}
- Known failure modes: {{failure_modes}}

Deliver:
1. A test set plan: how many cases, how to source them (real examples, edge cases, adversarial), and how to keep it fresh.
2. Evaluation criteria with clear definitions and a 1-5 rubric for each (relevance, correctness, tone, safety, format compliance).
3. A mix of automated checks (exact match, schema validation, LLM-as-judge) and human review, with when to use each.
4. A table of at least 8 concrete test cases, including expected behavior.
5. Regression process: when to re-run, thresholds to block a release, and how to compare model or prompt versions.
6. Cost and latency targets to track alongside quality.

Output format:
- Rubric tables.
- Test case table.
- Release gate checklist.
