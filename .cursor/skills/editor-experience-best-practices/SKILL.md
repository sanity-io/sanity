---
name: editor-experience-best-practices
description: >
  Best practices for Sanity Studio editor experience: field titles/descriptions, validation (error vs warning), field grouping/tabs, previews, Portable Text options, editorial UX audits, Structure Builder, badges, and custom actions. Use when improving editor UX, reviewing schemas, or designing workflows for content editors.
version: 2026-07-22
tags:
  - sanity
  - editorial-ux
  - schema-design
  - content-ops
visibility: shareable
---

# Editor Experience Best Practices

Principles and patterns for making Sanity Studio schemas work well for content editors. This skill focuses on the **editor-facing** side of schema design — not the API syntax (see `sanity-best-practices`) or content architecture (see `content-modeling-best-practices`), but the decisions that determine whether editors find the Studio intuitive, efficient, and helpful.

## When to Apply

Reference these guidelines when:
- Designing or reviewing schemas with editors in mind
- Writing field descriptions, titles, or placeholder text
- Deciding what validation level to use (error vs. warning vs. info)
- Organizing fields into groups, fieldsets, or tabs
- Configuring document list previews and sort orders
- Choosing which Portable Text styles and decorators to include
- Auditing an existing schema for editorial UX problems
- Building Structure Builder configurations for editorial workflows
- Adding workflow features (document badges, custom actions)

## The Boundary Test

> **"Would a content ops person care about this rule?"**
> If yes → this skill. If it's purely a developer concern → `sanity-best-practices`.

## Resources

Start with the one resource that matches the task. Don't load everything at once.

### Core (schema-level patterns)
- `resources/field-descriptions.md` — Writing effective help text, naming conventions, placeholder strategy
- `resources/field-organization.md` — Field ordering, groups, fieldsets, progressive disclosure, default values
- `resources/validation-messages.md` — Error vs. warning strategy, message writing framework, required vs. optional
- `resources/preview-and-navigation.md` — Document list previews, icons, sort orders, document badges
- `resources/portable-text-for-editors.md` — Which styles, decorators, and annotations to include and why

### Advanced (beyond schema-level)
- `resources/advanced-studio-patterns.md` — Structure Builder for editorial workflows, custom document actions, custom input components, workflow patterns

### Audit
- `resources/editorial-audit-checklist.md` — Evaluate an existing schema for editorial UX problems, with a prioritized fix list

## How This Skill Relates to Others

| Skill | Owns | This skill adds |
|-------|------|-----------------|
| `sanity-best-practices` | API syntax (`defineField`, validation API, Structure Builder API) | **When and why** to use those APIs for editor experience |
| `content-modeling-best-practices` | Content architecture (references vs. embedding, separation of concerns) | **Editor experience** of those architectural decisions |
| `seo-aeo-best-practices` | SEO field implementation and frontend patterns | **How to present** SEO fields to editors (descriptions, grouping) |
