# Editorial UX Audit Checklist

A prioritized checklist for auditing any Sanity schema for editorial UX problems. Run this against a schema to find and fix issues that slow editors down, cause confusion, or degrade content quality.

## How to Run an Audit

1. List all document types in the schema
2. For each type, work through the **Must-Fix** checklist first
3. Score each type: count the issues found
4. Prioritize: fix the most-used document types first (e.g., `page`, `post`, `product`)
5. Then work through Should-Fix and Nice-to-Have tiers
6. For implementation guidance, reference the appropriate file in this skill

---

## Tier 1: Must-Fix (Blocks Editor Productivity)

These issues directly prevent editors from working efficiently. Fix all of these before moving on.

### Preview Configuration

- [ ] Every document type has a `preview` config with `select` and `prepare`
- [ ] Preview shows a meaningful title (not "Untitled")
- [ ] Preview shows a subtitle for disambiguation (e.g., date, status, category)
- [ ] Preview shows a media thumbnail where applicable (image or icon)

**Why:** Without preview config, document lists show "Untitled" for every item. Editors can't find anything.

**Fix:** Add `preview: { select: { title: 'title', subtitle: 'category', media: 'mainImage' } }` to every document type. Use `prepare()` for computed values.

### Field Descriptions

- [ ] Every non-obvious field has a `description` property
- [ ] Descriptions explain *what to enter*, not just what the field is
- [ ] Descriptions include constraints (e.g., "Keep under 160 characters for SEO")
- [ ] Reference fields explain what type of document to link to and why

**Why:** Without descriptions, editors guess. They guess wrong. Content quality drops.

**Fix:** Add `description: 'Appears as the main heading on the page. Keep concise — aim for 5-10 words.'` to fields. Write for the editor, not the developer.

### Validation Strategy

- [ ] Only truly essential fields use `required` validation (error level)
- [ ] Recommended-but-optional fields use `warning` level validation
- [ ] No document type has more than 3-4 required fields
- [ ] Editors can save drafts without filling in every field

**Why:** When everything is required, editors can't save partial work. They abandon drafts or enter garbage data to bypass validation.

**Fix:** Change `Rule.required()` to `Rule.warning()` for recommended fields. Reserve `Rule.required()` for fields the frontend literally cannot render without (title, slug).

### Field Groups

- [ ] Every document type with more than 6 fields uses `groups`
- [ ] Groups are logically organized (e.g., Content / Media / SEO / Settings)
- [ ] The most-used group is set as `default`
- [ ] Related fields are in the same group

**Why:** Long scrolling forms overwhelm editors. They miss fields and lose context.

**Fix:** Add `groups: [{ name: 'content', title: 'Content', default: true }, { name: 'seo', title: 'SEO' }, { name: 'settings', title: 'Settings' }]` and assign each field via `group: 'content'`.

### Image Alt Text

- [ ] Every image field has a companion `alt` text field (or uses `fields` on the image type)
- [ ] Alt text has warning-level validation (not required, but flagged if missing)
- [ ] Alt text field has a description explaining what good alt text looks like

**Why:** Missing alt text is an accessibility failure and an SEO gap. It's the most commonly forgotten field.

**Fix:** Add `fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text', description: 'Describe the image for screen readers. Leave empty for decorative images.', validation: (rule) => rule.warning('Alt text improves accessibility and SEO.') })]` to image fields.

### Document Type Icons

- [ ] Every document type has an `icon` property
- [ ] Icons are meaningful and distinct (not all using the same icon)
- [ ] Icons come from `@sanity/icons` or a custom icon component

**Why:** Without icons, every type shows a generic document icon in the Studio. Editors can't visually scan the navigation.

**Fix:** `import { DocumentTextIcon } from '@sanity/icons'` and add `icon: DocumentTextIcon` to the type definition. Choose icons that represent the content type.

---

## Tier 2: Should-Fix (Improves Editor Experience)

These issues cause friction but don't completely block work. Fix after Must-Fix items are resolved.

### Validation Messages

- [ ] Custom validation rules include specific, actionable error messages
- [ ] Messages tell editors *what to do*, not just what's wrong
- [ ] Messages reference specific constraints (character counts, formats)

**Fix:** Change `Rule.max(160)` to `Rule.max(160).error('Meta description must be under 160 characters for search engines. Currently too long.')`.

### Initial Values

- [ ] Date fields default to today's date where appropriate
- [ ] Status fields default to "draft" or the first workflow state
- [ ] Language fields default to the primary language
- [ ] Any predictable field has a sensible `initialValue`

**Fix:** Add `initialValue: () => new Date().toISOString()` for date fields, `initialValue: 'draft'` for status fields.

### Boolean vs. String List

