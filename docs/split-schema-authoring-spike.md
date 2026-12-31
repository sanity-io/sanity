# Spike: split schema authoring for headless validation

Part of PALS-315, server-side validation: block merges, not writes. This is the third way of getting
a Studio's validation rules to run outside the Studio that the project has tried. The code is in
`packages/@repo/split-schema-spike`.

## Summary

The schema is written in two files:

- **`sanity.schema.ts` is the model.** It has the types, the fields and their validation, and
  nothing that renders: no React, no `@sanity/ui`, no icons, no components, no previews.
- **`sanity.config.ts` is the Studio.** It imports the model and puts the form on top with
  `defineForm(type, form)`: icons, inputs, groups, fieldsets, previews, initial values and
  `hidden`/`readOnly`. `defineForm` is typed against the model, so a form for a field that doesn't
  exist, an initial value of the wrong type, or an input component for another kind of value does
  not compile. `toStudioSchema(model, forms)` returns plain `SchemaTypeDefinition[]`.

The model file then needs no build step of its own. Rolldown bundles it as it is, with the
validation runtime, into one ESM file of **71 KB gzipped** (240 KB minified, 371 modules, about
110–140 ms to build). No code is pruned, stubbed or shimmed. An audit fails the build if React, UI,
Studio, CSS or DOM code is in the bundle. On the rules alone, with the runtime left as imports for a
host that already has it, the file is **2.9 KB gzipped**.

On 16 article documents the bundle produced the same validation results as the Studio's own schema
in plain Node (a separate `node` process) and in a `worker_threads` worker. All 30 markers matched,
as did every Tier 1 stamp and every Tier 2 findings list. The cases use `Rule.custom()`, a custom
`slug.options.isUnique`, async GROQ through `getClient`, reference existence checks, and an external
`fetch` check that can allow, deny or fail.

Compared with the two earlier spikes, this one needs the least tooling:

- Mode 1 needs separate `*.validation.ts` files, a static checker, an oxlint plugin and a hydration
  step that merges the rules back into the schema.
- Mode 2 needs an AST pruner and shims that guess which code is UI.

Here the boundary is a file the author picks and the type system enforces. The bundler only checks
the result. The cost is a new way of writing schemas, which is a larger change for authors than
Mode 2, the only mode that keeps today's colocated files as they are.

## The format

### `sanity.schema.ts`

The model uses the `defineType`/`defineField` everyone knows, from `@sanity/types`. They are the
same functions `sanity` exports. `defineModel()` collects the types, and its type rejects
form-only properties at any depth.

```ts
// sanity.schema.ts
import {defineField, defineType} from '@sanity/types'
import {defineModel} from '@sanity/split-schema' // `src/model.ts` in the spike

const STATUSES = ['draft', 'review', 'published'] as const

const article = defineType({
  name: 'article',
  type: 'document',
  validation: (rule) =>
    rule.custom((document) =>
      document?.featured && !document.summary
        ? {message: 'A featured article needs a summary', path: ['summary']}
        : true,
    ),
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required().min(5).max(80),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {
        // Validation, so it is in the model. `options.source` is presentation and is in the form.
        isUnique: async (slug, {document, getClient, signal}) =>
          getClient({apiVersion: '2025-02-19'}).fetch(UNIQUE_SLUG_QUERY, {slug, …}, {signal}),
      },
    }),
    // Spread, so the form gets `'draft' | 'review' | 'published'` instead of `string`
    defineField({name: 'status', type: 'string', options: {list: [...STATUSES]}}),
    defineField({
      name: 'sourceUrl',
      type: 'url',
      validation: (rule) =>
        rule.custom(async (url, {signal}) => {
          if (!url) return true
          const response = await fetch(`https://moderation.example/check?url=${url}`, {signal})
          // Throwing leaves the check pending; returning a message reports a finding
          if (!response.ok) throw new Error(`The source check answered ${response.status}`)
          const {allowed, reason} = await response.json()
          return allowed ? true : reason
        }),
    }),
    // …
  ],
})

export const model = defineModel({
  name: 'editorial',
  types: [author, category, seo, callout, article],
  // A stand-in for the `color` type a plugin registers in the Studio
  external: [color],
})
```

The full fixture is `fixtures/sanity.schema.ts`: five types, 15 article fields, nested objects, an
image, Portable Text with an inline object and an annotation, references, and a plugin type.

### `sanity.config.ts`

```ts
// sanity.config.ts
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineForm, toStudioSchema} from '@sanity/split-schema'
import {defineConfig} from 'sanity'

