# Field Organization & Progressive Disclosure

How you organize fields determines whether editors flow through content creation or fight the interface. This guide covers field ordering, groups, fieldsets, conditional fields, and defaults — all oriented around editorial workflow.

## Guiding Principle: Top Tasks First

Apply Gerry McGovern's "Top Tasks" methodology to your CMS. Identify the 5–10 things editors do most often and optimize the interface for those:

1. Create/edit content (title, body, images)
2. Set publication status
3. Assign categories/tags
4. Preview content
5. Add/edit images with alt text
6. Set SEO metadata
7. Manage internal links
8. Review content before publishing

Everything else is secondary. The studio should make these tasks fast and obvious.

## Field Ordering

Order fields by editorial workflow priority, not by data model logic:

1. **Primary content first** — Title, body, main image. Things editors fill in every time.
2. **Secondary content next** — Categories, tags, author. Important but not always the first thing edited.
3. **Metadata last** — SEO fields, publication date, slug. Often auto-generated or filled in at the end.
4. **Advanced/optional at the bottom** — Custom settings, overrides, developer fields. Rarely touched.

A common mistake is ordering fields alphabetically or by database structure. Editors don't think in data models — they think in workflows.

## Field Groups (Tabs)

Use groups to separate concerns into tabs. This is the primary tool for progressive disclosure in Sanity:

```typescript
defineType({
  name: 'article',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'seo', title: 'SEO' },
    { name: 'settings', title: 'Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
    }),
    defineField({
      name: 'body',
      type: 'portableText',
      group: 'content',
    }),
    defineField({
      name: 'mainImage',
      type: 'image',
      group: ['content', 'media'], // appears in both tabs
    }),
    defineField({
      name: 'seoTitle',
      type: 'string',
      group: 'seo',
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      group: 'settings',
    }),
  ],
})
```

**When to use groups:**
- The document has more than ~8 fields
- Fields serve clearly different purposes (content vs. SEO vs. settings)
- Editors have complained about scrolling or feeling overwhelmed

**Guidelines:**
- Set `default: true` on the tab editors use most — usually "Content"
- A field can belong to multiple groups (useful for images that are both content and media)
- Groups can have icons from `@sanity/icons` for visual clarity
- Keep group count to 3–5. More than that defeats the purpose.

## Fieldsets (Collapsible Sections)

Fieldsets group related fields visually within a tab. Use `collapsible: true` to let editors expand them on demand:

```typescript
defineType({
  name: 'article',
  type: 'document',
  fieldsets: [
    {
      name: 'socialSharing',
      title: 'Social Sharing Overrides',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    // ... primary fields ...
    defineField({
      name: 'ogTitle',
      type: 'string',
      title: 'Social Title',
      fieldset: 'socialSharing',
      description: 'Overrides the default title when shared on social media',
    }),
    defineField({
      name: 'ogDescription',
      type: 'text',
      title: 'Social Description',
      fieldset: 'socialSharing',
    }),
    defineField({
      name: 'ogImage',
      type: 'image',
      title: 'Social Image',
      fieldset: 'socialSharing',
    }),
  ],
})
```

**When to use fieldsets:**
- Related fields that aren't always needed (social overrides, advanced options)
- Fields that only power users touch
- Grouping within a tab when you don't want a separate tab

**Fieldsets vs. groups:** Groups create tabs (separate views). Fieldsets create collapsible sections within a view. Use groups for major categories, fieldsets for sub-groupings.

## Conditional Fields

Show fields only when they're relevant. This reduces noise and prevents editors from filling in fields that don't apply:

```typescript
defineField({
  name: 'linkType',
  type: 'string',
  options: {
    list: [
      { title: 'Internal', value: 'internal' },
      { title: 'External', value: 'external' },
    ],
    layout: 'radio',
  },
}),
defineField({
  name: 'externalUrl',
  type: 'url',
  hidden: ({ document }) => document?.linkType !== 'external',
  description: 'The full URL for the external link',
}),
defineField({
  name: 'internalLink',
  type: 'reference',
  to: [{ type: 'page' }],
  hidden: ({ document }) => document?.linkType !== 'internal',
}),
```

**Good candidates for conditional fields:**
- URL field that only appears when link type is "external"
- Custom slug field that only appears when "Override slug" is toggled on
- Advanced formatting options behind a "Show advanced" toggle
- Language-specific fields based on selected locale

