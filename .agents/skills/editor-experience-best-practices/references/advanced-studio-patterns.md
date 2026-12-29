# Advanced Studio Patterns

Schema-level configuration — field descriptions, groups, fieldsets, validation, `options.list` — handles ~80% of editorial UX needs. This guide covers the patterns to reach for when schema-level isn't enough.

> For Structure Builder API details, see `sanity-best-practices/studio-structure.md`. This document focuses on **when and why** to use each pattern, with enough implementation code to build them.

## Decision Ladder: When to Reach for Each Pattern

Start at the top. Only move down when the simpler approach can't solve the problem.

| Need | Solution | Complexity |
|------|----------|------------|
| Better field labels, help text, field grouping | Schema-level: `description`, `group`, `fieldset` | None |
| Constrained choices, simple workflows | Schema-level: `options.list`, `initialValue`, validation | None |
| Custom navigation, grouped content, singletons | **Structure Builder** | Low |
| Side-by-side editing and preview | **Structure Builder** (preview panes) | Medium |
| Custom publish/review/archive workflows | **Custom Document Actions** | Medium |
| Visual status indicators in document lists | **Document Badges** | Low–Medium |
| Entirely custom field editing experience | **Custom Input Components** | High |

**Rule of thumb**: If you can solve it with schema configuration, do that. Every advanced pattern adds code to maintain.

## Structure Builder for Editorial Workflows

Use Structure Builder when editors need better navigation than the default alphabetical document type list. Structure Builder lets you create custom navigation trees, filtered lists, singletons, and side-by-side editing views.

> For the full Structure Builder API reference, see `sanity-best-practices/studio-structure.md`. This section focuses on **editorial workflow patterns** — the "why" and "when" with enough code to build them.

### Modular Structure Architecture

For projects with more than a handful of document types, split your structure into separate files per section. Define a shared type for consistency:

```typescript
// desk/types.ts
import { ListItemBuilder, StructureBuilder, StructureResolverContext } from 'sanity/structure'

export type ListItemResolver = (
  S: StructureBuilder,
  context: StructureResolverContext
) => ListItemBuilder
```

```typescript
// desk/index.ts
import { blog } from './blog'
import { docs } from './docs'

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Content')
    .items([
      blog(S, context),
      docs(S, context),
      S.divider(),
      S.documentTypeListItem('settings').title('Site Settings'),
    ])
```

Each section is a pure function — composable, testable, and easy to maintain.

### Labeled Dividers with `S.divider().title()`

Use `S.divider().title()` to create labeled section headers in long menus. This is much clearer than unlabeled dividers:

```typescript
S.list()
  .title('Documentation')
  .items([
    S.divider().title('Articles'),
    S.documentTypeListItem('article').title('All Articles'),
    S.listItem().title('By Section').child(/* ... */),
    S.listItem().title('Orphaned Articles').child(/* ... */),
    S.divider().title('Reference Docs'),
    S.documentTypeListItem('apiReference'),
    S.divider().title('Settings'),
    S.documentTypeListItem('docsSettings').title('Docs Settings'),
  ])
```

Dividers are purely visual — they don't affect navigation or filtering. Always add a title when the menu has more than two logical groups.

### Grouped Content Lists

Group related document types under a single navigation item so editors find content by topic, not by technical type:

```typescript
S.listItem()
  .title('Blog')
  .child(
    S.list()
      .title('Blog Content')
      .items([
        S.documentTypeListItem('post').title('Posts'),
        S.documentTypeListItem('author').title('Authors'),
        S.documentTypeListItem('category').title('Categories'),
      ])
  )
```

### Singletons

For one-of-a-kind documents (site settings, homepage, navigation config) — prevent editors from accidentally creating duplicates:

```typescript
S.listItem()
  .title('Site Settings')
  .icon(CogIcon)
  .child(
    S.defaultDocument({
      documentId: 'settings',
      schemaType: 'settings',
    })
  )
```

### Dynamic Filtered Lists

Show different content subsets based on field values. This is one of Structure Builder's most powerful editorial features.

**Filter by publication status** — split content into Published, Scheduled, Draft, and Hidden buckets:

```typescript
S.listItem()
  .title('Blog')
  .child(
    S.list()
      .title('Blog')
      .items([
        S.documentTypeListItem('post').title('All Posts'),
        S.divider(),
        S.listItem()
          .title('Published')
          .schemaType('post')
          .child(
            S.documentList()
              .title('Published Posts')
              .apiVersion('2024-06-01')
              .filter('_type == "post" && publishedAt < now() && hidden != true')
              .menuItems(S.documentTypeList('post').getMenuItems())
          ),
        S.listItem()
          .title('Scheduled')
          .schemaType('post')
          .child(
            S.documentList()
              .title('Scheduled Posts')
              .apiVersion('2024-06-01')
              .filter('_type == "post" && publishedAt > now()')
          ),
        S.listItem()
          .title('Drafts')
          .schemaType('post')
          .child(
            S.documentList()
              .title('Draft Posts')
              .apiVersion('2024-06-01')
              .filter('_type == "post" && !defined(publishedAt)')
          ),
      ])
  )
```