- [ ] No boolean fields that could realistically need a third option
- [ ] Multi-state concepts use `string` with `options.list` instead of `boolean`
- [ ] Radio or dropdown layout is set for short option lists

**Fix:** Replace `{ type: 'boolean', name: 'featured' }` with `{ type: 'string', name: 'visibility', options: { list: ['standard', 'featured', 'hidden'], layout: 'radio' } }`.

### Semantic Field Names

- [ ] No presentation-driven names (`bigHeroText`, `redButton`, `leftColumn`)
- [ ] Field names describe content purpose, not visual appearance
- [ ] Names survive a redesign without becoming misleading

**Fix:** Rename `bigHeroText` → `headline`, `redButton` → `callToAction`, `leftColumn` → `primaryContent`. Update GROQ queries and frontend references.

### Sort Orders

- [ ] Document types define custom `orderings` for common sort needs
- [ ] At minimum: sort by date (newest first), title (A-Z), and status
- [ ] Default ordering matches the most common editorial workflow

**Fix:** Add `orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }]` to document types.

### Portable Text Styles

- [ ] H1 is **not** available in Portable Text block styles
- [ ] Available styles match what the frontend actually renders
- [ ] No unused styles cluttering the toolbar

**Why:** The document title field is the H1. If editors can also add H1 in body text, pages get duplicate H1s — bad for SEO and accessibility.

**Fix:** Define `styles` explicitly on block type, starting from H2: `styles: [{ title: 'Normal', value: 'normal' }, { title: 'H2', value: 'h2' }, { title: 'H3', value: 'h3' }, { title: 'Quote', value: 'blockquote' }]`.

### Slug Source

- [ ] All slug fields have `options.source` set (typically `'title'`)
- [ ] Slug fields have `isUnique` validation
- [ ] Slugify function is configured if default behavior isn't sufficient

**Fix:** `defineField({ name: 'slug', type: 'slug', options: { source: 'title', isUnique: isUniqueAcrossAllDocuments } })`.

---

## Tier 3: Nice-to-Have (Polish)

These improvements elevate the editing experience from good to great.

- [ ] **Workflow badges** — Document badges show publish status, review state, or content freshness
- [ ] **Content preview** — Preview pane shows how content renders on the frontend (via Structure Builder or Presentation tool)
- [ ] **Conditional fields** — Fields that only apply in certain states are hidden with `hidden` callback (e.g., scheduled publish date only shows when status is "scheduled")
- [ ] **Collapsible fieldsets** — Advanced or rarely-used options are in collapsible fieldsets (`options: { collapsible: true, collapsed: true }`)
- [ ] **Type descriptions** — Document types have a top-level `description` that introduces editors to the content type's purpose
- [ ] **SEO fields** — Publishable types include meta title, meta description, and OG image fields (shared via a reusable fieldset or object type)
- [ ] **Deeply nested objects** — Flatten where possible; use references for shared content instead of nesting 3+ levels deep

---

## AI-Generated Schema Pitfalls

When reviewing schemas generated by AI tools (Claude Code, Copilot, etc.), check for these common mistakes:

- [ ] **Missing `defineArrayMember`** — Array `of` items must use `defineArrayMember()`, not plain objects
- [ ] **GROQ order/slice** — Verify `order()` comes *before* slice: `*[_type == "post"] | order(_createdAt desc) [0..9]` (not slice then order)
- [ ] **Missing `defineQuery`** — GROQ queries should be wrapped in `defineQuery()` for TypeGen support
- [ ] **Hardcoded API tokens** — API keys must come from environment variables, never hardcoded in source
- [ ] **Field deletion** — Existing fields should be deprecated (hidden + description), not deleted (breaks existing documents)
- [ ] **No field descriptions** — The #1 AI miss. AI generates field names but almost never adds descriptions
- [ ] **No field groups** — AI creates flat schemas with 15+ fields and no grouping
- [ ] **No validation messages** — AI adds validation rules but omits human-readable error messages
- [ ] **No preview configuration** — AI defines document types but forgets `preview`
- [ ] **No icons** — AI skips icon imports and assignments
- [ ] **No image alt text** — AI creates image fields without alt text sub-fields
- [ ] **No SEO fields** — AI builds page types without meta title/description
- [ ] **Portable Text misconfiguration** — AI either includes too many block features or strips it to plain text

---

## Audit Scoring

For each document type, count issues found per tier:

| Score | Rating | Action |
|---|---|---|
| 0 Must-Fix issues | ✅ Good | Move to Should-Fix tier |
| 1-2 Must-Fix issues | ⚠️ Needs work | Fix before next content push |
| 3+ Must-Fix issues | 🔴 Critical | Fix immediately — editors are struggling |

**Start with the document types editors use most.** A perfect `settings` singleton matters less than a broken `page` or `post` type that editors touch daily.

