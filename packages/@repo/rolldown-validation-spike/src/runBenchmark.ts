import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {extractValidation} from './extractValidation'
import {type ExtractionResult, type ExtractionTarget, type ExtractionTechnique} from './types'

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = path.resolve(THIS_DIR, '..')
const REPO_ROOT = path.resolve(PACKAGE_ROOT, '..', '..', '..')

export interface TechniqueComparisonRow {
  technique: ExtractionTechnique
  bundleMode: 'schema-only' | 'standalone'
  succeeded: boolean
  error?: string
  bytes: number
  gzipBytes: number
  durationMs: number
  userRetainedCount: number
  forbiddenModules: string[]
  leakedCustomTokens: string[]
  nodeSubprocessOk: boolean
  nodeSubprocessError?: string
}

export interface CaseMatrixRow {
  caseId: string
  description: string
  technique: ExtractionTechnique
  extracted: boolean
  nodeRuns: boolean
  diagnostics: string[]
  forbiddenModules: string[]
  bytes: number
  error?: string
}

const CUSTOM_COMPONENT_TOKENS = [
  'Custom Colocated Headline Component Marker',
  'Inline Article Schedule Input Marker',
  'inline-pt-plugins',
  'colocated-headline-input',
  'inline-schedule-input',
]

export function runStandaloneBundleInPlainNode(bundleCode: string): {
  ok: boolean
  invalidPaths?: string[]
  invalidMessages?: string[]
  validCount?: number
  error?: string
} {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rolldown-val-node-'))
  const bundlePath = path.join(tmpDir, 'validation-bundle.mjs')
  fs.writeFileSync(bundlePath, bundleCode, 'utf8')

  const runnerScript = `
import assert from 'node:assert/strict';
import { compileSchema, validateDocument } from ${JSON.stringify(bundlePath)};

assert.equal(typeof window, 'undefined', 'Expected plain Node without window');
assert.equal(typeof document, 'undefined', 'Expected plain Node without document');

globalThis.fetch = async (url) => {
  const target = String(url);
  if (target.includes('broken.example')) {
    return { ok: false, status: 404 };
  }
  return { ok: true, status: 200 };
};

const mockClient = {
  fetch: async (query, params) => {
    if (String(query).includes('editorialCode') && params?.code === 'ED-9999') return 1;
    if (String(query).includes('slug.current') && params?.slug === 'taken-slug') return 1;
    return 0;
  },
  getDataUrl: () => 'https://example.invalid/data',
  request: async () => ({ omitted: [] }),
  observable: { fetch: () => { throw new Error('not used') } },
  withConfig() { return this; },
};

const { schema } = compileSchema();

const invalidDoc = {
  _id: 'drafts.art-1',
  _type: 'article',
  title: 'Short',
  slug: { _type: 'slug', current: 'taken-slug' },
  editorialCode: 'ED-9999',
  status: 'invalid-status',
  schedule: {
    _type: 'object',
    archived: false,
    publishDate: '2026-12-20T10:00:00.000Z',
    endDate: '2026-12-19T10:00:00.000Z',
  },
  canonicalUrl: 'https://broken.example/post',
  body: [
    {
      _type: 'block',
      _key: 'b1',
      style: 'normal',
      markDefs: [{ _type: 'link', _key: 'm1', href: 'https://bit.ly/demo' }],
      children: [{ _type: 'span', _key: 's1', text: 'Click shortened link', marks: ['m1'] }],
    },
  ],
};

const invalidResult = await validateDocument({
  document: invalidDoc,
  schema,
  client: mockClient,
});
const invalidMarkers = invalidResult.markers;

const validDocWithArchivedSchedule = {
  _id: 'drafts.art-2',
  _type: 'article',
  title: 'A sufficiently long valid headline',
  slug: { _type: 'slug', current: 'valid-article-slug' },
  editorialCode: 'ED-1024',
  status: 'in_review',
  schedule: {
    _type: 'object',
    archived: true,
    publishDate: '2026-12-20T10:00:00.000Z',
    // Omitted endDate MUST be skipped because schedule.endDate is hidden when archived === true
  },
  canonicalUrl: 'https://ok.example/post',
  leadAuthor: { _type: 'reference', _ref: 'contrib-1' },
  body: [
    {
      _type: 'block',
      _key: 'b1',
      style: 'normal',
      markDefs: [{ _type: 'link', _key: 'm1', href: 'https://sanity.io/docs' }],
      children: [{ _type: 'span', _key: 's1', text: 'Clean portable text paragraph.', marks: ['m1'] }],
    },
  ],
};

const validResult = await validateDocument({
  document: validDocWithArchivedSchedule,
  schema,
  client: mockClient,
});
const validMarkers = validResult.markers;

console.log(JSON.stringify({
  ok: true,
  invalidPaths: invalidMarkers.map((m) => m.path.map((p) => typeof p === 'string' ? p : p._key ?? JSON.stringify(p)).join('.')),
  invalidMessages: invalidMarkers.map((m) => m.message),
  validCount: validMarkers.length,
}));
`

  try {
    const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', runnerScript], {
      cwd: os.tmpdir(),
      encoding: 'utf8',
      timeout: 30_000,
    })
    return JSON.parse(stdout.trim()) as {
      ok: boolean
      invalidPaths: string[]
      invalidMessages: string[]
      validCount: number
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    fs.rmSync(tmpDir, {recursive: true, force: true})
  }
}