**Filter by enum/status field** — generate list items from a shared constant:

```typescript
const statuses = [
  { id: 'draft', title: 'Draft' },
  { id: 'review', title: 'In Review' },
  { id: 'approved', title: 'Approved' },
]

S.listItem()
  .title('Posts by Status')
  .child(
    S.list()
      .title('Status')
      .items(
        statuses.map((status) =>
          S.listItem()
            .id(status.id)
            .title(status.title)
            .child(
              S.documentList()
                .title(status.title)
                .filter('_type == "post" && status == $status')
                .params({ status: status.id })
            )
        )
      )
  )
```

**Drill down by reference** — browse posts by author or category:

```typescript
S.listItem()
  .title('Posts by Author')
  .child(
    S.documentTypeList('author')
      .title('Select Author')
      .child((authorId) =>
        S.documentList()
          .title('Posts')
          .schemaType('post')
          .filter('_type == "post" && author._ref == $authorId')
          .params({ authorId })
      )
  )
```

**Date-based splits** — separate current from legacy content:

```typescript
S.listItem()
  .title('Posts (2025)')
  .child(
    S.documentList()
      .title('2025 Posts')
      .apiVersion('2024-06-01')
      .filter('_type == "post" && publishedAt >= "2025-01-01" && publishedAt < "2026-01-01"')
      .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])
  )
```

### Data Quality Lists

Surface content that needs editorial attention — orphaned documents, missing fields, broken references:

```typescript
S.listItem()
  .title('Needs Attention')
  .child(
    S.list()
      .title('Content Issues')
      .items([
        S.listItem()
          .title('Missing Featured Image')
          .child(
            S.documentList()
              .title('Posts without images')
              .filter('_type == "post" && !defined(mainImage)')
              .defaultOrdering([{ field: '_createdAt', direction: 'desc' }])
          ),
        S.listItem()
          .title('Orphaned Articles')
          .child(
            S.documentList()
              .title('Articles not in any section')
              .filter('_type == "article" && primarySection == null')
          ),
        S.listItem()
          .title('Missing Alt Text')
          .child(
            S.documentList()
              .title('Images without alt text')
              .filter('_type == "post" && defined(mainImage) && !defined(mainImage.alt)')
          ),
      ])
  )
```

These lists are invaluable for content ops teams — they turn the Studio into a content quality dashboard.

### Context-Aware "Create New" with `initialValueTemplates`

When editors drill down into a filtered list, the "Create new" button can pre-populate the new document with context from the current selection:

```typescript
S.documentTypeList('category')
  .title('Select Category')
  .child((categoryId) =>
    S.documentList()
      .title('Posts')
      .schemaType('post')
      .filter('_type == "post" && category._ref == $categoryId')
      .params({ categoryId })
      .initialValueTemplates([
        S.initialValueTemplateItem('post-by-category', {
          categoryId,
        }),
      ])
  )
```

When browsing posts for "Engineering" category, the "New" button creates a post already linked to "Engineering". This maintains referential integrity and saves editors a step.

### Preview Panes

Side-by-side editing and preview — editors see changes in real time without leaving the Studio:

```typescript
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) => {
  switch (schemaType) {
    case 'post':
    case 'page':
      return S.document().views([
        S.view.form(),
        S.view.component(PreviewComponent).title('Preview'),
      ])
    default:
      return S.document().views([S.view.form()])
  }
}
```

Use a `switch` on `schemaType` to give different document types different view configurations. You can also add plugin-based views like `sanity-plugin-documents-pane` to show related documents inline.

### Organization Principles

1. **Singletons first** — Site settings, homepage, global config at the top
2. **Labeled dividers between groups** — Use `S.divider().title('Section Name')` to separate logical sections
3. **Content verticals grouped together** — Blog → Posts + Authors + Categories
4. **Data quality lists** — "Needs Attention" section for orphaned/incomplete content
5. **Remaining types filtered** — Exclude singletons from the auto-generated list to avoid duplicates
6. **Always specify `.apiVersion()`** — Use `'2024-06-01'` or later on filtered document lists for consistent behavior
7. **Inherit menu items** — Use `.menuItems(S.documentTypeList('type').getMenuItems())` on custom filtered lists to keep sort/filter options

## Custom Document Actions

### When to Use

When the default Publish / Unpublish / Delete actions don't match your editorial workflow. Common scenarios:

- **"Submit for Review"** — Changes a status field, notifies reviewers
- **"Schedule"** — Sets a future publication date
- **"Duplicate"** — Creates a copy with a new slug
- **"Archive"** — Moves to archived state instead of hard-deleting

### Example: Submit for Review

```typescript
import { useDocumentOperation } from 'sanity'

function SubmitForReviewAction(props) {
  const { patch, publish } = useDocumentOperation(props.id, props.type)

  return {
    label: 'Submit for Review',
    tone: 'primary',
    onHandle: () => {
      patch.execute([{ set: { status: 'review' } }])
      props.onComplete()
    }
  }
}
```

