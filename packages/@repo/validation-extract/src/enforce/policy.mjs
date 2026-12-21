/**
 * Shared strict-boundary policy constants for both the Rolldown bundler enforcement
 * plugin, the standalone `oxc-parser` AST analyzer, and the `oxlint` JS plugin.
 *
 * Kept in plain `.mjs` so `oxlint` loads `oxlintPlugin.mjs` without any build step.
 */

export const BANNED_UI_PACKAGES = new Set([
  'react',
  'react-dom',
  'react-is',
  'react-rx',
  '@sanity/ui',
  'ui5',
  '@sanity/icons',
  '@sanity/vision',
  'styled-components',
  '@emotion',
])

export const BANNED_STUDIO_PACKAGES = new Set(['sanity'])

export const BANNED_ASSET_EXTENSIONS = [
  '.css',
  '.scss',
  '.sass',
  '.less',
  '.styl',
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
]

export const BANNED_JSX_EXTENSIONS = ['.tsx', '.jsx']

export const BANNED_BROWSER_GLOBALS = new Set([
  'window',
  'document',
  'navigator',
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'history',
  'location',
  'alert',
  'confirm',
  'prompt',
  'HTMLElement',
  'Element',
  'Node',
  'DOMParser',
  'XMLHttpRequest',
  'requestAnimationFrame',
  'cancelAnimationFrame',
])

/**
 * Matches exact package names or subpath imports (`pkg` or `pkg/...`).
 * Handles scoped packages (`@emotion/react`) and root packages (`@sanity/ui/theme`, `sanity/structure`).
 *
 * @param {string} specifier
 * @param {Set<string>} packageSet
 */
function matchesPackageSet(specifier, packageSet) {
  for (const pkg of packageSet) {
    if (specifier === pkg || specifier.startsWith(`${pkg}/`)) {
      return pkg
    }
  }
  return null
}

/**
 * Strips query/hash suffixes (e.g. `./foo.css?inline`) before checking extension.
 *
 * @param {string} specifier
 */
function stripQueryAndHash(specifier) {
  const qIndex = specifier.indexOf('?')
  const cleanQ = qIndex === -1 ? specifier : specifier.slice(0, qIndex)
  const hIndex = cleanQ.indexOf('#')
  return hIndex === -1 ? cleanQ : cleanQ.slice(0, hIndex)
}

/**
 * Classifies an import/export specifier against Mode 1's strict UI-free boundary.
 *
 * @param {string} specifier
 * @returns {{banned: false} | {banned: true; kind: 'ui-package' | 'studio-package' | 'asset-import' | 'jsx-module'; matched: string; reason: string}}
 */
export function classifyBannedImport(specifier) {
  if (typeof specifier !== 'string' || !specifier) {
    return {banned: false}
  }

  const clean = stripQueryAndHash(specifier)

  for (const ext of BANNED_ASSET_EXTENSIONS) {
    if (clean.endsWith(ext)) {
      return {
        banned: true,
        kind: 'asset-import',
        matched: ext,
        reason: `Stylesheet/asset import "${specifier}" is forbidden in strict validation modules.`,
      }
    }
  }

  for (const ext of BANNED_JSX_EXTENSIONS) {
    if (clean.endsWith(ext)) {
      return {
        banned: true,
        kind: 'jsx-module',
        matched: ext,
        reason: `JSX/TSX module "${specifier}" is forbidden inside the validation boundary. Keep UI components in the Studio schema file.`,
      }
    }
  }

  const matchedUi = matchesPackageSet(specifier, BANNED_UI_PACKAGES)
  if (matchedUi) {
    return {
      banned: true,
      kind: 'ui-package',
      matched: matchedUi,
      reason: `UI package "${specifier}" cannot be value-imported inside a strict validation module (use \`import type\` if only types are needed).`,
    }
  }

  const matchedStudio = matchesPackageSet(specifier, BANNED_STUDIO_PACKAGES)
  if (matchedStudio) {
    return {
      banned: true,
      kind: 'studio-package',
      matched: matchedStudio,
      reason: `Studio package "${specifier}" pulls in UI/React runtime graphs and cannot be value-imported in a strict validation module. Import from "@sanity/types" / "@repo/validation-extract/runtime" or use \`import type\`.`,
    }
  }

  return {banned: false}
}