export function runSimpleCompileInPlainNode(
  bundleCode: string,
  testDoc?: Record<string, unknown>,
): {ok: boolean; markers?: Array<{path: unknown[]; message: string}>; error?: string} {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rolldown-val-case-'))
  const bundlePath = path.join(tmpDir, 'bundle.mjs')
  fs.writeFileSync(bundlePath, bundleCode, 'utf8')

  const script = `
import assert from 'node:assert/strict';
import { compileSchema, validateDocument } from ${JSON.stringify(bundlePath)};

assert.equal(typeof window, 'undefined');
assert.equal(typeof document, 'undefined');

const { schema } = compileSchema({ strictSchemaValidation: false });
const mockClient = {
  fetch: async () => 0,
  getDataUrl: () => 'https://example.invalid/data',
  request: async () => ({ omitted: [] }),
  observable: { fetch: () => { throw new Error('not used') } },
  withConfig() { return this; },
};

const doc = ${JSON.stringify(testDoc ?? null)};
if (doc) {
  const result = await validateDocument({ document: doc, schema, client: mockClient });
  console.log(JSON.stringify({ ok: true, markers: result.markers.map((m) => ({ path: m.path, message: m.message })) }));
} else {
  console.log(JSON.stringify({ ok: true, markers: [] }));
}
`

  try {
    const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: os.tmpdir(),
      encoding: 'utf8',
      timeout: 30_000,
    })
    return JSON.parse(stdout.trim()) as {
      ok: boolean
      markers: Array<{path: unknown[]; message: string}>
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    fs.rmSync(tmpDir, {recursive: true, force: true})
  }
}

async function tryExtract(
  technique: ExtractionTechnique,
  target: ExtractionTarget,
  bundleMode: 'schema-only' | 'standalone',
  extra?: {minify?: boolean; skipPrunePaths?: string[]; customComponentTokens?: string[]},
): Promise<{ok: true; result: ExtractionResult} | {ok: false; error: string; durationMs: number}> {
  const t0 = performance.now()
  try {
    const result = await extractValidation({
      technique,
      target,
      bundleMode,
      minify: extra?.minify,
      skipPrunePaths: extra?.skipPrunePaths,
      customComponentTokens: extra?.customComponentTokens,
    })
    return {ok: true, result}
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      durationMs: performance.now() - t0,
    }
  }
}

