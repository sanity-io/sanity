# Preview Configuration & Navigation

Every document type needs preview configuration, icons, and sort orders. Without these, editors see lists of "Untitled" documents and can't find anything. This is the single most common editorial UX problem in Sanity projects.

## Document List Previews

Configure `preview` on every document type so editors can identify documents at a glance. Select the fields that matter most — title, a distinguishing subtitle, a date, and a thumbnail image.

```typescript
preview: {
  select: {
    title: 'title',
    subtitle: 'author.name',
    date: 'publishedAt',
    media: 'mainImage',
    status: 'status'
  },
  prepare({ title, subtitle, date, media, status }) {
    return {
      title: title || '(Untitled)',
      subtitle: [
        subtitle,
        date && new Date(date).toLocaleDateString(),
        status && `[${status}]`
      ].filter(Boolean).join(' · '),
      media
    }
  }
}
```

**Key principles:**
- Always provide a fallback for `title` — use `'(Untitled)'` so editors know the field is empty
- Combine multiple pieces of context into `subtitle` using a separator like ` · `
- Use `media` to show a thumbnail (image field) or icon — visual scanning is faster than reading
- Select through references with dot notation (e.g., `'author.name'`)

### What Goes Where: Title, Subtitle, Media

Each preview field serves a specific purpose. Choose wisely:

**Title** — The primary identifier. Should answer: "What is this document?"
- Usually the document's `title` or `name` field
- Always provide a fallback: `title || '(Untitled)'`
- Can combine fields for context: `"Acme Corp — Case Study Title"` (owner + title with em-dash)
- Can include status prefixes: `isStaged ? '[STAGED] ' + title : title`

**Subtitle** — Secondary context. Should answer: "How is this different from other documents of the same type?"
- Combine optional fields with `.filter(Boolean).join(' · ')` — the cleanest pattern for avoiding empty separators:
  ```typescript
  subtitle: [author, date && new Date(date).toLocaleDateString(), status && `[${status}]`].filter(Boolean).join(' · ')
  ```
- Show content inventories: `"3 sections, 12 questions, 4 summaries"`
- Show URL paths for navigational content: `slug || '(no slug)'`
- Show relationship context: `category`, `author.name`, `language`
- Use bracket-wrapped tags for metadata: `[guide] [hidden]`

**Media** — Visual identifier. Should help editors scan lists without reading.
- Image field: `media: mainImage` — the most common pattern
- Icon component: `media: DocumentTextIcon` — for types without images
- Conditional icon: `media: hidden ? MdVisibilityOff : image` — switch between icon and image based on state
- Emoji as status: `media: () => (active ? '🟢' : '🔴')` — traffic light indicators (media can be a function returning a string)
- First array item: `select: { screenshot: 'screenshots[0]' }` — grab the first image from an array
- Fallback chain: `media: screenshot || logo || DefaultIcon` — try multiple sources

### Advanced `prepare()` Patterns

The `prepare()` function can do more than simple field mapping:

**Aggregate nested data:**
```typescript
prepare({ title, sections = [] }) {
  const totalQuestions = sections.reduce(
    (total, section) => total + (section.questions?.length || 0), 0
  )
  return {
    title: title || 'Untitled Assessment',
    subtitle: `${sections.length} sections, ${totalQuestions} questions`,
    media: DocumentsIcon,
  }
}
```

**Extract text from Portable Text:**
```typescript
import { toPlainText } from '@portabletext/toolkit'

prepare({ company, quote }) {
  return {
    title: company,
    subtitle: quote ? toPlainText(quote).slice(0, 80) + '…' : '(No quote)',
  }
}
```

**Pass extra data to custom preview components:**
```typescript
// In schema — register a custom preview component
components: {
  preview: MyCustomPreview,
},
preview: {
  select: { title: 'title', scoreRanges: 'scoreRanges' },
  prepare({ title, scoreRanges = [] }) {
    return {
      title,
      subtitle: `${scoreRanges.length} ranges`,
      media: DocumentTextIcon,
      // Extra fields are passed to the custom component
      scoreRanges,
    }
  },
}
```

**Deep reference traversal in `select`:**
```typescript
select: {
  title: 'title',
  authorName: 'author.name',                    // 1 level: reference field
  companyName: 'customerStory.company.name',     // 2 levels deep
  firstImage: 'gallery[0]',                      // array index
}
```

### Anti-Pattern: Missing Preview

Without `preview`, every document shows as "Untitled" in lists. Editors can't tell documents apart and resort to opening each one. Always configure preview — even a minimal `select: { title: 'title' }` is better than nothing.

## Icons

