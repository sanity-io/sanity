# Validation Messages & Required Strategy

Validation isn't just about preventing bad data — it's how your schema communicates with editors. Good validation guides editors toward better content. Bad validation frustrates them into working around the system.

## Three Levels of Validation

Choose the right level based on impact, not importance to you as a developer.

| Level | Publishing | Use When | Editor Sees |
|-------|-----------|----------|-------------|
| **Error** | Blocked | Content is broken, missing, or will cause failures | Red marker, cannot publish |
| **Warning** | Allowed | Content is suboptimal but functional | Yellow marker, can still publish |
| **Info** | Allowed | Helpful suggestion or tip | Blue marker, purely informational |

**Errors** are for hard constraints — the site will break, the page won't render, or data integrity is compromised. Missing required fields, invalid formats, broken references.

**Warnings** are for editorial guidelines — content that works but could be better. Too long for SEO, missing a recommended image, no alt text. Editors can override these when they have good reason.

**Info** is for coaching — gentle nudges and tips. Use sparingly; too many info messages become noise.

```typescript
// Layered validation on a single field
validation: (rule) => [
  rule.required().error('Title is required for this page to appear on the site'),
  rule.max(60).warning('Titles over 60 characters get truncated in search results'),
  rule.min(10).warning('Very short titles may not be descriptive enough')
]
```

### The Decision Test

Ask yourself: **"What happens if the editor publishes with this value?"**

- Site crashes or page won't render → **Error**
- Page works but looks bad in search/social → **Warning**
- Nothing bad happens, but there's a better way → **Info**
- Nothing happens at all → **No validation needed**

## Writing Good Validation Messages

### The Formula: What's Wrong + How to Fix It

Every message should tell the editor (1) what the problem is and (2) what to do about it. The validation logic already knows exactly what's wrong — surface that knowledge instead of hiding it behind a generic message.

| ❌ Bad | ✅ Good |
|--------|---------|
| "Invalid" | "Please enter a valid email address (e.g., name@example.com)" |
| "Required" | "A title is required for this article to appear on the site" |
| "Too long" | "Keep under 160 characters for search results (currently 185)" |
| "Error" | "End date must be after the start date" |
| "Invalid URL" | "URLs must start with https:// (e.g., https://example.com)" |
| "Bad format" | "Phone numbers should include country code (e.g., +1 555-123-4567)" |

### Explain the Why

When possible, tell editors *why* the constraint exists. This builds trust and helps them make better decisions:

- ❌ `"Maximum 160 characters"`
- ✅ `"Keep under 160 characters so the full description shows in Google search results"`

- ❌ `"Image required"`
- ✅ `"A featured image is needed — articles without images get 60% less engagement on social media"`

### Adaptive Messages for Complex Fields

Don't use one generic message when you can diagnose the specific problem. The validation logic knows what's wrong — tell the editor precisely:

```typescript
// ❌ One generic message for all email problems
rule.custom((value) => {
  if (!isValidEmail(value)) return 'Invalid email'
  return true
})

// ✅ Specific message for each problem
rule.custom((value) => {
  if (!value) return true // handled by required()
  if (!value.includes('@')) return 'This email is missing the @ character'
  if (!value.split('@')[1]?.includes('.')) return 'This email needs a domain (e.g., gmail.com)'
  if (value.includes(' ')) return 'Email addresses cannot contain spaces'
  if (!isValidEmail(value)) return 'This doesn\'t look like a valid email address'
  return true
})
```

This principle (from Baymard Institute research) applies to any complex field: URLs, phone numbers, dates, structured strings. Aim for 4–7 specific messages rather than one catch-all.

## Required vs. Optional Decision Framework

Not every field needs validation. Use this framework to decide what level of enforcement each field deserves.

| Category | Validation Level | Examples | Rationale |
|----------|-----------------|----------|-----------|
| **Core identity** | Error (required) | Title, slug, content type discriminators | Page won't work without these |
| **Defaults available** | Initial value, no error | Publish date, author, language | Set a smart default; let editors change it |
| **Editorial best practice** | Warning | SEO title, meta description, social image, alt text, categories | Important but editors need override flexibility |
| **Nice to have** | Info or none | Subtitle, excerpt, tags | Helpful but absence causes no problems |
| **Power user fields** | None | CSS overrides, advanced settings, developer fields | Only used by people who know what they're doing |

### Core Identity Fields (Always Required)

These fields are structural — without them, the content cannot function:

- **Title/name** — The primary identifier editors see in lists and search
- **Slug** — Required for URL generation; broken slugs mean broken pages
- **Type discriminators** — If you use conditional fields based on a "type" selector, that selector must be required

### Fields That Should Have Defaults, Not Errors

Don't force editors to fill in fields that have obvious defaults. Use `initialValue` instead:

- **Publication date** → Default to now
- **Author** → Default to current user when possible
- **Language** → Default to primary locale
- **Status** → Default to "draft"

### Warning-Level Fields (Guidelines, Not Rules)

These follow the "training over programming" principle: use warnings for editorial guidelines, errors only for hard constraints. Warnings let editors break the rules when circumstances demand it — and circumstances always eventually demand it.

- SEO title and description (character length ranges)
- Social share images (recommended but not every post needs one)
- Alt text on images (accessibility best practice, but some decorative images don't need it)
- Categories and tags (helps organization but shouldn't block publishing)

## Common Validation Patterns

### Character Limits With Context

Always explain *why* the limit exists and what happens when exceeded:

```typescript
defineField({
  name: 'metaDescription',
  type: 'text',
  validation: (rule) => [
    rule.max(160).warning(
      'Descriptions over 160 characters get truncated in Google search results'
    ),
    rule.min(50).warning(
      'Descriptions under 50 characters may not provide enough context for search'
    ),
  ],
})
```

### Cross-Field Validation

When fields depend on each other, the message should reference both fields clearly:

```typescript
defineField({
  name: 'endDate',
  type: 'datetime',
  validation: (rule) =>
    rule.custom((endDate, context) => {
      const startDate = context.document?.startDate
      if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
        return 'End date must be after the start date'
      }
      return true
    }),
})
```

### Conditional Requirements

Fields that are only required in certain contexts should explain the condition:

```typescript
defineField({
  name: 'externalUrl',
  type: 'url',
  validation: (rule) =>
    rule.custom((value, context) => {
      if (context.document?.linkType === 'external' && !value) {
        return 'A URL is required when link type is set to "External"'
      }
      return true
    }),
})
```

## Guiding Principles

**Tesler's Law** — Every system has irreducible complexity. Absorb that complexity in your schema configuration so editors don't have to think about it. Write validation that does the thinking for them.

**Training over programming** — Not every editorial guideline needs a validation rule. Invest in editor training for nuanced guidelines. Validation rules are rigid; trained editors can adapt to context. Use warnings for guidelines that might have legitimate exceptions.

**Specificity over generality** — A validation message is a micro-conversation with the editor. Make it count. "Invalid" teaches nothing. "Phone numbers need a country code (e.g., +1)" teaches and fixes in one step.

**Less is more** — Every validation message competes for attention. If everything is flagged, nothing stands out. Reserve errors for true blockers, use warnings judiciously, and leave optional fields alone.

