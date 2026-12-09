# Field Descriptions & Naming

How to write effective `title`, `description`, and `placeholder` values that help editors create better content — and that also guide AI agents working with the schema.

## Writing Effective Descriptions

Every non-obvious field should have a `description`. A good description does three things: tells the editor **what** to write, **why** it matters, and **how long** it should be.

### Be Specific and Actionable

```ts
// ❌ Vague — doesn't help the editor
defineField({
  name: 'metaDesc',
  title: 'Search Description',
  type: 'text',
  description: 'Enter a description',
})

// ✅ Specific — explains purpose, impact, and constraints
defineField({
  name: 'metaDesc',
  title: 'Search Description',
  type: 'text',
  description:
    'Write a 1-2 sentence summary that appears in Google search results and social shares. Keep under 160 characters for optimal display.',
})
```

### Description Writing Checklist

Apply these principles when writing field descriptions:

- **Explain the impact** — Where does this content appear? "This is the browser tab title and appears in Google search results."
- **Include constraints** — Length limits, format requirements. "Keep under 60 characters for optimal display."
- **Give examples** — When the expected format isn't obvious. "e.g., 'How to build a content model in Sanity'"
- **Keep it scannable** — 1-2 sentences max. Editors scan, they don't read paragraphs.
- **Use the editor's language** — Say "search results" not "meta tags." Say "social share image" not "OG image."

### Triple-Duty Descriptions

Well-written descriptions serve three audiences simultaneously:

1. **Editors** see them as inline help text in the Studio
2. **AI agents** use them to understand what content to generate or suggest
3. **Developers** read them as living documentation of content requirements

A description like *"Write a compelling headline for the article. Keep under 70 characters. This appears as the main heading on the article page and in RSS feeds."* works for all three.

## Four Categories of Help Text

Based on Eileen Webb's "Training the CMS" framework, consider these four angles when writing descriptions:

| Category | What it answers | Example |
|---|---|---|
| **Messaging** | What's the underlying message? Who's the audience? | "Speak directly to potential customers. Focus on the benefit, not the feature." |
| **Style & Voice** | What tone, length, or grammatical structure? | "Use sentence case. Write in active voice. Keep under 120 characters." |
| **Technical** | File formats, aspect ratios, quality? | "Upload the highest resolution JPG or PNG. Sanity handles resizing — just ensure the correct aspect ratio (e.g. 16:9 for hero images)." |
| **Design & Display** | Where does this appear? Any art-direction needs? | "Displayed as a full-width banner on the homepage. Image will be cropped to 16:9." |

Not every field needs all four. Pick the categories that prevent the most common mistakes for that field.

## Before & After: Description Quality

| Field | ❌ Before | ✅ After |
|---|---|---|
| SEO Title | "The page title" | "Browser tab title that appears in Google results. Keep under 60 characters." |
| Featured Image | "Upload an image" | "Main image shown at the top of the article and in social shares. Upload the highest resolution available — Sanity's asset pipeline handles resizing. Ensure the correct aspect ratio (e.g. 16:9 for social shares, 1200×630px for OG images)." |
| Excerpt | "A short description" | "1-2 sentence preview shown on listing pages and in RSS feeds. Aim for 120-160 characters." |
| Author Bio | "About the author" | "A brief third-person bio. 1-2 sentences, e.g., 'Jane is a senior engineer at Acme, specializing in distributed systems.'" |
| CTA Label | "Button text" | "Text for the call-to-action button. Use an action verb, e.g., 'Get started' or 'Read the guide'. Max 25 characters." |
| Slug | "The URL slug" | "The URL path for this page. Auto-generated from the title — only edit if you need a shorter or clearer URL." |

## When to Skip Descriptions

Not every field needs a description. Skip them when:

- The field is **self-explanatory** — "Title", "Name", "Email" need no further explanation
- The **title alone provides enough context** — if you renamed `ogImage` to "Social Share Image", the title may be sufficient
- The field is part of a **well-understood pattern** — editors who create articles daily don't need "Enter the article body" on the rich text field

When in doubt, add the description. It costs nothing and helps new editors and AI agents.

## Editor-Centric Naming

The `name` property is for developers (camelCase, used in queries and code). The `title` property is for editors (human-readable, shown in the Studio).

| Developer `name` | Editor `title` | Why |
|---|---|---|
| `ogImage` | Social Share Image | Editors don't know what "OG" means |
| `metaDesc` | Search Description | "Meta description" is developer jargon |
| `cta` | Call to Action | Spell out abbreviations |
| `href` | Link URL | Use the concept, not the HTML attribute |
| `alt` | Image Description (for accessibility) | Explain the purpose, not the attribute |
| `slug` | URL Path | "Slug" is CMS jargon unfamiliar to most editors |

### Boolean Field Naming

Boolean fields deserve special attention. The title should read as a question the editor can answer yes/no:

```ts
// ❌ Unclear what "true" means
defineField({ name: 'featured', title: 'Featured', type: 'boolean' })

// ✅ The title makes the choice obvious
defineField({
  name: 'featured',
  title: 'Featured?',
  type: 'boolean',
  description: 'Featured articles appear in the hero section on the homepage.',
})

// ✅ More examples of clear boolean titles
// title: 'Show on homepage?'
// title: 'Hide from search engines?'
// title: 'Enable comments?'
```

## Placeholder Strategy

Use `placeholder` sparingly — only to hint at the expected **format**, not to repeat the label or describe the field.

```ts
// ✅ Good — shows the expected format
defineField({
  name: 'website',
  title: 'Website',
  type: 'url',
  placeholder: 'https://example.com',
})

// ✅ Good — shows the expected pattern
defineField({
  name: 'phone',
  title: 'Phone Number',
  type: 'string',
  placeholder: '+1 (555) 123-4567',
})

// ❌ Bad — redundant with the label
defineField({
  name: 'title',
  title: 'Title',
  type: 'string',
  placeholder: 'Enter the title here',
})

// ❌ Bad — use validation for this, not placeholder
defineField({
  name: 'email',
  title: 'Email',
  type: 'email',
  placeholder: 'This field is required',
})
```

Placeholders are available on `string`, `text`, `number`, `url`, and `email` field types.

**Accessibility warning:** Placeholders disappear once the editor starts typing, which creates problems for users who rely on visible labels and hints. Never put critical information — instructions, requirements, or format rules — in a placeholder. Use `description` for anything editors need to reference while typing. Reserve placeholders strictly for format hints (like `https://example.com` or `+1 (555) 123-4567`) where the pattern is obvious even after the user starts typing their own value.

## Content Type Introductions

Before editors see individual fields, orient them with a type-level description that explains what this content type is for and where it appears:

```ts
defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  description:
    'Events are displayed on the Calendar page and in a block on the homepage. They are automatically archived after their date has passed.',
  fields: [/* ... */],
})
```

Good type introductions answer:
- **Where** does this content appear on the site?
- **How** is it used or processed? (e.g., auto-archived, feeds a newsletter)
- **Who** is the audience for this content?

This context helps editors (and AI agents) understand the bigger picture before filling in individual fields.