### Registering Custom Actions

Add custom actions in `sanity.config.ts` — you can add to, replace, or filter the default actions per schema type:

```typescript
// sanity.config.ts
export default defineConfig({
  // ...
  document: {
    actions: (prev, context) => {
      if (context.schemaType === 'post') {
        return [...prev, SubmitForReviewAction]
      }
      return prev
    }
  }
})
```

**Tips for document actions:**
- `prev` contains the default actions (Publish, Unpublish, Duplicate, Delete) — spread them to keep defaults
- Filter `prev` to remove actions: `prev.filter(a => a.action !== 'delete')` removes Delete
- Return actions in priority order — first action becomes the primary button
- Always call `props.onComplete()` when the action finishes

## Document Badges

### When to Use

When editors need to see document status at a glance in the document list — workflow state, content flags, or any metadata that helps editors scan and prioritize.

### Example: Workflow Status Badge

```typescript
function WorkflowBadge(props) {
  const status = props.draft?.status || props.published?.status
  if (!status) return null

  const colors = {
    draft: 'default',
    review: 'caution',
    approved: 'success',
    published: 'primary'
  }

  return {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    color: colors[status] || 'default'
  }
}
```

### Registering Badges

```typescript
// sanity.config.ts
export default defineConfig({
  // ...
  document: {
    badges: (prev, context) => {
      if (context.schemaType === 'post') {
        return [...prev, WorkflowBadge]
      }
      return prev
    }
  }
})
```

Badges appear next to document titles in lists. Keep labels short (one or two words). Available colors: `default`, `primary`, `success`, `caution`, `danger`.

## Custom Input Components

### When to Use

When a standard field type doesn't serve editors well — and only after confirming that `options.list`, validation rules, and `description` can't solve the problem.

### Common Use Cases

- **Character counter with visual indicator** — For SEO title/description fields with length targets
- **Color picker with brand palette** — Constrain to approved brand colors
- **Relationship browser** — Visual reference picker with thumbnails and search
- **Map picker** — Location fields with interactive map
- **Rating/score input** — Star ratings or slider-based scoring

### Important Considerations

Custom input components require **React knowledge** and add maintenance burden. They must:
- Render the current value from props
- Call `onChange` with patch operations to update the value
- Handle focus, validation states, and read-only mode
- Work within Sanity's UI framework (`@sanity/ui`)

**Always check schema-level alternatives first.** A `string` field with `options.list` and a good `description` often eliminates the need for a custom component.

## Workflow Patterns

### Simple Status Workflow (Schema-Level Only)

No custom code required — use a string field with predefined options:

```typescript
defineField({
  name: 'status',
  type: 'string',
  options: {
    list: [
      { title: 'Draft', value: 'draft' },
      { title: 'In Review', value: 'review' },
      { title: 'Approved', value: 'approved' },
    ],
    layout: 'radio'
  },
  initialValue: 'draft'
})
```

This is sufficient for many teams. Editors manually set status, and you can add validation rules or conditional `readOnly` based on the value.

### Advanced Workflow (Custom Actions + Badges)

Combine multiple patterns for a full editorial workflow:

1. **Custom document actions** change the status field programmatically (editors click "Submit for Review" instead of manually changing a dropdown)
2. **Document badges** show the current status in document lists (editors see at a glance what needs attention)
3. **Conditional `readOnly`** based on status — approved content is locked for non-admins:

```typescript
defineField({
  name: 'title',
  type: 'string',
  readOnly: ({ document, currentUser }) => {
    return document?.status === 'approved' &&
      !currentUser?.roles.some(r => r.name === 'administrator')
  }
})
```

### Four Essential Workflow Features

A complete editorial workflow (adapted from Four Kitchens) needs:

1. **Notifications** — Alert reviewers when content is submitted for review. Implement via webhooks, Slack integrations, or Sanity's notification system.
2. **Permissions** — Control who can publish vs. who can only draft. Use Sanity's role-based access control to restrict the Publish action to specific roles.
3. **Revision Tracking** — See what changed and who changed it. Built into Sanity — every document has full revision history accessible in the Studio.
4. **Dashboards** — Overview of content pipeline status. Build with Structure Builder or the Dashboard plugin to show documents grouped by workflow state.

## Combining Patterns: A Complete Example

For a blog with editorial review workflow, you would combine:

| Pattern | Purpose |
|---------|---------|
| Structure Builder | Group Posts, Authors, Categories under "Blog"; singleton for Blog Settings |
| Status field (schema) | Track draft → review → approved states |
| Custom action: "Submit for Review" | One-click status change + notification trigger |
| Custom action: "Approve" | Restricted to editors/admins |
| Document badge | Show status in post list |
| Preview pane | Side-by-side editing for posts and pages |
| Conditional readOnly | Lock approved content for non-admins |

Start with the schema-level status field. Add Structure Builder for navigation. Then layer in custom actions and badges only when the manual workflow creates friction.

