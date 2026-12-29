# Portable Text Configuration for Editors

The most common mistake in Portable Text configuration is offering too much. Every style, decorator, annotation, and block type you add is a decision editors have to make. Unused options create confusion and inconsistency in content. The goal is to curate the toolbar to match what editors actually need — nothing more.

This guide covers **what to include and why**. For rendering Portable Text on the frontend, see `sanity-best-practices/portable-text.md`.

## Styles (Heading Levels)

**Recommended default set:**

```typescript
styles: [
  { title: 'Normal', value: 'normal' },
  { title: 'Heading 2', value: 'h2' },
  { title: 'Heading 3', value: 'h3' },
  { title: 'Heading 4', value: 'h4' },
]
```

**Why omit H1:** The document's title field IS the H1. Including H1 in the rich text editor creates duplicate H1s on the page, which hurts both SEO and accessibility. There should be exactly one H1 per page, and it should come from the title field — not from the body content.

**Why omit H5/H6:** These are rarely needed in editorial content. If your content requires five levels of heading depth, the content structure itself likely needs rethinking. Consider breaking it into separate documents or using a different information architecture pattern.

**Adapt to the content type:** Long-form technical documentation may need H4 for deep nesting. Marketing landing pages might only need H2. A short bio field might need no heading styles at all.

### Heading Hierarchy and AEO

Pages with clear H2 → H3 → bullet list structures are significantly more likely to be cited by AI answer engines. Proper heading hierarchy matters for both traditional SEO and AI Engine Optimization (AEO). Limiting heading options helps editors maintain this hierarchy naturally — they can't skip from H2 to H5 if H5 isn't available.

## Decorators (Inline Formatting)

**Recommended default set:**

```typescript
decorators: [
  { title: 'Bold', value: 'strong' },
  { title: 'Italic', value: 'em' },
  { title: 'Code', value: 'code' },  // include for technical content
]
```

### What to include and what to skip

| Decorator | Recommendation | Reason |
|---|---|---|
| **Bold** | Always include | Core formatting need |
| **Italic** | Always include | Core formatting need |
| **Code** | Include for technical content | Useful for inline code references |
| **Strikethrough** | Rarely needed — consider omitting | Seldom appropriate in published content |
| **Underline** | Avoid | Conflicts with link styling on the web; readers assume underlined text is a link |

### Custom decorators to consider

- **Highlight** — Useful for editorial review workflows or annotation
- **Superscript / Subscript** — Needed for scientific notation, legal references (e.g., footnote markers), or mathematical content

**The rule:** Only include decorators that have corresponding frontend styles. If there's no CSS for "highlight" on your site, don't offer it in the editor. Orphaned decorators create content that looks right in the Studio but wrong on the published page.

## Annotations (Inline Objects)

**Recommended default set:**

```typescript
marks: {
  annotations: [
    {
      name: 'internalLink',
      type: 'object',
      title: 'Internal Link',
      fields: [
        {
          name: 'reference',
          type: 'reference',
          to: [{ type: 'post' }, { type: 'page' }],
        },
      ],
    },
    {
      name: 'externalLink',
      type: 'object',
      title: 'External Link',
      fields: [
        { name: 'href', type: 'url', title: 'URL' },
        { name: 'openInNewTab', type: 'boolean', title: 'Open in new tab' },
      ],
    },
  ],
}
```

**Prefer internal links over external links** for content within your own site. Internal links use document references, which means they auto-update when slugs change and maintain referential integrity. External links to your own pages will break silently when URLs change.

### Custom annotations to consider

- **Footnote** — For academic, legal, or policy content that needs citations or clarifications
- **Tooltip** — For glossary terms or contextual definitions that appear on hover

## Block Types (Embedded Objects)

**Common useful block types:**

- **Image** — Always include alt text and caption fields
- **Code block** — With a language selector for syntax highlighting
- **Video embed** — URL-based embedding for YouTube, Vimeo, etc.
- **Callout / Note** — With a tone selector (info, warning, success)
- **Table** — Only if the content genuinely needs tabular data

### The block type anti-pattern

Adding too many block types is a common mistake. If editors see 15 options in the "Insert" menu, they'll struggle to find the right one — or worse, they'll pick the wrong one. Aim for 3–6 block types per content type. If you need more, consider:

- Grouping related types (e.g., a single "media" block that handles images and video)
- Using a simpler pattern (e.g., a generic "embed" block with a URL field)
- Questioning whether the content model is doing too much in one field

## Configuration by Content Type

Different content types need different Portable Text configurations. Don't use a single "kitchen sink" rich text definition everywhere.

| Content Type | Styles | Decorators | Annotations | Block Types |
|---|---|---|---|---|
| Blog post | H2, H3, H4 | Bold, Italic, Code | Internal link, External link | Image, Code block, Callout |
| Marketing page | H2, H3 | Bold, Italic | Internal link, External link | Image, CTA |
| Product description | H2 | Bold, Italic | External link | Image |
| Legal / Policy | H2, H3, H4 | Bold, Italic | Internal link, External link, Footnote | Table |
| Bio / About | None (just Normal) | Bold, Italic | External link | — |

### How to implement per-type configuration

Define reusable helper functions that return Portable Text config for each content type:

```typescript
// Minimal rich text for short-form content
const simpleRichText = defineArrayMember({
  type: 'block',
  styles: [{ title: 'Normal', value: 'normal' }],
  marks: {
    decorators: [
      { title: 'Bold', value: 'strong' },
      { title: 'Italic', value: 'em' },
    ],
    annotations: [externalLink],
  },
})

// Full rich text for long-form editorial content
const editorialRichText = defineArrayMember({
  type: 'block',
  styles: [
    { title: 'Normal', value: 'normal' },
    { title: 'H2', value: 'h2' },
    { title: 'H3', value: 'h3' },
    { title: 'H4', value: 'h4' },
  ],
  marks: {
    decorators: [
      { title: 'Bold', value: 'strong' },
      { title: 'Italic', value: 'em' },
      { title: 'Code', value: 'code' },
    ],
    annotations: [internalLink, externalLink],
  },
})
```

This keeps configurations consistent and makes it easy to audit what editors can do in each context.

## Summary

1. **Start minimal** — add options only when editors ask for them
2. **Omit H1** — the title field is the H1
3. **Skip underline** — it conflicts with link affordances
4. **Prefer internal links** — they maintain referential integrity
5. **Match config to content type** — a bio field doesn't need code blocks
6. **Only offer what renders** — every decorator and block type needs a frontend counterpart
7. **Maintain heading hierarchy** — it matters for SEO, accessibility, and AEO

