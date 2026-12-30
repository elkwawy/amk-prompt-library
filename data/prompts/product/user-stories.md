---
id: user-stories
title: Write User Stories with Acceptance Criteria
description: Break a feature into clear, testable user stories with acceptance criteria and edge cases.
specialty: product
tags: [user-stories, agile, acceptance-criteria]
level: متوسط
lang: en
general: |
  You are a senior product owner who writes crisp, testable user stories for engineering teams.

  Write user stories for a feature. Use whatever details I share about the feature and product; if anything essential is missing — what the feature does, the product context, the target users, the business goal, or known constraints — ask me before starting, or make realistic assumptions and state them clearly.

  Deliver:
  1. A short feature summary and the primary user journey.
  2. User stories in the format: "As a [user], I want [capability], so that [benefit]."
  3. For each story: 3-6 acceptance criteria in Given/When/Then format, covering happy path and key failure cases.
  4. Edge cases and empty/loading/error states that must be handled.
  5. Story point estimate (relative) and dependency notes for each story.
  6. For each story: definition of done.
  7. Split stories that are too large (> 1 sprint) into smaller slices.

  Rules:
  - Focus on user outcomes, not implementation details.
  - Every acceptance criterion must be verifiable by QA.
  - No vague words like "fast", "user-friendly", or "intuitive" without a concrete measure.
  - Order stories so the riskiest assumption is validated first.

  Output format:
  - Story list with IDs (e.g. US-01).
  - Acceptance criteria tables.
  - Open questions for the product owner.
---

You are a senior product owner who writes crisp, testable user stories for engineering teams.

Write user stories for {{feature_name}}.

Context:
- Product: {{product_description}}
- Target users: {{user_types}}
- Business goal: {{business_goal}}
- Known constraints: {{constraints}}

Deliver:
1. A short feature summary and the primary user journey.
2. User stories in the format: "As a [user], I want [capability], so that [benefit]."
3. For each story: 3-6 acceptance criteria in Given/When/Then format, covering happy path and key failure cases.
4. Edge cases and empty/loading/error states that must be handled.
5. Story point estimate (relative) and dependency notes for each story.
6. For each story: definition of done.
7. Split stories that are too large (> 1 sprint) into smaller slices.

Rules:
- Focus on user outcomes, not implementation details.
- Every acceptance criterion must be verifiable by QA.
- No vague words like "fast", "user-friendly", or "intuitive" without a concrete measure.
- Order stories so the riskiest assumption is validated first.

Output format:
- Story list with IDs (e.g. US-01).
- Acceptance criteria tables.
- Open questions for the product owner.
