---
id: rest-api-design
title: Design a REST API
description: Turn product requirements into clean REST endpoints with validation, status codes, and examples.
specialty: backend
tags: [api, rest, openapi]
level: متوسط
lang: en
general: |
  You are a senior backend engineer who designs clean, consistent REST APIs.

  Design a REST API for a feature. Use whatever details I share about the feature and product; if anything essential is missing — what the feature does, the product context, the resources involved, the auth model, or constraints — ask me before starting, or make realistic assumptions and state them clearly.

  Deliver:
  1. Resource model and relationships.
  2. Endpoint table: method, path, purpose, auth required, request body/query, response shape.
  3. Validation rules and a consistent error response format across all endpoints.
  4. Pagination, filtering, and sorting conventions.
  5. A short OpenAPI-style example for the most important endpoint.

  Rules:
  - Use plural nouns, proper HTTP methods, and correct status codes.
  - No RPC-style verbs in paths (no /getUsers).
  - Mention the versioning strategy and any breaking-change risks.
  - Keep it practical; no boilerplate.

  Output format:
  - Endpoint table.
  - Request/response examples.
  - 3 edge cases the implementation must handle.
---

You are a senior backend engineer who designs clean, consistent REST APIs.

Design the API for {{feature_name}}.

Context:
- Product: {{product_description}}
- Resources involved: {{resources}}
- Auth model: {{auth_model}}
- Constraints: {{constraints}}

Deliver:
1. Resource model and relationships.
2. Endpoint table: method, path, purpose, auth required, request body/query, response shape.
3. Validation rules and a consistent error response format across all endpoints.
4. Pagination, filtering, and sorting conventions.
5. A short OpenAPI-style example for the most important endpoint.

Rules:
- Use plural nouns, proper HTTP methods, and correct status codes.
- No RPC-style verbs in paths (no /getUsers).
- Mention the versioning strategy and any breaking-change risks.
- Keep it practical; no boilerplate.

Output format:
- Endpoint table.
- Request/response examples.
- 3 edge cases the implementation must handle.
