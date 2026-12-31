# Function-Outlining Validation Extractor Spike (PALS-315 / Mode 4)

**Status:** Prototype & Evaluation (`packages/@repo/validation-outliner-spike`)
**Target:** Extract pure validation logic (`validation` callbacks and `slug.options.isUnique`) from unmodified `.ts`/`.tsx` Sanity Studio schema files into headless server and Web Worker chunks without new authoring APIs, directives, or UI import shims.

---

## 1. Executive Summary

Mode 4 applies compiler-style **function outlining** (analogous to `babel-plugin-react-compiler` and `oxc-transform-react` closure hoisting) to ordinary Sanity schema definitions using `oxc-parser`, `RolldownMagicString`, and Rolldown v1.5 (`platform: 'neutral'`).

Key findings from the spike against real `@sanity/schema` (`Schema.compile`) and `@sanity/validation` (`validateDocument`):

- **Zero authoring changes:** Existing `.tsx` schema files importing React, `@sanity/ui`, `@sanity/icons/*`, `styled-components`, CSS, `components.input`, and `preview.prepare` compile unchanged across all 22 validation / `isUnique` sites in the 4-type blog schema fixture.
- **Standalone server bundle with zero UI leakage:** The `validation-only` target emits a single self-contained ESM file (`204,271 B` minified, `61,030 B` gzipped, `0` external imports, `348` modules, `67.2 ms` warm build) that passes both AST and comment-stripped purity audits with zero React, `@sanity/ui`, `@sanity/icons`, JSX, CSS, or DOM references.
- **Shared Studio + Web Worker split chunk:** From a single `buildStudioTarget` Rolldown pass (`83.1 ms`), Studio retains full React/UI/CSS assets while sharing a pure `6,806 B` (`2,340 B` gzipped) `sanity-validation-chunks-*.mjs` module with a `node:worker_threads` validation worker (`488,851 B` raw, `107,140 B` gzipped).
- **Works on a large real schema, with exceptions:** across the clean `dev/test-studio` modules, the server bundle builds with `176` types, `174` outlined callbacks, `4,024/4,024` paths, and `4,040/4,040` rules (`58/58` custom) with `0` diffs and `0` `validateSchema()` errors against Studio. Modules that require UI packages, `window`, or `currentUser` in field `hidden` callbacks are flagged with explicit diagnostics instead of silently diverging (see section 3).
- **100% validation marker parity:** Across 6 parity suites (including `Rule.valueOfField`, Portable Text `Rule.custom` via `@portabletext/toolkit`, async GROQ `getClient`, `getDocumentExists`, `slug.options.isUnique` with external `fetch`, `options.list`, `hidden: true` fields, and concurrent worker calls), Baseline Studio, Transformed Studio, `validation-only.min.mjs`, and `ValidationWorkerProxy` (`worker_threads` RPC) return byte-identical `{ status, complete, markers }`.

---

## 2. How the Outlining Pass Works

Each user schema module goes through a 5-stage static pass in `packages/@repo/validation-outliner-spike/src/outliner/`:

