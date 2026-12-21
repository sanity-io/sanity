export const SAFE_PURE_GLOBALS = new Set<string>([
  'AbortController',
  'AbortSignal',
  'Array',
  'ArrayBuffer',
  'BigInt',
  'Boolean',
  'DataView',
  'Date',
  'Error',
  'EvalError',
  'Float32Array',
  'Float64Array',
  'Function',
  'Headers',
  'Infinity',
  'Int16Array',
  'Int32Array',
  'Int8Array',
  'Intl',
  'JSON',
  'Map',
  'Math',
  'NaN',
  'Number',
  'Object',
  'Promise',
  'Proxy',
  'RangeError',
  'ReferenceError',
  'Reflect',
  'RegExp',
  'Request',
  'Response',
  'Set',
  'String',
  'Symbol',
  'SyntaxError',
  'TextDecoder',
  'TextEncoder',
  'TypeError',
  'URIError',
  'URL',
  'URLSearchParams',
  'Uint16Array',
  'Uint32Array',
  'Uint8Array',
  'Uint8ClampedArray',
  'WeakMap',
  'WeakSet',
  'arguments',
  'atob',
  'btoa',
  'clearTimeout',
  'console',
  'crypto',
  'decodeURI',
  'decodeURIComponent',
  'encodeURI',
  'encodeURIComponent',
  'fetch',
  'isFinite',
  'isNaN',
  'parseFloat',
  'parseInt',
  'queueMicrotask',
  'setTimeout',
  'structuredClone',
  'undefined',
])

export const FORBIDDEN_DOM_GLOBALS = new Set<string>([
  'CustomEvent',
  'DOMParser',
  'Document',
  'Element',
  'Event',
  'HTMLElement',
  'IntersectionObserver',
  'MutationObserver',
  'Node',
  'ResizeObserver',
  'Window',
  'XMLHttpRequest',
  'alert',
  'cancelAnimationFrame',
  'confirm',
  'cookieStore',
  'document',
  'getComputedStyle',
  'history',
  'indexedDB',
  'localStorage',
  'location',
  'matchMedia',
  'navigator',
  'prompt',
  'requestAnimationFrame',
  'screen',
  'self',
  'sessionStorage',
  'window',
])

const FORBIDDEN_UI_EXACT_PACKAGES = new Set<string>([
  '@portabletext/editor',
  '@portabletext/react',
  '@sanity/icons',
  '@sanity/logos',
  '@sanity/ui',
  'framer-motion',
  'motion',
  'react',
  'react-dom',
  'react-is',
  'react-rx',
  'sanity',
  'styled-components',
  'ui5',
])

const FORBIDDEN_UI_PREFIXES = [
  '@emotion/',
  '@portabletext/plugin-',
  '@sanity/icons/',
  '@sanity/ui/',
  'react-dom/',
  'react/',
  'sanity/',
]

const FORBIDDEN_ASSET_EXT_RE =
  /\.(?:css|scss|sass|less|styl|svg|png|jpe?g|gif|webp|woff2?)(?:\?.*)?$/i

const KNOWN_PURE_PACKAGES = new Set<string>([
  '@portabletext/toolkit',
  '@portabletext/types',
  '@sanity/client',
  '@sanity/id-utils',
  '@sanity/schema',
  '@sanity/types',
  '@sanity/util',
  '@sanity/validation',
  'date-fns',
  'dequal',
  'groq',
  'lodash-es',
  'rxjs',
  'zod',
])

export const IMPURE_STUDIO_OR_HOOK_NAMES = new Set<string>([
  'currentUser',
  'getStudioCurrentUser',
  'useClient',
  'useColorScheme',
  'useCurrentUser',
  'useDocumentOperation',
  'useFormValue',
  'useSchema',
  'useToast',
  'useValidationStatus',
  'useWorkspace',
])

export const REACT_HOOK_NAME_RE = /^use[A-Z]/

export function isForbiddenUiSpecifier(specifier: string): boolean {
  if (FORBIDDEN_ASSET_EXT_RE.test(specifier)) {
    return true
  }
  if (FORBIDDEN_UI_EXACT_PACKAGES.has(specifier)) {
    return true
  }
  return FORBIDDEN_UI_PREFIXES.some((prefix) => specifier.startsWith(prefix))
}

export function isKnownPureSpecifier(specifier: string, extraPurePackages?: string[]): boolean {
  if (KNOWN_PURE_PACKAGES.has(specifier)) {
    return true
  }
  for (const pkg of KNOWN_PURE_PACKAGES) {
    if (specifier.startsWith(`${pkg}/`)) {
      return true
    }
  }
  if (extraPurePackages) {
    for (const pkg of extraPurePackages) {
      if (specifier === pkg || specifier.startsWith(`${pkg}/`)) {
        return true
      }
    }
  }
  return false
}

export function computeLineColumn(source: string, offset: number): {line: number; column: number} {
  let line = 1
  let lastNewline = -1
  const bounded = Math.min(Math.max(0, offset), source.length)
  for (let i = 0; i < bounded; i++) {
    if (source.charCodeAt(i) === 10) {
      line++
      lastNewline = i
    }
  }
  return {line, column: bounded - lastNewline}
}
