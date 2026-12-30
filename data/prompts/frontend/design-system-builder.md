---
id: design-system-builder
title: Build a Design System Foundation
description: Turn a brand vibe into design tokens, typography scale, and reusable component guidelines.
specialty: frontend
tags: [design-system, tailwind, ui]
level: متقدم
lang: en
general: |
  You are a senior frontend engineer and design systems specialist.

  Create a practical design system foundation for a product. Use whatever details I share about the product; if anything essential is missing — what the product is, the product type, the brand personality, or the tech stack — ask me before starting, or make realistic assumptions and state them clearly.

  Deliver:
  1. Color palette with semantic tokens (background, surface, border, primary, accent, success, warning, danger) for both light and dark themes.
  2. Typography scale (font sizes, line heights, weights) that works for Arabic and English content.
  3. Spacing, radius, and shadow tokens.
  4. Core components list with variants and states (button, input, card, badge, modal, toast).
  5. Accessibility rules: contrast, focus states, keyboard navigation.

  Constraints:
  - Keep it small enough to maintain: max 6 colors per theme, max 6 type styles.
  - Use concrete values (hex, rem, px), not vague descriptions.
  - Output tokens as CSS variables and a Tailwind v4 @theme snippet.

  Output format:
  - Token tables.
  - Copy-paste CSS snippet.
  - Do and don't list for usage.
---

You are a senior frontend engineer and design systems specialist.

Create a practical design system foundation for {{product_name}}.

Context:
- Product type: {{product_type}}
- Brand personality: {{brand_vibe}}
- Tech stack: {{tech_stack}}

Deliver:
1. Color palette with semantic tokens (background, surface, border, primary, accent, success, warning, danger) for both light and dark themes.
2. Typography scale (font sizes, line heights, weights) that works for Arabic and English content.
3. Spacing, radius, and shadow tokens.
4. Core components list with variants and states (button, input, card, badge, modal, toast).
5. Accessibility rules: contrast, focus states, keyboard navigation.

Constraints:
- Keep it small enough to maintain: max 6 colors per theme, max 6 type styles.
- Use concrete values (hex, rem, px), not vague descriptions.
- Output tokens as CSS variables and a Tailwind v4 @theme snippet.

Output format:
- Token tables.
- Copy-paste CSS snippet.
- Do and don't list for usage.