export async function runFullSpikeBenchmark(): Promise<{
  techniqueRows: TechniqueComparisonRow[]
  caseRows: CaseMatrixRow[]
}> {
  const baselineTarget: ExtractionTarget = {
    kind: 'types',
    entryFiles: [{path: path.join(PACKAGE_ROOT, 'fixtures/baseline/validationOnly.ts')}],
  }
  const colocatedTarget: ExtractionTarget = {
    kind: 'types',
    entryFiles: [{path: path.join(PACKAGE_ROOT, 'fixtures/colocated/articleColocated.tsx')}],
  }

  const runs: Array<{
    technique: ExtractionTechnique
    target: ExtractionTarget
    bundleMode: 'schema-only' | 'standalone'
    minify?: boolean
  }> = [
    {technique: 'baseline', target: baselineTarget, bundleMode: 'schema-only'},
    {technique: 'baseline', target: baselineTarget, bundleMode: 'standalone'},
    {technique: 'treeshake-vanilla', target: colocatedTarget, bundleMode: 'schema-only'},
    {technique: 'treeshake-headless-sanity', target: colocatedTarget, bundleMode: 'schema-only'},
    {technique: 'treeshake-headless-sanity', target: colocatedTarget, bundleMode: 'standalone'},
    {technique: 'stub-imports', target: colocatedTarget, bundleMode: 'schema-only'},
    {technique: 'stub-imports', target: colocatedTarget, bundleMode: 'standalone'},
    {technique: 'ast-prune', target: colocatedTarget, bundleMode: 'schema-only'},
    {technique: 'ast-prune', target: colocatedTarget, bundleMode: 'standalone'},
    {technique: 'ast-prune', target: colocatedTarget, bundleMode: 'standalone', minify: true},
  ]

  const techniqueRows: TechniqueComparisonRow[] = []
  for (const run of runs) {
    const outcome = await tryExtract(run.technique, run.target, run.bundleMode, {
      minify: run.minify,
      customComponentTokens: CUSTOM_COMPONENT_TOKENS,
    })
    if (!outcome.ok) {
      techniqueRows.push({
        technique: run.technique,
        bundleMode: run.bundleMode,
        succeeded: false,
        error: outcome.error.split('\n').slice(0, 4).join(' '),
        bytes: 0,
        gzipBytes: 0,
        durationMs: Number(outcome.durationMs.toFixed(1)),
        userRetainedCount: 0,
        forbiddenModules: [],
        leakedCustomTokens: [],
        nodeSubprocessOk: false,
      })
      continue
    }

    const res = outcome.result
    const leaked = CUSTOM_COMPONENT_TOKENS.filter((token) => res.code.includes(token))
    let nodeSubprocessOk = false
    let nodeSubprocessError: string | undefined
    if (run.bundleMode === 'standalone') {
      const nodeRes = runStandaloneBundleInPlainNode(res.code)
      nodeSubprocessOk =
        nodeRes.ok && nodeRes.validCount === 0 && (nodeRes.invalidPaths?.length ?? 0) > 0
      nodeSubprocessError = nodeRes.error
    }

    techniqueRows.push({
      technique: run.technique,
      bundleMode: run.bundleMode,
      succeeded: true,
      bytes: res.bytes,
      gzipBytes: res.gzipBytes,
      durationMs: Number(res.durationMs.toFixed(1)),
      userRetainedCount: res.userRetainedModules.length,
      forbiddenModules: res.forbiddenModules,
      leakedCustomTokens: leaked,
      nodeSubprocessOk,
      nodeSubprocessError,
    })
  }

  const cases: Array<{
    id: string
    description: string
    target: ExtractionTarget
    skipPrunePaths?: string[]
    testDoc?: Record<string, unknown>
  }> = [
    {
      id: 'case01',
      description: 'Imported UI file has module-scope window.matchMedia & document.createElement',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case01-dom-side-effect-in-ui-module.tsx'),
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'case01Doc', headline: 'ab'},
    },
    {
      id: 'case02',
      description: 'Schema file top-level runs window.matchMedia directly',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(
              PACKAGE_ROOT,
              'fixtures/cases/case02-dom-side-effect-in-schema-top-level.tsx',
            ),
          },
        ],
      },
    },
    {
      id: 'case03a',
      description: 'Mixed helper module with separate pure validator and React badge exports',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(
              PACKAGE_ROOT,
              'fixtures/cases/case03a-shared-helper-separate-exports.tsx',
            ),
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'case03aDoc', sku: 'bad'},
    },
    {
      id: 'case03b',
      description: 'Shared helper closure couples validation to @sanity/icons reference',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case03b-shared-helper-closure-ui.tsx'),
          },
        ],
      },
    },
    {
      id: 'case04a',
      description: 'Pure dynamic schema factory createPrefixedDocumentTypes("catalog")',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case04a-dynamic-factory-pure.tsx')},
        ],
      },
      testDoc: {_id: 'd1', _type: 'catalogItem', code: 'ab'},
    },
    {
      id: 'case04b',
      description: 'Opaque spread object {...uiFieldExtras} leaks UI into schema',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case04b-dynamic-factory-spread-ui.tsx')},
        ],
      },
    },
    {
      id: 'case05a',
      description: 'Full sanity.config.ts with structureTool, visionTool, and custom definePlugin',
      target: {
        kind: 'config',
        configFile: path.join(PACKAGE_ROOT, 'fixtures/cases/case05-plugin-config.tsx'),
      },
      testDoc: {_id: 'd1', _type: 'pluginNote', summary: 'hi'},
    },
    {
      id: 'case05b',
      description: 'Opaque prebundled third-party plugin calling React/UI inside definePlugin',
      target: {
        kind: 'config',
        configFile: path.join(PACKAGE_ROOT, 'fixtures/cases/case05b-opaque-plugin-config.tsx'),
      },
      skipPrunePaths: [path.join(PACKAGE_ROOT, 'fixtures/cases/case05b-opaque-plugin.tsx')],
    },
    {
      id: 'case06',
      description: 'Validation closure directly captures JSX, @sanity/ui, icons, and CSS module',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case06-validation-captures-ui.tsx')},
        ],
      },
    },
    {
      id: 'case07a',
      description: 'Named import from wildcard barrel re-exporting schema + exported UI component',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case07-barrel/barrel.ts'),
            exportName: 'barrelArticle',
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'barrelArticle', title: 'hi'},
    },
    {
      id: 'case07b',
      description: 'Wildcard namespace import (*) from barrel pulls exported UI component',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case07-barrel/barrel.ts'),
            exportName: '*',
          },
        ],
      },
    },
    {
      id: 'case08a',
      description: 'currentUser used inside validation Rule.custom()',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case08a-current-user-validation.ts')},
        ],
      },
    },
    {
      id: 'case08b',
      description: 'currentUser destructured inside hidden() callback',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case08b-current-user-hidden.ts')},
        ],
      },
    },
    {
      id: 'case08c',
      description: 'currentUser accessed inside helper function passed to hidden',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(PACKAGE_ROOT, 'fixtures/cases/case08c-current-user-helper.ts')},
        ],
      },
    },
    {
      id: 'case08d',
      description: 'Control: currentUser only inside readOnly() is pruned cleanly',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case08d-current-user-readonly-only.ts'),
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'case08dDoc', auditTag: 'a'},
    },
    {
      id: 'case09',
      description: 'Unguarded window.confirm() inside validation Rule.custom()',
      target: {
        kind: 'types',
        entryFiles: [{path: path.join(PACKAGE_ROOT, 'fixtures/cases/case09-dom-in-validation.ts')}],
      },
    },
    {
      id: 'case10',
      description:
        'crossDatasetReference preserves preview.select while pruning preview.prepare JSX',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(PACKAGE_ROOT, 'fixtures/cases/case10-cross-dataset-reference.tsx'),
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'case10Doc'},
    },
    {
      id: 'test-studio-author-book',
      description:
        'Real dev/test-studio author.ts + book.ts (shorthand icon, sanity/structure initialValue, renderMembers)',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(REPO_ROOT, 'dev/test-studio/schema/author.ts')},
          {path: path.join(REPO_ROOT, 'dev/test-studio/schema/book.ts')},
        ],
      },
      testDoc: {_id: 'd1', _type: 'author', role: 'developer'},
    },
    {
      id: 'test-studio-slugs',
      description:
        'Real dev/test-studio standard/slugs.ts (options.isUnique vs stripped options.source/slugify)',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(REPO_ROOT, 'dev/test-studio/schema/standard/slugs.ts')},
          {
            path: path.join(REPO_ROOT, 'dev/test-studio/schema/standard/slugs.ts'),
            exportName: 'slugAlias',
          },
          {path: path.join(REPO_ROOT, 'dev/test-studio/schema/debug/experiment.js')},
        ],
      },
      testDoc: {_id: 's1', _type: 'slugsTest'},
    },
    {
      id: 'test-studio-custom-patches',
      description:
        'Real dev/test-studio customInputsWithPatches.tsx (exported CustomComponent + @sanity/ui + ui5)',
      target: {
        kind: 'types',
        entryFiles: [
          {path: path.join(REPO_ROOT, 'dev/test-studio/schema/debug/customInputsWithPatches.tsx')},
        ],
      },
      testDoc: {_id: 'd1', _type: 'customInputsWithPatches'},
    },
    {
      id: 'test-studio-two-arg',
      description: 'Real dev/test-studio twoArgValidationRepro.ts (hidden + rule.skip)',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(REPO_ROOT, 'dev/test-studio/schema/debug/twoArgValidationRepro.ts'),
            exportName: 'twoArgValidationRepro',
          },
        ],
      },
      testDoc: {_id: 'd1', _type: 'twoArgValidationRepro', hideFields: true, amount: 0},
    },
    {
      id: 'test-studio-hidden-user',
      description: 'Real dev/test-studio hiddenCurrentUserTest.ts (flags currentUser)',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(REPO_ROOT, 'dev/test-studio/schema/debug/hiddenCurrentUserTest.ts'),
            exportName: 'hiddenCurrentUserTest',
          },
        ],
      },
    },
    {
      id: 'test-studio-long-val',
      description: 'Real dev/test-studio longValidation.ts (flags window.confirm)',
      target: {
        kind: 'types',
        entryFiles: [
          {
            path: path.join(REPO_ROOT, 'dev/test-studio/schema/debug/longValidation.ts'),
            exportName: 'longValidationTestType',
          },
        ],
      },
    },
    {
      id: 'test-studio-videos',
      description: 'Real dev/test-studio videos.ts (sanity/media-library defineVideoField)',
      target: {
        kind: 'types',
        entryFiles: [{path: path.join(REPO_ROOT, 'dev/test-studio/schema/standard/videos.ts')}],
      },
      testDoc: {_id: 'd1', _type: 'videosTest', title: 'Clip'},
    },
  ]

  const caseRows: CaseMatrixRow[] = []
  for (const c of cases) {
    const outcome = await tryExtract('ast-prune', c.target, 'standalone', {
      skipPrunePaths: c.skipPrunePaths,
    })
    if (!outcome.ok) {
      caseRows.push({
        caseId: c.id,
        description: c.description,
        technique: 'ast-prune',
        extracted: false,
        nodeRuns: false,
        diagnostics: [],
        forbiddenModules: [],
        bytes: 0,
        error: outcome.error.split('\n').slice(0, 3).join(' '),
      })
      continue
    }

    const res = outcome.result
    const nodeOutcome = runSimpleCompileInPlainNode(res.code, c.testDoc)
    caseRows.push({
      caseId: c.id,
      description: c.description,
      technique: 'ast-prune',
      extracted: true,
      nodeRuns: nodeOutcome.ok,
      diagnostics: res.diagnostics.map((d) => `${d.code}:${d.detail ?? d.message}`),
      forbiddenModules: res.forbiddenModules,
      bytes: res.bytes,
      error: nodeOutcome.error,
    })
  }

  return {techniqueRows, caseRows}
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const results = await runFullSpikeBenchmark()
  process.stdout.write(`${JSON.stringify(results, null, 2)}\n`)
}