import {HeadlineInput} from './components/HeadlineInput'
import {model} from './sanity.schema'

const articleForm = defineForm(model.byName.article, {
  icon: DocumentTextIcon,
  groups: [{name: 'content', default: true}, {name: 'publishing'}],
  initialValue: {status: 'draft', featured: false},
  preview: {select: {title: 'title', author: 'author.name', media: 'heroImage'}},
  fields: {
    title: {group: 'content', components: {input: HeadlineInput}},
    slug: {group: 'content', options: {source: 'title', maxLength: 96}},
    status: {group: 'publishing', options: {layout: 'radio'}},
    // `parent` is typed from the model: `parent.featured` is `boolean | undefined`
    summary: {group: 'content', hidden: ({parent}) => !parent?.featured},
    body: {
      of: {
        block: {marks: {annotations: {link: {icon: LinkIcon}}}},
        callout: {components: {preview: CalloutPreview}},
      },
    },
  },
})

export default defineConfig({
  // …
  schema: {types: toStudioSchema(model, [articleForm, authorForm /* … */])},
})
```

A type without a form is shown with its defaults, so a form is only needed where the Studio
differs from them.

### What goes where

| In the model only                                                                                       | In the form only                                                                                                             |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `name`, `type`, `fields`, `of`, `to`, `validation`                                                      | `icon`, `components`, `preview`, `groups`/`group`, `fieldsets`/`fieldset`, `orderings`, `initialValue`, `hidden`, `readOnly` |
| `options.list`, `options.isUnique`, `options.accept`, `dateFormat`, `timeFormat`, `disableArrayWarning` | every other option (`layout`, `source`, `hotspot`, `filter`, `disableNew`, …), `placeholder`, `rows`                         |
| —                                                                                                       | `title` and `description` may be in either. In the form they win.                                                            |

The rule for options: an option the validator reads describes the data, so it stays in the model.
If `options.list` were only in the form, the Studio and the server would disagree about which values
are valid. `defineForm` rejects these options at the type level and `toStudioSchema` rejects them at
runtime.

`initialValue` is in the form. It decides what a new document starts as, which is not validation,
and resolvers often read `currentUser` or call a client.

## Type safety

Each guarantee has a `@ts-expect-error` in `test/form.test-d.ts`: 53 negative cases plus
`expectTypeOf` assertions. Vitest checks them with `tsc`, and the package lint checks them again.

`defineForm` catches:

- **Field names**, at every depth: top-level fields, fields of nested objects and images, array
  members by name or type, Portable Text inline objects and annotations. Preview `select` values
  must be a field or a path into one (`author.name`).
- **Initial values** of the wrong type. Values from an `options.list` narrow to the list's values
  (`'archived'` is rejected for `status`; for `{title, value}` items only the `value`s are
  accepted). Document initial values are partial documents. Resolvers must return the field's type.
  A named type (`seo`) and a reference (`{_ref}`) resolve through the model. What the Studio fills in
  can be left out: `_key` on array items, and `_type` on references and unnamed objects.
- **Conditions**: `hidden` and `readOnly` get `value`, `parent` and `document` typed from the model,
  must return a boolean, and can only read fields the model has.
- **Input components and options**: `components.input` must take the props for the field's kind,
  and `options` and `placeholder` must be ones that kind has. A number input on a string field does
  not compile. A field of a named type (`headline`, a `string`) gets the options and inputs of the
  type it names, and so does the form for that type. Forms for the members of a named array or block
  type go on that type, because the schema compiler does not let a field override `of`.
- **Groups and fieldsets**: a field's `group` or `fieldset` must be one the type declares, and so
  must a fieldset's `group`. Groups and fieldsets take `hidden` and `readOnly` conditions.
- **Portable Text**: icons and titles for styles, lists and decorators are keyed by the `value`s the
  model declares. A block that uses the default styles takes none: the form cannot add styles.
- **Model-owned settings**: `validation`, `type`, `options.list`, `options.isUnique` and
  `options.accept` are errors in a form.

`defineModel` catches form-only properties in the model at any depth (`icon` on a type, `hidden` on
a field, `initialValue` on an array member). The error is on the whole `defineType(...)` element
and names the property: `` `initialValue` is form-only: declare it with defineForm() in sanity.config.ts ``.

A model is checked three times, so a mistake the types miss is still caught:

1. **Types.** `defineModel` and `defineForm`, as listed.
2. **Runtime.** `defineModel` throws `ImpureModelError` with every path (`post.fields[1].fields[0].initialValue`).
   `toStudioSchema` throws for unknown fields, members, annotations, styles, lists, decorators or
   types, duplicate forms, model-owned options, and any property that isn't presentation, such as a
   reference's `weak`. It never changes the model.
3. **The bundle.** It is audited for UI modules, UI code and DOM globals (see the next section).

What is not checked:

- `field`, `item`, `preview` and `diff` components take any component. Only `input` props follow
  from the field type.
- `preview.prepare` gets the selection untyped, as in `defineType` today.
- `orderings[].by[].field` is not checked against the fields.
- Groups and fieldsets declared on a nested object field are typed as `string`.
- Fields built from a runtime `string[]` get names of type `` `title_${string}` ``, so any name
  with that prefix is accepted. A `.map()` over an `as const` array keeps the exact names.
- `defineField` widens `options.list` to `string[]` unless the list is spread from an `as const`
  array (`list: [...STATUSES]`). With a plain list, initial values are typed `string`.
- Block `styles`, `lists` and `decorators` are widened the same way, so without a const list the
  form accepts any value and only `toStudioSchema` rejects an unknown one.

## The bundle

`buildValidationBundle({schemaFile})` in `src/build.ts` gives Rolldown a virtual entry that imports
the model and the headless validator and exports `createValidator()` and `toEvaluation()`. Settings
are `platform: 'neutral'` and `codeSplitting: false`, with no plugins besides the entry. Nothing is
external unless `runtime: 'external'` is passed.

### Size and build time

Measured with `pnpm --filter @repo/split-schema-spike report`. Build time covers the unminified and
the minified build together, warm.

This spike's sizes in this document were measured with Rolldown 1.3.4, when the comparison with
Mode 1 and Mode 2 was made. On Rolldown 1.6.0, which the package now uses, the three builds below are
70,022 B, 76,427 B and 2,862 B gzipped, with the same module counts and the same audit results.

| Build                                                   | Raw       | Minified  | gzip -9  | Modules | Build      |
| ------------------------------------------------------- | --------- | --------- | -------- | ------- | ---------- |
| Runtime bundled, `@sanity/*` from monorepo source       | 570,655 B | 240,269 B | 71,461 B | 371     | 107–138 ms |
| Runtime bundled, `@sanity/*` from their published `lib` | 590,846 B | 259,733 B | 77,791 B | 265     | 79–83 ms   |
| Rules only, runtime left as imports                     | 13,581 B  | 7,439 B   | 2,879 B  | 4       | 9 ms       |

Where the bytes of the bundled build come from (unminified, monorepo source):

| Package                                | Bytes   | Modules |
| -------------------------------------- | ------- | ------- |
| `@sanity/schema`                       | 125.0 K | 76      |
| `lodash-es`                            | 104.2 K | 164     |
| `i18next`                              | 87.9 K  | 1       |
| `date-fns`                             | 76.3 K  | 36      |
| `@sanity/validation`                   | 71.1 K  | 30      |
| `rxjs`                                 | 24.8 K  | 30      |
| `@sanity/util`                         | 16.1 K  | 6       |
| **The model and the spike's own code** | 12.8 K  | 3       |
| `@sanity/types`                        | 9.4 K   | 6       |
| `@date-fns/tz`, `tslib`, others        | 25.5 K  | 18      |

The rules are about 2% of the bundle. The rest is the schema compiler and the validator, the same
for every studio, so a host that validates many studios should load the runtime once and use the
rules-only build. The runtime has room to shrink, but that work is separate from the authoring
format: `lodash-es` and `i18next` alone are a third of it.

### Purity

The audit in `src/build.ts` fails the build when:

- a module path matches React, `react-dom`, `react-is`, `react-rx`, `scheduler`, `@sanity/ui`,
  `@sanity/icons`, `styled-components`, Emotion, Panda, `packages/sanity/`, or a `.tsx`, `.jsx`,
  `.css`, `.scss`, `.svg` or `.png` file;
- the code has React or UI markers (`react/jsx-runtime`, `__REACT_DEVTOOLS_GLOBAL_HOOK__`, …);
- the code reads `window`, `document`, `navigator`, `localStorage`, `sessionStorage`,
  `HTMLElement`, `customElements` or `requestAnimationFrame` without a `typeof` check of that
  global anywhere in the bundle. The minified code is parsed with `rolldown/parseAst` and only free
  identifiers count, so `document` as a parameter or a property key is not a match;
- the bundle has any import left, besides the runtime when it is external.

| Build           | UI modules | UI code | DOM globals                                                           | Imports      |
| --------------- | ---------- | ------- | --------------------------------------------------------------------- | ------------ |
| Monorepo source | 0          | 0       | none                                                                  | 0            |
| Published `lib` | 0          | 0       | `window` and `requestAnimationFrame` once each, both `typeof` checked | 0            |
| Rules only      | 0          | 0       | none                                                                  | runtime only |

The check is tested against a model that breaks the rules on purpose (`fixtures/impure.schema.ts`:
it imports an input component and reads `window.location` at the top level). The audit reports the
`.tsx` file, `@sanity/ui` and React. It also finds the `window` read, but does not flag it as
unguarded, because React's own `typeof window` checks count as guards. The guard rule is
deliberately coarse. A model that imports nothing from UI has no such checks to hide behind, and
the type-level and runtime checks catch the imported component before the bundler runs.

## Parity

`test/parity.test.ts` validates every case three ways:

1. **Studio**: `createSchema` from `sanity` compiles `toStudioSchema(model, forms)` plus the
   plugin's real `color` type, with its icon and input. That is the schema a Studio runs.
   `validateDocument` validates against it.
2. **Plain Node**: the minified bundle file runs in a separate `node` process with no Vite, no
   aliases and no DOM (`test/node.mjs`), as a Function would run it.
3. **Worker**: the same file runs in a `worker_threads` worker that asserts it has no `window` or
   `document` (`test/worker.mjs`), as a Web Worker would run it.

Each side has its own `@sanity/client`, pointed at a fake Content Lake (`test/fakeContentLake.ts`).
The fake answers GROQ with `groq-js`, so `sanity::versionOf` and `perspective: 'raw'` work as on the
real API. It answers the `doc` endpoint that reference checks use and serves a moderation endpoint
that can allow, deny or fail.

| Case                                       | What it exercises                                                   | Studio status |
| ------------------------------------------ | ------------------------------------------------------------------- | ------------- |
| A valid article                            | everything passes, including async GROQ and the external check      | valid         |
| Required fields and built-in rules         | `required`, `min`, `max`, `precision`, `regex`, `unique`, `list`    | invalid       |
| A slug another article has                 | custom `isUnique` through `getClient`                               | invalid       |
| A slug a category has                      | the same query across types                                         | invalid       |
| The draft of the article that has the slug | `sanity::versionOf` excludes the document's own versions            | valid         |
| An unverified author                       | async GROQ on a reference's target                                  | invalid       |
| References to missing documents            | reference existence through the client                              | invalid       |
| Featured without a summary                 | a document-level rule reporting at `['summary']`                    | invalid       |
| A window that ends before it starts        | `min(valueOfField('start'))`, `context.parent`, `context.document`  | invalid       |
| A window that ends the day it starts       | a warning only                                                      | valid         |
| Portable Text                              | annotation URL schemes, an inline object, a rule on the whole array | invalid       |
| An image without alt text                  | a rule on an image field                                            | invalid       |
| A transparent accent colour                | a rule on a plugin type, run against the model's stand-in           | invalid       |
| A source the moderation service denies     | external `fetch`, finding returned                                  | invalid       |
| A source the moderation service fails on   | external `fetch` throws: the check stays pending                    | pending       |
| A field the model does not have            | `object.unknown-field`, added outside the Studio                    | valid         |

The 16 cases give 30 markers (26 errors, 3 warnings, 1 info) with 15 marker codes. Among them are
`slug.not-unique`, `reference.not-published`, `custom`, `validation.exception`, `value.required`
and `object.unknown-field`. The test asserts that each case produces the codes it is meant to,
so that parity cannot hold trivially.

Results: **30 of 30 markers equal in Node and in the worker**, with the same path, level, message,
code and details. Every `complete` flag, stamp (`status`, `errors`, `warnings`, `pending`) and
findings list is equal too. When the moderation service fails, all three sides report
`complete: false`, and the stamp is `pending` at `['sourceUrl']` rather than `invalid`.

Every side runs `validateDocument` with its default environment, `cli`, so the Studio side also
gets the `object.unknown-field` warning. In the Studio itself that warning is not shown. That
difference comes from the environment, not from the format.

## Compatibility and edge cases

`test/compat.test.ts` and `test/model.test.ts` cover these.

- **Standard output.** `toStudioSchema()` returns `SchemaTypeDefinition[]`. The Studio compiles it
  with no problems, and the compiled types keep the icon, groups, fieldsets, initial values,
  preview, input components, options and validation.
- **`defineType` interop.** The model uses the `defineType` from `@sanity/types`, which `sanity`
  re-exports, so existing definitions move over unchanged. `defineForm` also takes a type made with
  the `sanity` `defineType`, with the same checks.
- **Incremental adoption.** Legacy types can stay in `schema.types` next to `toStudioSchema(...)`,
  and can reference model types. Moving a type into the model means lifting its form properties
  into a `defineForm`. The test moves a type with an icon and an initial value and checks that the
  Studio compiles the same thing before and after. Until a type is moved, its rules only run in
  the Studio.
- **Plugins.** A plugin that registers a type (a colour input, say) keeps doing so. The model
  declares a stand-in under `external` with the fields the rules need. The headless validator
  compiles the stand-in, and `toStudioSchema` leaves it out so the plugin's type wins. The risk is
  drift between the two, so the test compares the stand-in's fields with the plugin's. A plugin that
  should validate on the server would publish its model as its own `sanity.schema.ts` export.
- **Dynamic fields.** Fields from `.map()` over an `as const` array keep their exact names, with
  `title_en` and `title_nb` checked. Over a runtime `string[]` the names are a template type. Both
  work at runtime.
- **`context.hidden`** is the one real divergence found. The validator resolves `hidden` from the
  schema and passes it to rules. `hidden` is in the form, so a model rule that reads
  `context.hidden` sees `false` on the server and `true` in the Studio. The test shows a rule that
  passes in the Studio and fails headlessly, and the fix: write the condition on the data
  (`parent.featured`) instead of on the form. A lint rule could flag `context.hidden` in a model
  file.
- **`currentUser`** is out of scope for server-side validation, and the format keeps it out of the
  model: `hidden`, `readOnly` and `initialValue` are the places that read it, and they are all
  form-only. The headless validator passes `currentUser: null`.
- **Agent metadata** works as another layer over the same model; see the next section.

## Compared with Mode 1 and Mode 2

The numbers for the earlier spikes were measured for this report from their branches
(`cursor/pals-315-rolldown-validation-spike` and `cursor/pals-315-rolldown-colocated-spike`),
on the fixtures each spike ships. The fixtures differ, so bytes compare the approach, not the rules.

|                                  | Mode 1: separate `*.validation.ts` files                                                                      | Mode 2: colocated, AST-pruned                                                                                                  | Split schema (this spike)                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| What authors write               | rules in their own files, imported back into the schema by a hydration step                                   | today's schema, unchanged                                                                                                      | the model in one file, the form in the config                                   |
| How the boundary is enforced     | static checker, oxlint plugin, build-time import policy                                                       | prune UI properties and imports, stub what is left, then audit                                                                 | types and a runtime check while authoring; the bundle is only audited           |
| What the bundler is given        | the discovered validation files                                                                               | a rewritten copy of the schema                                                                                                 | `sanity.schema.ts` as it is                                                     |
| Tooling, lines of source         | about 2,560 (`bundler`, `discovery`, `staticCheck`, `policy`, `oxlintPlugin`, `hydrate`, `runner`, `runtime`) | about 2,100 (`astPrune` 1,154, `extractValidation`, `shims`, `runtime`)                                                        | about 1,340, of which about 300 is the bundle build and audit                   |
| Bundled runtime, minified / gzip | 269,850 B / 80,351 B, 269 modules, 134 ms                                                                     | 247,552 B / 73,743 B (gzip -6), about 100 ms                                                                                   | 240,269 B / 71,461 B, 371 modules, 107–138 ms                                   |
| Rules only, minified / gzip      | 6,316 B / 2,636 B                                                                                             | 8,366 B unminified / 2,818 B (gzip -6)                                                                                         | 7,439 B / 2,879 B                                                               |
| Schema the validator runs        | a schema rebuilt from manifest plus rules                                                                     | the pruned schema                                                                                                              | the model, the same object the Studio's schema is built from                    |
| When UI code leaks               | build error from the checker                                                                                  | pruned when recognised; otherwise a diagnostic, and a bundle that fails where it runs (its top-level `window.matchMedia` case) | type error in the editor, then an error from `defineModel`, then a failed audit |
| Typed forms                      | no                                                                                                            | no                                                                                                                             | yes                                                                             |
| Migration                        | move each rule into a new file and keep names in sync                                                         | none                                                                                                                           | move form properties into `defineForm`, one type at a time                      |

Strengths and weaknesses:

- **Mode 2** is the only one that asks nothing of authors. It also has to understand arbitrary
  code: its pruner decides what is UI by shape, so helpers shared between a rule and a component,
  values captured from UI modules and barrels are all cases it has to get right, and each has a
  fixture. When it is wrong, the result is a bundle that fails at runtime or code that should have
  stayed.
- **Mode 1** draws the line in the file system, like this spike. Its rules live apart from the
  fields they validate, so names have to be kept in sync and a hydration step stitches the schema
  back together. That step is about 500 lines and has to reproduce what the schema compiler does.
- **The split schema** draws the line between data and presentation instead of between rules and
  everything else. The model is a complete schema that the server compiles and runs as is, so
  there is nothing to reconstruct and nothing to prune. Parity comes from both sides compiling the
  same object, not from a transform being right. The cost is a new way of writing schemas, and a
  config that refers to fields by name through `defineForm` instead of declaring them in place.

## Generalising: one model, many layers

`defineForm` is one instance of a pattern: a layer that adds something to the model for one
consumer, keyed and type-checked by the model's field names, and compiled by a function that knows
that consumer. The spike implements a second one.

- **`defineAgentMetadata(type, metadata)`** (`src/agentMetadata.ts`) adds what an agent should know
  about each field (`purpose`, `examples`, `exclude`), nested like the fields. A field the model
  doesn't have is a type error. `describeModelForAgents(model, layers)` returns the types with their
  metadata and without excluded fields, and imports nothing from the Studio.
- **`defineGraphQLSchema(type, layer)`** would follow the same shape. Today `sanity graphql deploy`
  loads the Studio config to get the schema. GraphQL-only settings, such as which types get
  top-level queries or what a field is called in the API, would be a layer keyed by the model's
  fields, and deploying would need only the model and that layer. It was not built in this spike.

Every layer shares the model's types, so a renamed field is a type error in each layer that names
it. That is the same guarantee forms get.

## Risks and open questions

- **Authoring cost.** Two files per schema, and a form refers to fields by name instead of declaring
  them in place. Typing and editor completion make this tolerable, but it is a change to how every
  Studio is written. It should be tested with authors before it is promoted.
- **The `defineField` widening.** `options.list` loses its literal types unless spread from an
  `as const` array. A `defineField` that kept them would remove that wrinkle.
- **TypeScript cost.** The form types recurse through the model. The fixture typechecks in about
  two seconds, but a schema with hundreds of types has not been measured.
- **`context.hidden`** is the one divergence found, and it needs a lint rule or documentation.
- **Plugin stand-ins** can drift from the plugin's type. Plugins publishing their own models would
  remove the need for stand-ins.
- **Runtime size.** 71 KB gzipped is mostly the schema compiler, `lodash-es`, `i18next` and
  `date-fns`. That is fine for a Function and heavy for a Web Worker started per tab. The rules-only
  build plus a shared runtime is the better fit for both.

## Reproducing

```sh
pnpm vitest run --project=@repo/split-schema-spike   # parity, compatibility, runtime and type tests
pnpm --filter @repo/split-schema-spike report         # bundle sizes, module breakdown, purity
```

| File                   | What it holds                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| `src/model.ts`         | `defineModel`, the purity types and the runtime check                                             |
| `src/form.ts`          | `defineForm` and `toStudioSchema`                                                                 |
| `src/infer.ts`         | value inference from definitions, used by the form types                                          |
| `src/headless.ts`      | the headless validator, Tier 1 stamps and Tier 2 findings                                         |
| `src/build.ts`         | the Rolldown build and the purity audit                                                           |
| `src/agentMetadata.ts` | the agent metadata layer                                                                          |
| `fixtures/`            | the model, the config, components, a plugin, and a deliberately impure model                      |
| `test/form.test-d.ts`  | type-level guarantees                                                                             |
| `test/parity.test.ts`  | Studio, Node and worker parity, with `test/node.mjs`, `test/worker.mjs` and the fake Content Lake |