**Critical pitfall:** The `hidden` property is purely visual — it hides the field from the editor but does NOT remove or clear the data. If you hide a field that already has a value, that data persists invisibly. Best practice: only hide fields that don't have a value yet, or use `hidden` for mutually exclusive options where the irrelevant field's data is harmless.

```typescript
// ✅ Safe — only hide when the field has no relevant data
defineField({
  name: 'externalUrl',
  type: 'url',
  hidden: ({ document }) => document?.linkType !== 'external',
  // If linkType changes from 'external' to 'internal', the URL data persists
  // but won't be used by the frontend (filter it out in your query)
}),
```

**Avoid over-using conditionals.** If a field is hidden 90% of the time, it might belong in a fieldset or separate tab instead. Conditional fields work best for mutually exclusive options.

## Default Values (Initial Values)

Defaults reduce decisions. Every field with a sensible default is one less thing an editor has to think about:

```typescript
defineField({
  name: 'publishedAt',
  type: 'datetime',
  initialValue: () => new Date().toISOString(),
  description: 'Defaults to now. Change to schedule for later.',
}),
defineField({
  name: 'language',
  type: 'string',
  initialValue: 'en',
  description: 'Content language. Change for translations.',
}),
defineField({
  name: 'featured',
  type: 'boolean',
  initialValue: false,
  description: 'Promote this article on the homepage',
}),
```

**Good candidates for defaults:**
- Publication date → current date/time
- Status → "draft"
- Language → default locale
- Boolean toggles → `false` (opt-in, not opt-out)
- Feature flags → `false`

**Principle:** Booleans should default to `false` so that toggling them *on* is an active choice. "Featured: off" is safer than "Featured: on" — editors should opt in to prominence, not opt out.

### Dynamic Initial Values

Initial values can be **async functions** that compute values dynamically — for example, mapping the current user to a default author or setting a locale based on the user's team:

```typescript
defineField({
  name: 'author',
  type: 'reference',
  to: [{ type: 'author' }],
  initialValue: async (params, { currentUser }) => {
    // Map the logged-in user to their author document
    const authorId = await lookupAuthorByUserId(currentUser.id)
    return authorId ? { _type: 'reference', _ref: authorId } : undefined
  },
}),
```

### Initial Value Templates

For documents that need different prefilled configurations, use **initial value templates**. These appear as separate options in the Studio's "Create new" menu, letting editors start from a template instead of a blank document:

```typescript
// In sanity.config.ts
export default defineConfig({
  // ...
  document: {
    newDocumentOptions: (prev, { creationContext }) => prev,
  },
  schema: {
    templates: (prev) => [
      ...prev,
      {
        id: 'blog-post-english',
        title: 'Blog Post (English)',
        schemaType: 'post',
        value: { language: 'en', category: 'blog' },
      },
      {
        id: 'blog-post-norwegian',
        title: 'Blog Post (Norwegian)',
        schemaType: 'post',
        value: { language: 'nb', category: 'blog' },
      },
    ],
  },
})
```

Templates are powerful for multi-language setups, content with fixed categories, or any workflow where editors repeatedly create similar documents. They reduce setup time and ensure consistency.

## Reducing Cognitive Load — A Checklist

Apply these principles when reviewing any document type:

1. **Fewer decisions** — Use defaults, auto-generation (slugs from titles), and smart suggestions. Every decision costs mental energy.
2. **Clear hierarchy** — Most important fields first, grouped logically. Editors should never wonder "where do I put this?"
3. **Contextual help** — Write descriptions that explain *why*, not just *what*. "Appears in search results and browser tabs" beats "The page title."
4. **Progressive disclosure** — Show complexity only when needed. Tabs → fieldsets → conditional fields → hidden fields.
5. **Consistent patterns** — Use the same field types, names, and layouts across document types. If "SEO" is always the third tab, editors build muscle memory.
6. **Guiding validation** — Validation messages should help editors fix problems, not just flag them. "Title should be under 60 characters for SEO" beats "Too long."

## Progressive Disclosure Ladder

Use these techniques in order of increasing hiddenness:

| Technique | Visibility | Best for |
|---|---|---|
| Field ordering | Always visible, prioritized | Core content fields |
| Field groups (tabs) | One click away | Major field categories |
| Collapsible fieldsets | Collapsed but discoverable | Related optional fields |
| Conditional fields | Shown based on context | Mutually exclusive options |
| `hidden` fields | Invisible to editors | Developer-only or computed fields |

Start at the top. Only move down the ladder when a field genuinely doesn't need to be visible in the default editing flow.