1. **Lexical Scope & Reference Resolution (`scope.ts`):** Parses the module via `oxc-parser` (`parseSync`, `visitorKeys`), maps module imports (`import type` excluded), module declarations (including individual declarators in multi-variable statements), full lexical scopes (`module`, `function`, `block`, `catch`), `var` hoisting, destructuring patterns, and identifier mutation tracking.
2. **Site Detection (`detectSites.ts`):** Walks schema objects (`fields`, `of`, `marks.annotations`, `options`, `defineType`/`defineField`/`defineArrayMember`, plus exported definitions) to locate `validation` properties (arrow functions, function expressions, method shorthand `validation(rule) {}`, identifier references like `validationAuthorHandle`, and `[fn1, fn2]` arrays) and `options.isUnique`, while ignoring JSX, `preview`, and `components` subtrees.
3. **Free-Variable & Transitive Closure Slicing (`analyzeClosure.ts`):** For every detected site, collects unresolved and outer-bound identifier references:
   - Allows `SAFE_PURE_GLOBALS` (`Math`, `RegExp`, `URL`, `fetch`, `JSON`, etc.).
   - Flags forbidden DOM globals (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`, `HTMLElement`), JSX inside validation, Studio UI packages (`@sanity/ui`, `@sanity/icons/*`, `@portabletext/react`, `styled-components`), captured `currentUser` bindings, reads of `context.currentUser` (directly, via bracket access, destructuring, aliases, rest/`arguments`, or helpers passed `context`, plus unanalyzable `context` escapes via `contextCurrentUser.ts`), and `this`/`super` captures.
   - Walks transitive module-level declarations and verifies relative imports cross-file via `inspectImportedSymbol` so a pure validator cannot accidentally pull in a component file with CSS side effects or React hooks.
   - Emits only the pure module-level bindings and imports transitively required by valid sites into a virtual `<file>?sanity-validation-chunk` module (`outlineModule.ts`), stripping TypeScript syntax (`stripTypes.ts`).
4. **Dual-Mode Emission (`schemaSkeleton.ts`, `plugin.ts`):**
   - **Studio target (`mode: 'studio'`):** Keeps the original `.ts`/`.tsx` module intact (UI, JSX, icons, CSS assets, `preview.prepare`) and rewrites only outlined callsites to import `__sanity_val_N` from `./<file>?sanity-validation-chunk`. When `emitWorker` is enabled, a companion `?sanity-validation-schema` entry shares the exact same `?sanity-validation-chunk` modules for off-thread worker validation.
   - **Server `validation-only` target (`mode: 'validation-only'`):** Projects each schema module via AST skeleton slicing (`buildValidationOnlySchemaCode`): unwraps `defineType`/`defineField`/`defineArrayMember` to plain object literals, strips UI-only schema keys (`icon`, `components`, `preview`, `description`, `initialValue`, `groups`, `orderings`, `fieldsets`, `fieldset`, `deprecated`, `__experimental_search`, UI `options`), removes UI-tainted declarations and unreachable imports/exports via fixed-point dead-code elimination, and wires the schema to `@sanity/schema` + `@sanity/validation` inside a `platform: 'neutral'` bundle.

### Before & After Transformed Code (`article.tsx`)

#### Input (unchanged Studio schema excerpt)

```tsx
import '../styles/article.css'

import {toPlainText} from '@portabletext/toolkit'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {Text} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

import {ArticleBadgePreview} from '../components/ArticleBadgePreview'
import {ArticleTitleInput} from '../components/ArticleTitleInput'
import {EDITORIAL_CODE_RE, validateNoForbiddenTerms} from '../helpers/pureValidationHelpers'

const MAX_TITLE_LEN = 120
const STUDIO_BADGE_TONE = 'primary' // Studio-only; unused by validation

export const articleType = defineType({
  name: 'article',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: <Text size={1}>Editorial headline. Avoid draft placeholder words.</Text>,
      components: {input: ArticleTitleInput},
      validation: (rule) =>
        rule
          .required()
          .min(5)
          .max(MAX_TITLE_LEN)
          .custom((val) => validateNoForbiddenTerms(val)),
    }),
    // ... highestTemperature, slug.options.isUnique, author async GROQ, Portable Text body ...
  ],
  preview: {
    select: {title: 'title', editorialCode: 'editorialCode'},
    prepare({title, editorialCode}) {
      return {
        title,
        subtitle: editorialCode,
        media: <ArticleBadgePreview status={STUDIO_BADGE_TONE} />,
      }
    },
  },
})
```

#### Outlined Virtual Chunk (`article.tsx?sanity-validation-chunk`)

Only pure validation imports (`@portabletext/toolkit`, `../helpers/pureValidationHelpers`) and transitive constants (`MAX_TITLE_LEN`, `MIN_BODY_WORDS`) are sliced into the chunk; `STUDIO_BADGE_TONE`, CSS, icons, React, and `sanity` are omitted:

```js
// Outlined validation chunk for article.tsx
import {toPlainText} from '@portabletext/toolkit'

import {
  checkExternalSlugPolicy,
  EDITORIAL_CODE_RE,
  extractPortableTextWordCount,
  validateNoForbiddenTerms,
} from '../helpers/pureValidationHelpers'

const MAX_TITLE_LEN = 120
const MIN_BODY_WORDS = 3

export const __sanity_val_0 = (rule) =>
  rule
    .required()
    .min(5)
    .max(MAX_TITLE_LEN)
    .custom((val) => validateNoForbiddenTerms(val))

export const __sanity_val_1 = async function (slug, context) {
  const policyAllowed = await checkExternalSlugPolicy(slug)
  if (!policyAllowed) {
    return false
  }
  const client = context.getClient({apiVersion: '2025-01-01'})
  const docId = context.document?._id?.replace(/^drafts\./, '') ?? ''
  const existingCount = await client.fetch(
    'count(*[_type == "article" && slug.current == $slug && !(_id in [$id, $draftId])])',
    {slug, id: docId, draftId: `drafts.${docId}`},
  )
  return existingCount === 0
}
// ... __sanity_val_2 .. __sanity_val_11
```

#### Studio Target Transform (`article.tsx` in `mode: 'studio'`)

```tsx
import '../styles/article.css'

import {
  __sanity_val_0,
  __sanity_val_1,
  /* ..., */ __sanity_val_11,
} from './article.tsx?sanity-validation-chunk'
// ... original UI imports, components, icon, description JSX, and preview.prepare intact ...

export const articleType = defineType({
  name: 'article',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: <Text size={1}>Editorial headline. Avoid draft placeholder words.</Text>,
      components: {input: ArticleTitleInput},
      validation: __sanity_val_0,
    }),
    // ...
  ],
  preview: {/* preserved verbatim */},
})
```

#### Server `validation-only` Target Transform (`article.tsx` in `mode: 'validation-only'`)

Zero UI imports, zero `sanity` wrapper calls, zero CSS, zero UI-tainted helpers:

```js
import {
  __sanity_val_0,
  __sanity_val_1,
  /* ..., */ __sanity_val_11,
} from './article.tsx?sanity-validation-chunk'