Assign an icon from `@sanity/icons` to every document type and object type. Icons appear in the document list, structure menu, and reference selectors. Browse all available icons at [icons.sanity.build](https://icons.sanity.build).

```typescript
import { DocumentTextIcon } from '@sanity/icons'

defineType({
  name: 'article',
  type: 'document',
  icon: DocumentTextIcon,
  // ...
})
```

### Recommended Icon Assignments

| Content Type     | Icon                |
| ---------------- | ------------------- |
| Article, Post    | `DocumentTextIcon`  |
| Author, Person   | `UserIcon`          |
| Category, Tag    | `TagIcon`           |
| Settings         | `CogIcon`           |
| Page             | `DocumentIcon`      |
| Image block      | `ImageIcon`         |
| Video block      | `PlayIcon`          |
| FAQ              | `HelpCircleIcon`    |
| Link             | `LinkIcon`          |
| Event            | `CalendarIcon`      |
| Product          | `PackageIcon`       |

Choose icons that are visually distinct from each other. When editors scan the structure menu, unique icons help them jump to the right section without reading every label.

## Sort Orders (orderings)

Add custom `orderings` so editors can sort document lists by the fields that matter to their workflow — publish date, title, creation date, or status.

```typescript
orderings: [
  {
    title: 'Published Date (Newest)',
    name: 'publishedAtDesc',
    by: [{ field: 'publishedAt', direction: 'desc' }]
  },
  {
    title: 'Title (A-Z)',
    name: 'titleAsc',
    by: [{ field: 'title', direction: 'asc' }]
  }
]
```

**When to add orderings:**
- Content with dates (articles, events) → sort by date descending
- Reference targets (authors, categories) → sort alphabetically by title
- Workflow-driven content → sort by status or last updated
- Large collections (100+ documents) → multiple sort options help editors find what they need

Orderings appear in the document list's sort dropdown. Without custom orderings, editors can only sort by creation date.

## Document Badges

Badges are colored status indicators that appear next to document titles in lists. Use them to surface workflow state, content status, or other metadata without editors needing to open each document.

```typescript
function WorkflowBadge(props) {
  const status = props.draft?.status || props.published?.status
  return {
    label: status || 'No status',
    color: status === 'approved' ? 'success'
      : status === 'review' ? 'caution'
      : 'default'
  }
}
```

Register badges in `sanity.config.ts`:

```typescript
document: {
  badges: (prev) => [...prev, WorkflowBadge]
}
```

**Badge colors:** `success` (green), `caution` (yellow), `warning` (orange), `danger` (red), `primary` (blue), `default` (gray).

Always spread `prev` to keep Sanity's built-in badges (draft/published indicators). Add your custom badges after the defaults.

## Image Fields with Editorial Sub-Fields

When defining image fields, always include `alt` text and optionally `caption`. This is about the editorial experience — helping editors provide accessible, well-described images.

**Image resolution guidance:** Editors should upload the highest resolution available. Sanity's asset pipeline handles resizing and transformations automatically — there's no need to pre-resize images. The key editorial concern is **aspect ratio**: ensure images match the required ratio for their context (e.g. 16:9 for hero banners, 1200×630px aspect ratio for OG/social images). Only specify exact pixel dimensions when compression quality is critical.

```typescript
defineType({
  name: 'imageWithAlt',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      type: 'string',
      title: 'Alt Text',
      description: 'Describe the image for screen readers and search engines. Be specific: "Team meeting in conference room" not "image".',
      validation: (rule) => rule.custom((value, context) => {
        if (context.parent?.asset && !value) {
          return { message: 'Alt text is important for accessibility and SEO', level: 'warning' }
        }
        return true
      })
    }),
    defineField({
      name: 'caption',
      type: 'string',
      title: 'Caption',
      description: 'Optional caption displayed below the image'
    }),
  ],
  preview: {
    select: { title: 'alt', media: 'asset' },
    prepare({ title, media }) {
      return { title: title || '(No alt text)', media }
    }
  }
})
```

**Why this pattern matters:**
- The `alt` validation uses `warning` level — it nudges editors without blocking publishing
- It only triggers when an image asset is present (no false warnings on empty fields)
- The preview shows alt text as the title, making missing alt text visible in lists
- Enable `hotspot: true` so editors can control image cropping for different aspect ratios

Reuse this `imageWithAlt` type across the schema instead of using bare `image` fields. This ensures consistent accessibility practices throughout the project.

## Checklist

When configuring a new document type, verify:

- [ ] `preview` is configured with `title`, `subtitle`, and `media` where applicable
- [ ] `title` has a fallback value (e.g., `title || '(Untitled)'`)
- [ ] `subtitle` combines relevant context fields with `.filter(Boolean).join(' · ')`
- [ ] `media` uses an image field, icon, or conditional indicator
- [ ] An icon from `@sanity/icons` is assigned to the type
- [ ] `orderings` are added for collections with 20+ documents
- [ ] Image fields include `alt` text with validation
- [ ] Default values in `prepare()` destructuring handle missing data (e.g., `sections = []`)

