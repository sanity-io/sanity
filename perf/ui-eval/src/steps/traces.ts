import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import {REPO_ROOT} from '../config'
import {writeJson} from '../util'
import {type Step} from './types'

const SOURCE_ROOTS = ['packages', 'dev', 'e2e', 'perf', 'examples']
const BUILT_ROOTS = ['packages/sanity/lib', 'packages/sanity/dist', 'dev/test-studio/dist']

function gitGrep(pattern: string, pathspecs: string[]): string[] {
  try {
    return execFileSync('git', ['grep', '-n', '-E', pattern, '--', ...pathspecs], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
      .split('\n')
      .filter(Boolean)
  } catch (error) {
    // git grep exits 1 when nothing matches
    if ((error as {status?: number}).status === 1) return []
    throw error
  }
}

function builtFilesMentioning(root: string, needle: string): string[] {
  const absolute = path.join(REPO_ROOT, root)
  if (!fs.existsSync(absolute)) return []
  return fs
    .readdirSync(absolute, {recursive: true, encoding: 'utf8'})
    .filter((file) => /\.(m?js|cjs|css)$/.test(file))
    .filter((file) => fs.readFileSync(path.join(absolute, file), 'utf8').includes(needle))
    .map((file) => path.join(root, file))
}

/** The importers in pnpm-lock.yaml that still depend on a package, with the resolved versions. */
function lockfileImporters(name: string): {importer: string; version: string}[] {
  const lock = fs.readFileSync(path.join(REPO_ROOT, 'pnpm-lock.yaml'), 'utf8')
  // The lockfile holds several YAML documents (package-manager deps first), each with importers
  const importers = lock
    .split(/^---$/m)
    .map((doc) => doc.split(/^importers:$/m)[1]?.split(/^packages:$/m)[0] ?? '')
    .join('\n')
  const found: {importer: string; version: string}[] = []
  let importer = ''
  const lines = importers.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const header = /^ {2}(\S.*):$/.exec(lines[i])
    if (header) importer = header[1]
    const quoted = name.startsWith('@') ? `'${name}'` : name
    if (lines[i].trim() === `${quoted}:`) {
      const version = /version:\s*([^\s(]+)/.exec(lines[i + 2] ?? '')?.[1] ?? '?'
      found.push({importer, version})
    }
  }
  return found
}

const IMPORT_PATTERN = (specifiers: string) =>
  `(from |import |import\\(|require\\(|vi\\.mock\\()[[:space:]]*['"](${specifiers})(/[^'"]*)?['"]`

const count = (lines: string[], needle: string) =>
  lines.filter((line) => line.includes(needle)).length

/** The plan's zero-traces check (section 5), as counts the rubric can read. */
export const tracesStep: Step = async (context) => {
  // Static imports and re-exports, side-effect imports (`import 'x/styles.css'`), and `import()`,
  // `require()` and `vi.mock()` specifiers, which a `from '…'` pattern alone misses
  const imports = gitGrep(IMPORT_PATTERN('styled-components|@sanity/ui'), SOURCE_ROOTS)
  const ui5Imports = gitGrep(IMPORT_PATTERN('ui5'), SOURCE_ROOTS)
  const manifests = gitGrep(`"(styled-components|@sanity/ui)"`, [
    '*package.json',
    'pnpm-workspace.yaml',
  ]).filter((line) => !line.includes('node_modules'))
  const ui5Manifests = gitGrep(`"ui5"`, ['*package.json', 'pnpm-workspace.yaml']).filter(
    (line) => !line.includes('node_modules'),
  )
  const built = Object.fromEntries(
    BUILT_ROOTS.map((root) => [
      root,
      fs.existsSync(path.join(REPO_ROOT, root))
        ? builtFilesMentioning(root, 'styled-components')
        : null,
    ]),
  )
  const lockfile = {
    'styled-components': lockfileImporters('styled-components'),
    '@sanity/ui': lockfileImporters('@sanity/ui'),
    'ui5': lockfileImporters('ui5'),
  }
  const summary = {
    imports: {
      'styled-components': count(imports, 'styled-components'),
      '@sanity/ui': imports.length - count(imports, 'styled-components'),
      // The `ui5` alias is `@sanity/ui` 5: arms 1-3 must remove it, arm 4 renames it in phase D
      'ui5': ui5Imports.length,
    },
    manifestEntries: {
      'styled-components': count(manifests, '"styled-components"'),
      '@sanity/ui': count(manifests, '"@sanity/ui"'),
      'ui5': ui5Manifests.length,
    },
    lockfileImporters: {
      'styled-components': lockfile['styled-components'].length,
      '@sanity/ui': lockfile['@sanity/ui'].length,
      '@sanity/ui versions': [...new Set(lockfile['@sanity/ui'].map((entry) => entry.version))],
      'ui5': lockfile.ui5.length,
    },
    builtFilesWithStyledComponents: Object.fromEntries(
      Object.entries(built).map(([root, files]) => [root, files?.length ?? null]),
    ),
  }
  writeJson(path.join(context.outDir, 'traces', 'traces.json'), {
    summary,
    imports: imports.slice(0, 2000),
    ui5Imports: ui5Imports.slice(0, 2000),
    manifests,
    ui5Manifests,
    lockfile,
    built,
  })
  const clean =
    imports.length === 0 &&
    manifests.length === 0 &&
    lockfile['styled-components'].length === 0 &&
    Object.values(built).every((files) => !files || files.length === 0)
  return {
    status: 'ok',
    summary: {...summary, zeroTraces: clean},
    notes: [
      clean
        ? 'zero traces: no styled-components or @sanity/ui imports, manifest entries, importers or built runtime'
        : `traces left: ${summary.imports['styled-components']} styled-components and ${summary.imports['@sanity/ui']} @sanity/ui import lines, ${manifests.length} manifest entries, ${lockfile['styled-components'].length + lockfile['@sanity/ui'].length} lockfile importers (@sanity/ui ${summary.lockfileImporters['@sanity/ui versions'].join(', ') || 'none'})`,
      'arm 4 keeps @sanity/ui at 5.x by design: read the @sanity/ui counts together with the versions',
    ],
  }
}