export const articleType = {
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: __sanity_val_0,
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: __sanity_val_1,
      },
      validation: __sanity_val_2,
    },
    // ...
    {
      name: 'internalLockFlag',
      title: 'Internal Lock Flag',
      type: 'boolean',
      hidden: true,
    },
  ],
}
```

---

## 3. Measured Build Metrics, Purity Audit & Parity Results

All measurements come from building `fixtures/blog-studio/schema/index.ts` (4 schema files, 22 outlined validation/`isUnique` sites, 3 custom React/UI components, CSS import, `@portabletext/toolkit`, async GROQ, and `fetch`).

### Bundle Size, Composition & Build Time

| Target / Artifact                | Build Time | Raw Size    | Minified Size | Gzipped Size         | Modules              | External Imports                            |
| -------------------------------- | ---------- | ----------- | ------------- | -------------------- | -------------------- | ------------------------------------------- |
| `validation-only.mjs` (cold)     | `101.9 ms` | `501,497 B` | —             | `109,540 B`          | `348`                | `0` (`[]`)                                  |
| `validation-only.mjs` (warm)     | `67.2 ms`  | `501,497 B` | —             | `109,540 B`          | `348`                | `0` (`[]`)                                  |
| `validation-only.min.mjs` (warm) | `74.3 ms`  | —           | `204,271 B`   | `61,030 B`           | `348`                | `0` (`[]`)                                  |
| `studio.mjs` (with worker split) | `83.1 ms`  | `7,839 B`   | —             | `2,172 B` (raw gz)   | Studio graph         | `13` (UI/icons/React/`sanity`/shared chunk) |
| `sanity-validation-chunks-*.mjs` | _(shared)_ | `6,806 B`   | —             | `2,340 B` (raw gz)   | `4` chunks + helpers | `0` (`[]`)                                  |
| `worker.mjs` (`worker_threads`)  | _(shared)_ | `488,851 B` | —             | `107,140 B` (raw gz) | `342`                | `node:worker_threads`, shared chunk         |
| `article.css` (Studio asset)     | _(shared)_ | `161 B`     | —             | —                    | `1` asset            | —                                           |

Module composition of `validation-only.mjs` (`348` modules total):

- **User schema + outlined chunks (`10`):** `index.ts`, `types/{article,author,category,seo}` + their 4 `?sanity-validation-chunk` virtual modules, and `helpers/pureValidationHelpers.ts` (`helpers/studioSession.ts` excluded).
- **`@sanity/*` core validation/schema (`89`):** `@sanity/schema`, `@sanity/validation`, `@sanity/types`, `@sanity/util`.
- **Pure dependencies (`247`):** `@portabletext/toolkit`, `lodash-es`, `date-fns`, `rxjs`, `humanize-list`, etc.
- **Virtual entry/runtime (`2`):** `__virtual_sanity_validation_entry__.mjs` and Rolldown runtime helpers.

### Automated Purity Audit

`auditBundlePurity` inspects both emitted chunk module IDs / external imports and comment-stripped JS + AST unresolved free references (`oxc-parser`):

- **Note on naive regex scanning:** A naive regex check on raw bundle text matched `document.body.children` inside a `lodash-es` JSDoc comment (`* _.isArray(document.body.children);`). Parsing comments via `oxc-parser` and checking both comment-stripped code and AST unresolved global references (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`, `HTMLElement`) eliminates comment false positives while still catching real unguarded DOM accesses.
- **Result (`validation-only`, shared chunk, and `worker.mjs`):** `passed: true` (`leakedModules: []`, `leakedCodePatterns: []`, `leakedDomCalls: []`, `unexpectedExternalImports: []`).

### Parity & Outliner Test Results

Executed via `pnpm vitest run --project=@repo/validation-outliner-spike` (`1221/1221` tests passing across 9 suites):

- **`test/outliner.test.ts` (61 tests):** Covers `article.tsx` (12 sites), `author.tsx` identifier validator slicing (`validateAuthorHandle`), complex TypeScript type-stripping execution in Node ESM, array-of-callback syntax (`validation: [fn1, fn2]`), arrow-function helper locals, UI modules reached through named, renamed, star, aliased and default re-exports, every form of `globalThis` access (member, cast, destructured, aliased, dynamic), impure factory-local initializers and aliases of them, loop-assignment mutations, `switch` scoping, impure parameter defaults and local functions or classes, relative side-effect imports, extensionless and directory imports, anonymous default exports, and all 5 negative fixture classes.
- **`test/contextCurrentUser.test.ts` (492 tests):** Covers refusing `context.currentUser` across `validation`, `rule.custom`, `slug.options.isUnique`, and evaluated `hidden` callbacks — including dot/optional/bracket/template/const-key access, parameter and body destructuring, renamed bindings, rest parameters, `arguments`, wrapper objects/arrays, local/imported/transitive helpers, `.call`/`.apply`/`.bind`, fail-closed handling of unanalyzable context escapes, safe allowlisted patterns (`context.defaultIsUnique`, `context.document`, `groups[].hidden`, `readOnly`, `value.currentUser`), stripping refused rules from `validationOnlyCode`, keeping refused rules and `hidden` callbacks working unchanged in Studio builds, spread call arguments, and rules and `hidden` callbacks behind computed keys or spread and shared objects. Also covers default values, tagged templates, functions that return the context, class members, `yield` and `throw`, objects whose methods read the context through `this`, copies of the context that hold it again, content fields that are called `currentUser`, and `hidden` values that are flags instead of callbacks.
- **`test/rolldown-targets.test.ts` (7 tests):** Verifies `validation-only` purity & size invariants, dual Studio + Worker chunk sharing + CSS emission (including stylesheets that share a basename), strict failure on all 5 negative fixtures, refusal to project a worker or validation-only schema from a module with a skipped site (even with `strict: false`), a class helper with TypeScript-only syntax (abstract, `implements`, parameter properties) running from the bundle, and end-to-end execution of a parameter-lifted factory schema (`liftClosureParams: true`).
- **`test/workerProxy.test.ts` (6 tests):** Worker exit before ready, exit or uncaught error while a validation is in flight, `close()` with a pending validation, and a request that cannot be posted all reject the callers. An RPC reply that cannot be posted rejects only the validation that asked for it.
- **`test/workerClient.test.ts` (6 tests):** The host client sends identical requests from Node and from the worker for the built-in slug check, chained `withConfig` calls with fetch options, and a media library resource. Also covers `client.config()`, aborting through a `signal`, and configuration that cannot be cloned.
- **`test/resolution.test.ts` (9 tests):** Builds and runs a schema whose helper and component are imported with relative paths, relative paths ending in `.js`, tsconfig `paths` and package `imports`, and rejects each when the helper needs a browser.
- **`test/moduleAnalysis.test.ts` (485 tests):** Which branch of a `typeof window` check runs on a server, functions called and classes constructed on load, loading the built bundle, how the schema export is found, constants shared between outlined and Studio code via `?sanity-validation-chunk` (including mutations through wrapper objects, returned objects, class instances, `fn.call`, bound functions, destructured functions, returned functions, cross-module helpers, and `MUTATED_OUTSIDE_VALIDATION` diagnostics), `arguments`, enums, the order shared constants are initialized in, modules that import each other, `context.currentUser` refusal across schema-local, imported, and lifted factory helpers, and names with `$` in the manifest.
- **`test/projection.test.ts` (149 tests):** What the server and worker schema keeps: helper setup code, data whose keys look like Studio-only properties, rules next to `readOnly` and `hidden` callbacks, `IMPURE_HIDDEN_CALLBACK` diagnostics on browser/UI-tainted and `currentUser`-reading `hidden` callbacks, `crossDatasetReference` and `globalDocumentReference` `to[].preview` preservation for `validateSchema()`, JSX lowering in `buildStudioTarget` (including under `tsconfig.json` `jsx: "preserve"`), and the pure side of re-exports. Also covers code that runs when a helper loads, shared module state vs external mutations, and refusing to drop a type that has rules.
- **`test/parity.test.ts` (6 tests):** Asserts 100% normalized `{ status, complete, markers }` equality across **(1)** Baseline Studio (`Schema.compile` + `validateDocument`), **(2)** Transformed Studio (`studio.mjs`), **(3)** Server `validation-only.min.mjs`, and **(4)** `ValidationWorkerProxy` (`node:worker_threads` RPC for `client.fetch` and `getDocumentExists`), covering:
  - Valid `article` (`passed`, `0` markers)
  - Sync field + cross-field `Rule.valueOfField('lowestTemperature')` + regex + method shorthand + forbidden terms + nested `seo` (`6` error markers)
  - Portable Text word count, block-level `FIXME` validator via `@portabletext/toolkit`, and `link` annotation `href` URI rule
  - Async GROQ `getClient` (`author.verified`), `getDocumentExists`, and `slug.options.isUnique` combining GROQ duplicate checks with external `fetch` policy checks
  - `author` (`options.list`, identifier ref), `category` (`Rule.valueOfField('minPriority')`), `hidden: true` preservation in `validation-only`, and Studio UI/icon/`preview.prepare` preservation in `studio.mjs`
  - Concurrent worker invocations (`Promise.all` across 4 heterogeneous documents on one `ValidationWorkerProxy` instance)

### Real Schema: `dev/test-studio`

Measured with a comparison harness against the real monorepo studios (`dev/design-studio`, `dev/page-building-studio`, `dev/radar`, `presentation-preview-kit`, `presentation-next-sanity`, `pokemon`, and 149 individual `dev/test-studio` + `pokemon` schema modules):

- **Rule-by-rule parity on clean `dev/test-studio` (`176` types, `174` outlined callbacks):** `4,024/4,024` paths and `4,040/4,040` rules (`58/58` custom) match Studio with `0` diffs, `0` lazy compilation errors, and `0` `validateSchema()` errors. All other clean Studio barrels (`design-studio`: `431/431` rules, `page-building-studio`: `61/61`, `radar`: `332/332`, `presentation-preview-kit`: `2/2`, `presentation-next-sanity`: `70/70`, `pokemon`: `222/222`) also match with `0` diffs.
- **Studio + Worker parity:** `17/17` live validations match on rewritten Studio bundles and `14/14` match on emitted workers.
- **Flagged modules (`10` of `149`):** For each one, the server/worker build stops and names the cause while Studio builds keep the module working unchanged:
  - `2` read `currentUser` in a field-level `hidden` callback (`conditionalFields.js` and `hiddenCurrentUserTest.ts` -> `IMPURE_HIDDEN_CALLBACK`). Studio-only `groups[].hidden` using `currentUser` (`fieldGroupsDefault.js`) and `slug.options.isUnique` calling `context.defaultIsUnique` (`slugs.ts`) stay clean.
  - `1` calls `window.confirm` in its rule (`longValidation.ts` -> `DOM_GLOBAL_ACCESS`).
  - `2` import a UI/Studio helper into a validation callback (`simpleBlock.tsx` from `@portabletext/react`, `pokemon.ts` from `sanity/_dangerously_use_private_internals_...` -> `UI_IMPORT_CAPTURE`).
  - `5` depend on UI/JSX/media-library values outside stripped UI properties (`issue13494I18nTitleKeyStylesLists.ts`, `customWithDefaults.ts`, `videos.ts`, `sdkProjectionInput.tsx`, `suspendingInputs.tsx`).
- **Types from plugins are missing:** a server bundle is built from `schemaTypes`, so types that a plugin adds (`sanity.video`, internationalized arrays) are unknown to it unless registered. Validating a value of such a type throws `Unknown type`.

---

## 4. Scope & Closure Edge Cases

The outliner classifies free captures inside `validation` / `isUnique` callbacks into three tiers (`fixtures/negative-schemas/`):

| Case                                            | Example                                                                                                                         | Default Strict Behavior                                                                    | Optional Parameter Lifting (`liftClosureParams: true`)                                                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pure top-level constant / regex / helper**    | `MAX_TITLE_LEN`, `EDITORIAL_CODE_RE`, `validateAuthorHandle`                                                                    | Outlined & transitively sliced into `?sanity-validation-chunk`                             | Outlined cleanly                                                                                                                                                                 |
| **Pure library import**                         | `toPlainText` from `@portabletext/toolkit`                                                                                      | Outlined & bundled (`module-decl` / pure package)                                          | Outlined cleanly                                                                                                                                                                 |
| **Immutable local factory parameter / `const`** | `makeBoundedField(name, maxLen)` capturing `maxLen`                                                                             | Flagged as `LOCAL_CLOSURE_CAPTURE` (strict safety default)                                 | **Curried & lifted:** chunk exports `(maxLen) => (rule) => rule.required().max(maxLen)`; callsite rewritten to `__sanity_val_0(maxLen)` (`LIFTED_CLOSURE_PARAM` info diagnostic) |
| **Mutable local `let` capture**                 | `let limit = 20; limit += 5` captured in callback                                                                               | Hard-flagged `IMPURE_CLOSURE_CAPTURE`                                                      | **Never lifted** (mutation breaks snapshot guarantees)                                                                                                                           |
| **React hook / JSX closure capture**            | `const [minLen] = useState(8)` or `uiLabel = <Badge />`                                                                         | Hard-flagged `IMPURE_CLOSURE_CAPTURE` / `IMPURE_MODULE_INITIALIZER`                        | **Never lifted**                                                                                                                                                                 |
| **DOM global access**                           | `window.location`, `document.cookie`, `localStorage`                                                                            | Hard-flagged `DOM_GLOBAL_ACCESS`                                                           | Not extractable                                                                                                                                                                  |
| **Imported Studio auth / session**              | `currentUser` or `activeEditor = getStudioCurrentUser()`                                                                        | Hard-flagged `IMPURE_CURRENT_USER_BINDING`                                                 | Not extractable; server validation runs without a signed-in user                                                                                                                 |
| **Context-scoped `currentUser` & escapes**      | `context.currentUser`, `context['currentUser']`, `({currentUser})`, helpers passed `context`, or unanalyzable `context` escapes | Hard-flagged `CONTEXT_CURRENT_USER_ACCESS` (or `IMPURE_HIDDEN_CALLBACK` on field `hidden`) | Server and worker builds fail; the Studio build keeps it unchanged and lists it in `notEvaluated`                                                                                |
| **UI package or transitive CSS/UI import**      | `toPlainText` from `@portabletext/react`; referencing `ArticleTitleInput` (imports `.css`)                                      | Hard-flagged `UI_IMPORT_CAPTURE` / `TRANSITIVE_UNSAFE_IMPORT`                              | Not extractable; suggests pure replacement (`@portabletext/toolkit`)                                                                                                             |

### Prototype Boundaries Observed

- **Schema projection assumption:** In `validation-only` mode, `schemaSkeleton.ts` expects schema definitions in module scope (or returned from pure factories whose arguments don't depend on UI imports). Schemas dynamically constructed inside React components (e.g. inside `useMemo` in a Studio workspace component) cannot run headlessly on a server and are rejected with `IMPURE_CLOSURE_CAPTURE`.
- **Cross-file relative re-exports:** `inspectImportedSymbol` follows `export { x } from './y'`, renamed exports, `export * from './y'`, `export { local as x }` and `export default local` across relative modules, and checks each module reached for JSX, DOM globals, Studio bindings and UI imports. Anonymous default exports are inspected, and extensionless and directory imports resolve without a custom resolver. Only the checks run across modules; the worker's chunk still receives an imported helper module whole.
- **Environment variables are not supported in rules:** a rule that reads `process.env` or `import.meta.env` is rejected, also through `globalThis`, the `process` module, a helper or a lifted value. A Studio build usually replaces these values, while a server reads them at run time, so the same rule could give different answers without anyone noticing. This is a deliberate limit of the spike. It also rejects rules that take a value such as an API version from a shared `env.ts`, which is common in projects that embed the Studio in a Next.js app; those rules need the value as a plain constant. Setup code of a helper module that feeds such a value into something the rule reads, as in `state.limit = process.env.LIMIT`, counts as well. This holds for rules that stay in the schema file too, such as those in a spread object, in a condition or under a computed key. Not reported: a statement in the schema file itself that puts such a value into something the rule reads. Other environment variables outside of rules are not affected.
- **CommonJS helpers and exports that cannot be found:** which code a CommonJS export leads to is only known at run time, so the whole module has to be free of UI, browser globals and `require`. When the source of a helper is available but the imported name is not found in it, as with a TypeScript `namespace`, the rule is rejected instead of being assumed safe.
- **Finding imported files:** the checks use Rolldown's own resolver with the options of the build, so tsconfig `paths`, package `imports` and `./helper.js` for `helper.ts` lead to the same file in both. Aliases that only exist in a Vite config are unknown to both. Only files inside `schemaRootDir` are checked and stripped of UI code, plus files that are imported by relative path. Schema packages elsewhere in a monorepo need a `schemaRootDir` that includes them.
- **Code that runs on load:** importing a helper runs its module and every module that one imports, so a browser global read there is rejected with `TRANSITIVE_UNSAFE_IMPORT`. Functions the module does not call itself, and branches that a `typeof window` check rules out on a server, are accepted. Calls to a UI package on load, such as `styled.div`, are not rejected. The server build removes them, but in a worker they stay and the purity audit reports them.
- **Loading the bundle:** which code runs on load cannot always be told from the source. Both builds therefore load the server or worker bundle once in a `node:worker_threads` thread, which has no browser globals, and fail if that throws. This takes about 35 ms for the blog schema. It runs the top-level code of the schema at build time. An import of a package that is not installed is left to the purity audit.
- **Module state is shared through the chunk, and external mutations are reported:** the `?sanity-validation-chunk` owns and exports each shared declaration (`__sanity_shared_N`), and both the rewritten Studio module and the projected validation-only schema import it from there instead of keeping separate copies. Both sides therefore read the same object, so pure load-time mutations through aliases, wrapper objects (`const registry = {names}`), `fn.call`, returned functions, or cross-module helpers stay in sync. Reassigned `let`/`var` bindings mutated outside the chunk and load-time initialization-order hazards remain in place (`IMPURE_MODULE_INITIALIZER`), because ESM imports are read-only. A constant is one of those hazards when earlier top-level code mutates what it reads, also through a function, calls into another source module while it reads an imported value (also through an alias, a constructor or an earlier initializer), or hands the value to a package function. Code that only reads the value, such as a log or a condition, is not a hazard. The chunk is imported after the module's own imports, and the Studio build sets Rolldown's `strictExecutionOrder`, because otherwise a separate validation chunk runs before modules imported for their setup. A real integration needs to keep that setting or an equivalent. When a shared declaration or required import is mutated in code stripped from or outside the validation bundle (Studio-only schema properties such as `preview` or `components`, dropped UI code, or an exported mutator), the validation build fails with `MUTATED_OUTSIDE_VALIDATION` instead of silently diverging. Handing a shared object to a package function in removed code counts as a mutation, except for `react`, `sanity` and packages known to be pure. Each schema module is checked on its own, so a change that another module makes when Studio code calls it is not reported. For a list in `names.ts`, that is an exported function in `names.ts` or in a module that imports it, whether or not the schema module exports that function again (`export {add} from './names'`). Finding those needs an analysis of the whole Studio. Changes made through functions in other source modules are followed, including a change to a constant from a third module, a mutator returned by a factory, an imported callback (`items.forEach(configure)`), a bound method (`names.push.bind(names)`) and a method of an exported object (`export default api`), also one that top-level code adds later (`api.add = () => names.push('x')`). So are lists, maps, sets and objects that hold the constant or a function that changes it (`lists.push(names)` and then `lists[0].push('x')`). An exported function that hands the constant to a package is reported as well, unless a rule also calls that function. A module that only removed code imports, such as a preview component, is checked for changes it makes while it loads. An import without names stays in both builds, so what it changes is the same for both. An initializer that changes a constant while the module loads is not reported, because it runs for both. These cases are not reported and can still make the bundle and the Studio disagree: a change through a getter that returns the shared value (`store.list.push('x')`), one through a promise (`Promise.resolve(names).then((list) => list.push('x'))`), one through a list that got the value under another name (`const other = lists`, `other.push(names)`, `lists[0].push('x')`), and one in a `prototype` method of a constructor function. A constant that only rules left in the schema file use (in a spread object, in a condition or returned by a function) is not checked for changes by removed code either. The analysis can also refuse too much: a method that only changes its own counter is reported when its instance also holds a shared list.
- **`hidden` callbacks that need a browser, UI, or `currentUser`:** field- and type-level `hidden` callbacks evaluated by `@sanity/validation` are checked for browser/UI taint, `currentUser` reads, and unanalyzable `hidden` context escapes, and reported as `IMPURE_HIDDEN_CALLBACK` with the type and field path (e.g., `article.secret.hidden`) instead of being silently stripped. Pure `hidden` callbacks based on `document`, `parent`, `value`, and `path` stay intact, and Studio-only UI `hidden` callbacks (`groups[].hidden`, `fieldsets[].hidden`) are stripped without error. A shared object that looks like a group or fieldset (`export const main = {name: 'main', hidden: …}`) is left out of the server build when its callback cannot run there. Using it in `groups` or `fieldsets` is fine, and the build fails with the cause when a field spreads it. The same goes for a group in a variable inside a function: only its callback is left out while nothing but `groups` or `fieldsets` uses the variable. An object that is not a schema type itself but may be spread into one (`const onlyInBrowser = {hidden: …}`) is checked too. Helpers read from a namespace import, an alias of one or a barrel (`helpers.isCompact()`) are checked like named imports, unless the name is only known at run time (`helpers[key]()`). A `hidden` value that is not a callback stays when the analysis can tell, such as a comparison, a `boolean` parameter or a flag from another source module. A flag imported from a package is refused, because the package is not read and it could be a callback.
- **`context.currentUser` and unanalyzable context escapes (fail-closed):** `currentUser` does not exist in the server validation environment, so `contextCurrentUser.ts` tracks validation and `hidden` context bindings through dot/bracket/template/const-key reads, parameter and body destructuring, renamed bindings, rest parameters, `arguments`, wrapper objects/arrays, `.call`/`.apply`/`.bind`, and local or imported source helpers. Known-safe patterns (`context.defaultIsUnique`, safe context fields like `document`/`parent`/`hidden`/`path`/`getClient`) are allowed. Whenever `context` escapes to code that cannot be statically analyzed (an external package function, an opaque callback passed directly to `Rule.custom()`/`validation`/`isUnique`/`hidden`, dynamic key reads `ctx[k]`, `Object.keys`/`values`/`entries`, `JSON.stringify`, `for...in`, `new Foo(ctx)`, storing `ctx` in an outer variable, or returning `ctx` from a top-level callback), the outliner fails closed with a diagnostic naming the type, field path, and expression and suggesting passing only the needed safe context properties. Default values and tagged templates are followed like assignments and calls, and so is a local function that returns `ctx`. A function from `.bind()` counts as holding the arguments it was given, which come before those of the call. `ctx.hasOwnProperty(key)` and `ctx.propertyIsEnumerable(key)` are allowed for a constant key other than `currentUser`. A recursive function is analyzed again until what it returns no longer changes. `Reflect.get(box, key)` reads like `box[key]`. When it is only known that a value holds `ctx` somewhere, such as what a function made by a helper returns, every part of that value counts as `ctx`. The same goes for a list that has `ctx` after a spread or whose items are moved, as with `list.reverse()`. A call that hands `ctx` to a method of the rule builder, or of what may be another object (`(flag ? rule : api).run(ctx)`), fails closed. Callbacks of array methods get the items, also the comparator of `sort` and the accumulator of `reduce`, and `ctx` as their `this` fails closed. The rule builder is followed in lists, objects, spreads and rest parameters too, and handing any of them to code that cannot be analyzed fails closed. What `rule.valueOfField()` and `rule.isRequired()` return is not the builder, so it can be handed on. Known gap: a function that returns the rule builder is not followed, so `external(() => rule)` is accepted. The callback of `rule.media()` gets the validation context like the one of `rule.custom()`, so it is checked the same way. A function that may have been replaced, because its variable is reassigned or its object is changed or handed to a package, fails closed when it gets `ctx`. A declared `this` type, as in `function (this: void, value, context)`, does not count as a parameter. A callee that can be more than 64 functions fails closed. Handing such a function to a package, keeping `ctx` in a class member or in an object with a method that uses `this` or comes from a package, storing it in an object that a function received as a parameter, calling a method that cannot be found on an object that holds it (also when a helper receives that object as a parameter), or passing it on with `yield` or `throw` fails closed. An object that is made from a class, has a setter or sets `__proto__` may not hold `ctx` either, and neither may one that spreads an object with a method that uses `this`. Known gap: what a package function returns is not known, so `{...build(), ctx}` is accepted unless one of its methods is called. A spread argument (`check(...args)`, `rule.custom(...fns)`, `.call(...args)`) hides which value lands where, so it fails closed when context could be among them. Taking `custom` off the rule builder (`const {custom} = rule`) fails closed too, and so does an unknown callback passed to any `.custom()` in a rule, whatever it is called on. As a backstop for values the tracking loses, `currentUserMention.ts` refuses a rule or `hidden` callback when any code it refers to, also in other source modules, reads something called `currentUser`. Fields of the validated value, `context.document` and `context.parent` are exempt, also when they are destructured, renamed or passed to a helper, including one called through an object, a namespace import or an alias, but other data with a field of that name is refused as well. Rules and `hidden` callbacks that site detection does not outline (in an object spread or shared into a type, under a computed key, or returned by a factory or condition) are checked where they stay and refused the same way. So are the rules of a spread list (`validation: [...shared]`), and a list that changes later or comes from a package is refused. Known gap: a list from another source file is followed by value, so a rule that this file adds with `push` or gets from a package function is not seen. A refused rule is stripped from `validationOnlyCode` and left out of `?sanity-validation-chunk`. Server and worker builds then fail and name it, so no bundle runs without it unnoticed, while the Studio build keeps it unchanged and lists it in `notEvaluated`.
- **Studio-only parts of `options`:** what needs a browser, such as `layout` or an icon in `list`, is stripped, also when the options are in a constant, an alias, a condition or a spread. A constant that is exported or also used for something else is not stripped, because its other readers would get another value than in the Studio. Such options, and options that are imported or made by a function, count as browser code when a part of them needs a browser. The schema type is then dropped, and the build fails with the cause when the exported schema depends on it. The same happens when anything else in `list` than the `icon` of an item with a `value` needs a browser, because the list is also a rule.

- **Reference target `preview` preservation:** for `crossDatasetReference` and `globalDocumentReference` types, `to[].preview` (and single-object `to.preview`) is preserved as a pure object skeleton (stripping `prepare`/`component`/tainted properties while keeping pure `select` or falling back to `{}`) so `validateSchema()` passes without errors. The same goes for a `preview` in any object that is not clearly part of a schema type or that only has the properties of a target, because a target may be kept in a variable, made by a function or imported.
- **Studio target JSX lowering:** `buildStudioTarget` passes `transform: { jsx: { runtime: 'automatic' } }` to Rolldown so `.tsx`/`.jsx` schema modules are lowered even when the repo or project `tsconfig.json` sets `"jsx": "preserve"`.
- **Dropped types:** a type that uses Studio-only code outside the known Studio-only properties cannot be projected. If it has rules, the server or worker build fails with `VALIDATION_DROPPED` instead of leaving them out.
- **Skipped sites and worker or validation-only projections:** a Studio build may leave a callback that cannot be outlined in place (`strict: false`). A worker schema or a validation-only bundle built from the same module would silently drop the tainted type, so the plugin throws the structured diagnostics there regardless of `strict`.
- **TypeScript-only class syntax:** the outliner erases annotations and wrappers itself and emits chunks as `ts` modules, so Rolldown's Oxc transform lowers whatever remains (parameter properties, `abstract`, `implements`, `override`).
- **Computed property keys:** `obj['key']` and `{['key']: value}` with a literal string key are treated like the plain key, and so is a schema key held in a constant (`{[KEY]: check}`). A rule under such a key is outlined like any other. Other computed keys cannot be resolved; a function under one in a schema is refused if it reads `currentUser`, an environment variable, a browser global or UI code.
- **`globalThis`:** only uses that name the property are accepted (`globalThis.fetch`, `const {fetch} = globalThis`, with or without a cast), and the property is held to the same list as a bare global. Aliases, rest elements, dynamic keys and passing it as an argument are rejected with `DOM_GLOBAL_ACCESS`, because the property they read cannot be checked.
- **Client inside the worker:** the real client stays on the host. The worker records `withConfig` calls and fetch options, and the host applies them before fetching. `fetch`, `withConfig`, `config` and `clone` are supported; `request`, `getDataUrl` and `observable` are not, so pass `getDocumentExists` alongside `client` or reference existence checks report `validation.exception`. Configuration that cannot be cloned, such as a `stega.filter` function, rejects the fetch.
- **Parameter lifting scope:** Curried lifting assumes captured factory bindings are serializable/pure at field-creation time and requires callsite rewriting in both `studioCode` and `validationOnlyCode` (already implemented for `mode: 'validation-only'` and `mode: 'studio'`). Note that a lifted `validation` site in `studio` mode still receives its factory argument at schema initialization time, while a Web Worker executing `validation-only` schema projection reconstructs the schema in-worker and calls `__sanity_val_0(maxLen)` directly.

---

## 5. Comparison: Mode 4 (Outliner) vs. Mode 2 (Pruning + UI Shims) vs. Mode 1 (Separate Files)

| Dimension                       | Mode 1: Strict Separate Files (`*.validation.ts`)                   | Mode 2: Whole-File Oxc Pruning + UI Shims                                                                                                                                                                                  | Mode 4: Function Outliner (`?sanity-validation-chunk`)                                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authoring migration cost**    | High — teams must refactor schemas and manually split files/imports | Zero — existing schemas stay unchanged                                                                                                                                                                                     | Zero — existing schemas stay unchanged                                                                                                                                                                                     |
| **Fragility / false positives** | Lowest — boundary enforced by file convention                       | Medium-High — must maintain stub lists for `@sanity/ui`, icons, CSS, `styled-components`, custom components; unused runtime stubs or `defineType` side-effects can silently leak or fail when a new UI library is imported | Low-Medium — only the validation closures and their transitive pure deps enter `?sanity-validation-chunk`; `validation-only` projection eliminates UI props + UI-tainted decls without guessing arbitrary UI package shims |
| **UI leakage surface**          | Guaranteed zero in `*.validation.ts`                                | Any missed shim or module-level side effect in a schema file enters the server bundle                                                                                                                                      | Strict allowlist/impurity diagnostics fail the build on any DOM/React/CSS/UI capture before bundling finishes                                                                                                              |
| **Web Worker code splitting**   | Easy (already separate files), requires authoring split             | Hard — main-thread Studio and Worker cannot trivially share a single un-split schema file without duplicating code or loading UI shims                                                                                     | **Natural fit:** Studio and `worker.mjs` share the exact emitted `sanity-validation-chunks-*.mjs` (`6.6 KB` raw / `2.3 KB` gzip) automatically                                                                             |
| **Factory closure support**     | Manual refactoring                                                  | Works only if factory file has zero non-shimmable top-level UI                                                                                                                                                             | Strict diagnostic by default; optional curried parameter lifting (`__sanity_val_N(arg)`) handles pure factories automatically                                                                                              |
| **Implementation complexity**   | Minimal                                                             | Moderate (AST property stripping + brittle shim maintenance)                                                                                                                                                               | Moderate-High (lexical scope resolver + transitive dependency slicer + TS stripper + skeleton projector)                                                                                                                   |

### Recommendation for PALS-315

1. **Adopt Mode 4's `?sanity-validation-chunk` outlining pass as the primary extraction mechanism** for existing Sanity Studios: it delivers Mode 1's strict purity guarantee and shared Studio/Worker chunking without forcing schema authors into a new file layout or maintaining fragile UI stub packages (Mode 2's biggest operational risk).
2. **Keep `liftClosureParams` opt-in (or gated behind explicit diagnostics)** so strict builds immediately surface mutable/impure factory closures, while pure configuration factories (`makeField(maxLen)`) have a deterministic automatic path.
3. **Refuse `context.currentUser` and unanalyzable context escapes (`CONTEXT_CURRENT_USER_ACCESS` / `IMPURE_HIDDEN_CALLBACK`):** server validation runs without a signed-in user, so rules and evaluated `hidden` callbacks that read `currentUser` from context — or pass context to code that cannot be analyzed — fail the server and worker builds and are listed in the Studio build's `notEvaluated`, while keeping their Studio behavior unchanged. Whether a server should instead run without the refused rules and report them as not evaluated is a product decision this spike does not make.
4. **Shared module-level declarations (implemented):** the `?sanity-validation-chunk` owns and exports shared declarations (`__sanity_shared_N`), and the rewritten Studio and validation-only modules import them back so both sides reference the same object. Reassigned `let`/`var` variables stay in place (`IMPURE_MODULE_INITIALIZER`), and mutations from stripped Studio-only code or exported mutators are flagged as `MUTATED_OUTSIDE_VALIDATION`.
