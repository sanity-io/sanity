import path from 'node:path'

import MagicString from 'magic-string'
import {type ESTree, parseSync, Visitor} from 'rolldown/utils'

import {type ExtractionDiagnostic} from './types'

const SCHEMA_BUILDER_CALLEES = new Set([
  'defineType',
  'defineField',
  'defineArrayMember',
  'defineVideoField',
  'defineSingleton',
])

const CONFIG_BUILDER_CALLEES = new Set(['defineConfig', 'definePlugin'])

const SCHEMA_ARRAY_CONTAINER_KEYS = new Set([
  'fields',
  'of',
  'to',
  'types',
  'annotations',
  'decorators',
  'styles',
  'lists',
])

const STRIP_SCHEMA_KEYS = new Set([
  'components',
  'component',
  'blockEditor',
  'icon',
  'renderMembers',
  'initialValue',
  'orderings',
  'groups',
  'fieldsets',
  'group',
  'fieldset',
  'readOnly',
  'placeholder',
  'rows',
  'i18nTitleKey',
  'liveEdit',
  '__experimental_search',
  '__experimental_omnisearch_visibility',
  '__experimental_formPreviewTitle',
])

const KEEP_CONFIG_KEYS = new Set(['name', 'plugins', 'schema', 'projectId', 'dataset', 'basePath'])
const KEEP_CONFIG_SCHEMA_KEYS = new Set(['types'])

const STRIP_OPTIONS_KEYS = new Set([
  'sources',
  'insertMenu',
  'source',
  'slugify',
  'filter',
  'filterParams',
  'views',
  'search',
  'aiAssist',
  'editModal',
  'collapsible',
  'collapsed',
  'columns',
  'modal',
  'hotspot',
  'crop',
  'storeOriginalFilename',
])

const STRIP_PREVIEW_KEYS = new Set(['prepare', 'component'])
const STRIP_OPTION_LIST_ITEM_KEYS = new Set(['icon', 'component'])

const SANITY_BUILTIN_TYPES = new Set([
  'array',
  'block',
  'boolean',
  'crossDatasetReference',
  'date',
  'datetime',
  'document',
  'email',
  'file',
  'geopoint',
  'globalDocumentReference',
  'image',
  'number',
  'object',
  'reference',
  'sanity.assetSource',
  'sanity.fileAsset',
  'sanity.imageAsset',
  'sanity.imageCrop',
  'sanity.imageHotspot',
  'sanity.video',
  'slug',
  'span',
  'string',
  'text',
  'url',
])

const BROWSER_GLOBALS = new Set([
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'navigator',
  'HTMLElement',
  'Element',
  'Node',
  'alert',
  'confirm',
  'prompt',
  'matchMedia',
  'ResizeObserver',
  'IntersectionObserver',
  'MutationObserver',
])

type ObjectClassification =
  | 'none'
  | 'config'
  | 'configSchema'
  | 'schema'
  | 'crossRefSchema'
  | 'options'
  | 'optionsListItem'
  | 'marks'
  | 'preview'

interface EditRange {
  start: number
  end: number
  replacement: string
}

export interface PruneResult {
  code: string
  changed: boolean
  prunedPropertiesCount: number
  prunedImportsCount: number
  preLoweringDiagnostics: ExtractionDiagnostic[]
}

function getParserLang(filename: string): 'ts' | 'tsx' | 'js' | 'jsx' {
  const clean = filename.split('?', 1)[0] ?? filename
  const ext = path.extname(clean).toLowerCase()
  switch (ext) {
    case '.tsx':
      return 'tsx'
    case '.ts':
    case '.mts':
    case '.cts':
      return 'ts'
    case '.jsx':
      return 'jsx'
    default:
      return 'js'
  }
}

function getPropertyKeyName(prop: {key: ESTree.PropertyKey; computed: boolean}): string | null {
  if (prop.computed) return null
  if (prop.key.type === 'Identifier') return prop.key.name
  if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') return prop.key.value
  return null
}

function getCalleeName(callee: ESTree.Expression): string | null {
  if (callee.type === 'Identifier') return callee.name
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name
  }
  return null
}

type TransparentWrapper =
  | ESTree.TSAsExpression
  | ESTree.TSSatisfiesExpression
  | ESTree.TSTypeAssertion
  | ESTree.ParenthesizedExpression

function isTransparentWrapper(node: ESTree.Node): node is TransparentWrapper {
  return (
    node.type === 'TSAsExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSTypeAssertion' ||
    node.type === 'ParenthesizedExpression'
  )
}

function getEffectiveParent(ancestors: ESTree.Node[]): {
  parent: ESTree.Node | undefined
  index: number
} {
  let idx = ancestors.length - 1
  while (idx >= 0) {
    const candidate = ancestors[idx]
    if (!candidate || !isTransparentWrapper(candidate)) {
      return {parent: candidate, index: idx}
    }
    idx -= 1
  }
  return {parent: undefined, index: -1}
}

function isSimpleStringExpression(
  node: ESTree.Expression | ESTree.PrivateIdentifier | undefined,
): boolean {
  if (!node) return false
  if (node.type === 'Literal') return typeof node.value === 'string'
  if (node.type === 'TemplateLiteral') return node.expressions.length === 0
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return isSimpleStringExpression(node.left) && isSimpleStringExpression(node.right)
  }
  return false
}

function getObjectTypeLiteral(node: ESTree.ObjectExpression): string | null {
  for (const prop of node.properties) {
    if (prop.type !== 'Property') continue
    if (getPropertyKeyName(prop) !== 'type') continue
    if (prop.value.type === 'Literal' && typeof prop.value.value === 'string') {
      return prop.value.value
    }
  }
  return null
}

function isUnwrappedSchemaObject(node: ESTree.ObjectExpression): boolean {
  let hasType = false
  let typeLiteral: string | null = null
  let hasPrimarySchemaMarker = false
  let hasSecondarySchemaMarker = false

  for (const prop of node.properties) {
    if (prop.type !== 'Property') continue
    const key = getPropertyKeyName(prop)
    if (!key) continue
    if (key === 'type') {
      hasType = true
      if (prop.value.type === 'Literal' && typeof prop.value.value === 'string') {
        typeLiteral = prop.value.value
      }
    } else if (
      key === 'name' ||
      key === 'fields' ||
      key === 'of' ||
      key === 'to' ||
      key === 'validation' ||
      key === 'renderMembers'
    ) {
      hasPrimarySchemaMarker = true
    } else if (
      key === 'components' ||
      key === 'preview' ||
      key === 'icon' ||
      key === 'initialValue'
    ) {
      hasSecondarySchemaMarker = true
    }
  }

  if (!hasType) return false
  if (hasPrimarySchemaMarker) return true
  if (typeLiteral && SANITY_BUILTIN_TYPES.has(typeLiteral) && hasSecondarySchemaMarker) {
    return true
  }
  return false
}

/**
 * Find the next comma immediately after `start` (skipping whitespace and comments)
 * before `limit`. Returns `-1` if no comma is present before `limit`.
 */
function findCommaAfter(code: string, start: number, limit: number): number {
  let i = start
  while (i < limit) {
    const ch = code[i]
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1
      continue
    }
    if (ch === '/' && code[i + 1] === '/') {
      i += 2
      while (i < limit && code[i] !== '\n') i += 1
      continue
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2
      while (i + 1 < limit && !(code[i] === '*' && code[i + 1] === '/')) i += 1
      i += 2
      continue
    }
    if (ch === ',') return i
    return -1
  }
  return -1
}

function collectPropertyRemovalEdits(
  code: string,
  obj: ESTree.ObjectExpression,
  shouldRemove: (prop: ESTree.ObjectProperty | ESTree.ObjectMethodProperty) => boolean,
): {edits: EditRange[]; removedCount: number} {
  const props = obj.properties
  const removeFlags = props.map((item) => item.type === 'Property' && shouldRemove(item))
  const removedCount = removeFlags.filter(Boolean).length
  if (removedCount === 0) return {edits: [], removedCount: 0}

  const keptIndices: number[] = []
  for (let i = 0; i < props.length; i += 1) {
    if (!removeFlags[i]) keptIndices.push(i)
  }

  if (keptIndices.length === 0) {
    return {
      edits: [{start: obj.start + 1, end: obj.end - 1, replacement: ''}],
      removedCount,
    }
  }

  const edits: EditRange[] = []
  const lastKeptIndex = keptIndices[keptIndices.length - 1] ?? -1

  let i = 0
  while (i < props.length) {
    if (!removeFlags[i]) {
      i += 1
      continue
    }

    const prop = props[i]
    if (!prop) break
    const nextItem = props[i + 1]
    const nextLimit = nextItem ? nextItem.start : obj.end - 1
    const commaIdx = findCommaAfter(code, prop.end, nextLimit)

    if (commaIdx !== -1) {
      edits.push({start: prop.start, end: commaIdx + 1, replacement: ''})
      i += 1
      continue
    }

    // Reached the tail with no trailing comma; delete from end of last kept entry to end of last removed entry.
    const lastProp = props[props.length - 1]
    const anchor = props[lastKeptIndex]
    if (anchor && lastProp) {
      edits.push({start: anchor.end, end: lastProp.end, replacement: ''})
    }
    break
  }

  return {edits, removedCount}
}

function applyDisjointEdits(code: string, rawEdits: EditRange[]): string {
  if (rawEdits.length === 0) return code

  // Sort widest-first, earliest-start-first so nested child edits inside already-removed blocks drop cleanly.
  const sorted = [...rawEdits].toSorted((a, b) => a.start - b.start || b.end - a.end)
  const disjoint: EditRange[] = []
  let activeEnd = -1

  for (const edit of sorted) {
    if (edit.end <= edit.start && edit.replacement === '') continue
    if (edit.start < activeEnd) {
      // Nested or overlapping edit inside an outer removal; skip.
      continue
    }
    disjoint.push(edit)
    activeEnd = edit.end
  }

  if (disjoint.length === 0) return code

  const ms = new MagicString(code)
  for (const edit of disjoint) {
    if (edit.replacement === '') {
      ms.remove(edit.start, edit.end)
    } else {
      ms.overwrite(edit.start, edit.end, edit.replacement)
    }
  }
  return ms.toString()
}

function pruneUnusedImportBindings(
  filename: string,
  code: string,
): {
  code: string
  prunedImportsCount: number
} {
  const lang = getParserLang(filename)
  const parsed = parseSync(filename, code, {lang})
  if (parsed.errors.length > 0) {
    return {code, prunedImportsCount: 0}
  }

  interface ImportEntry {
    decl: ESTree.ImportDeclaration
    specifiers: Array<{
      node: ESTree.ImportSpecifier | ESTree.ImportDefaultSpecifier | ESTree.ImportNamespaceSpecifier
      localName: string
    }>
  }

  const imports: ImportEntry[] = []
  const usedIdentifiers = new Set<string>()
  let inImportDeclaration = false
  const stack: ESTree.Node[] = []

  const visitor = new Visitor({
    'ImportDeclaration'(node) {
      inImportDeclaration = true
      const specs: ImportEntry['specifiers'] = []
      for (const spec of node.specifiers) {
        specs.push({node: spec, localName: spec.local.name})
      }
      imports.push({decl: node, specifiers: specs})
    },
    'ImportDeclaration:exit'() {
      inImportDeclaration = false
    },
    'Property'(node) {
      stack.push(node)
    },
    'Property:exit'() {
      stack.pop()
    },
    'MemberExpression'(node) {
      stack.push(node)
    },
    'MemberExpression:exit'() {
      stack.pop()
    },
    'MethodDefinition'(node) {
      stack.push(node)
    },
    'MethodDefinition:exit'() {
      stack.pop()
    },
    'PropertyDefinition'(node) {
      stack.push(node)
    },
    'PropertyDefinition:exit'() {
      stack.pop()
    },
    'ExportSpecifier'(node) {
      stack.push(node)
    },
    'ExportSpecifier:exit'() {
      stack.pop()
    },
    'TSPropertySignature'(node) {
      stack.push(node)
    },
    'TSPropertySignature:exit'() {
      stack.pop()
    },
    'TSMethodSignature'(node) {
      stack.push(node)
    },
    'TSMethodSignature:exit'() {
      stack.pop()
    },
    'TSQualifiedName'(node) {
      stack.push(node)
    },
    'TSQualifiedName:exit'() {
      stack.pop()
    },
    'Identifier'(node) {
      if (inImportDeclaration) return
      const parent = stack[stack.length - 1]
      if (parent) {
        if (
          parent.type === 'Property' &&
          !parent.computed &&
          !parent.shorthand &&
          parent.key === node
        ) {
          return
        }
        if (parent.type === 'MemberExpression' && !parent.computed && parent.property === node) {
          return
        }
        if (
          (parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') &&
          !parent.computed &&
          parent.key === node
        ) {
          return
        }
        if (
          parent.type === 'ExportSpecifier' &&
          parent.exported === node &&
          parent.local !== node
        ) {
          return
        }
        if (
          (parent.type === 'TSPropertySignature' || parent.type === 'TSMethodSignature') &&
          !parent.computed &&
          parent.key === node
        ) {
          return
        }
        if (parent.type === 'TSQualifiedName' && parent.right === node) {
          return
        }
      }
      usedIdentifiers.add(node.name)
    },
    'JSXIdentifier'(node) {
      if (inImportDeclaration) return
      usedIdentifiers.add(node.name)
    },
  })

  visitor.visit(parsed.program)

  const edits: EditRange[] = []
  let prunedImportsCount = 0

  for (const entry of imports) {
    // Keep bare side-effect imports (import './styles.css'); Rolldown moduleSideEffects handles them.
    if (entry.specifiers.length === 0) continue

    const unused = entry.specifiers.filter((spec) => !usedIdentifiers.has(spec.localName))
    if (unused.length === 0) continue

    if (unused.length === entry.specifiers.length) {
      // Remove entire ImportDeclaration (and trailing newline if present)
      let end = entry.decl.end
      if (code[end] === '\r') end += 1
      if (code[end] === '\n') end += 1
      edits.push({start: entry.decl.start, end, replacement: ''})
      prunedImportsCount += 1
      continue
    }

    // Remove unused named/default specifiers while preserving remaining ones.
    const defaultSpec = entry.specifiers.find((s) => s.node.type === 'ImportDefaultSpecifier')
    const namedSpecs = entry.specifiers.filter((s) => s.node.type === 'ImportSpecifier')
    const unusedDefault = defaultSpec && !usedIdentifiers.has(defaultSpec.localName)
    const keptNamed = namedSpecs.filter((s) => usedIdentifiers.has(s.localName))

    if (unusedDefault && defaultSpec) {
      if (keptNamed.length === 0) {
        let end = entry.decl.end
        if (code[end] === '\r') end += 1
        if (code[end] === '\n') end += 1
        edits.push({start: entry.decl.start, end, replacement: ''})
        prunedImportsCount += 1
        continue
      }
      const firstNamed = namedSpecs[0]
      if (firstNamed) {
        const commaIdx = findCommaAfter(code, defaultSpec.node.end, firstNamed.node.start)
        if (commaIdx !== -1) {
          edits.push({start: defaultSpec.node.start, end: commaIdx + 1, replacement: ''})
          prunedImportsCount += 1
        }
      }
    }

    if (keptNamed.length === 0 && namedSpecs.length > 0 && defaultSpec && !unusedDefault) {
      const openBrace = code.indexOf('{', defaultSpec.node.end)
      const closeBrace = code.indexOf('}', openBrace)
      const commaIdx = findCommaAfter(code, defaultSpec.node.end, openBrace)
      if (commaIdx !== -1 && closeBrace !== -1) {
        edits.push({start: commaIdx, end: closeBrace + 1, replacement: ''})
        prunedImportsCount += namedSpecs.length
      }
      continue
    }

    for (let i = 0; i < namedSpecs.length; i += 1) {
      const spec = namedSpecs[i]
      if (!spec || usedIdentifiers.has(spec.localName)) continue
      const next = namedSpecs[i + 1]
      const limit = next ? next.node.start : entry.decl.end
      const commaIdx = findCommaAfter(code, spec.node.end, limit)
      if (commaIdx !== -1) {
        edits.push({start: spec.node.start, end: commaIdx + 1, replacement: ''})
      } else if (i > 0) {
        const prevKept = namedSpecs
          .slice(0, i)
          .reverse()
          .find((candidate) => usedIdentifiers.has(candidate.localName))
        if (prevKept) {
          edits.push({start: prevKept.node.end, end: spec.node.end, replacement: ''})
        }
      }
      prunedImportsCount += 1
    }
  }

  const nextCode = applyDisjointEdits(code, edits)
  return {code: nextCode, prunedImportsCount}
}

export function pruneColocatedSchemaAst(filename: string, code: string): PruneResult {
  const lang = getParserLang(filename)
  const parsed = parseSync(filename, code, {lang})
  const preLoweringDiagnostics: ExtractionDiagnostic[] = []

  if (parsed.errors.length > 0) {
    preLoweringDiagnostics.push({
      code: 'UNRESOLVED_SCHEMA_OR_PARSE',
      severity: 'error',
      message: `Failed to parse ${filename}: ${parsed.errors[0]?.message ?? 'unknown syntax error'}`,
      file: filename,
    })
    return {
      code,
      changed: false,
      prunedPropertiesCount: 0,
      prunedImportsCount: 0,
      preLoweringDiagnostics,
    }
  }

  const ancestors: ESTree.Node[] = []
  const objectClassifications = new WeakMap<ESTree.ObjectExpression, ObjectClassification>()
  const edits: EditRange[] = []
  let prunedPropertiesCount = 0
  let validationOrHiddenDepth = 0

  function classifyObject(node: ESTree.ObjectExpression): ObjectClassification {
    if (validationOrHiddenDepth > 0) return 'none'

    const {parent, index} = getEffectiveParent(ancestors)
    if (!parent) {
      return isUnwrappedSchemaObject(node) ? 'schema' : 'none'
    }

    if (
      parent.type === 'CallExpression' &&
      parent.arguments[0] &&
      isNodeMatch(parent.arguments[0], node)
    ) {
      const callee = getCalleeName(parent.callee)
      if (callee && CONFIG_BUILDER_CALLEES.has(callee)) return 'config'
      if (callee && SCHEMA_BUILDER_CALLEES.has(callee)) {
        const typeLit = getObjectTypeLiteral(node)
        return typeLit === 'crossDatasetReference' || typeLit === 'globalDocumentReference'
          ? 'crossRefSchema'
          : 'schema'
      }
    }

    // defineConfig([...workspaces]) or definePlugin(() => ({ ... }))
    if (parent.type === 'ArrayExpression') {
      const arrParentInfo = getEffectiveParent(ancestors.slice(0, index))
      if (
        arrParentInfo.parent?.type === 'CallExpression' &&
        getCalleeName(arrParentInfo.parent.callee) === 'defineConfig'
      ) {
        return 'config'
      }
      if (arrParentInfo.parent?.type === 'Property') {
        const propKey = getPropertyKeyName(arrParentInfo.parent)
        const ownerInfo = getEffectiveParent(ancestors.slice(0, arrParentInfo.index))
        const ownerClass =
          ownerInfo.parent?.type === 'ObjectExpression'
            ? (objectClassifications.get(ownerInfo.parent) ?? 'none')
            : 'none'
        if (propKey === 'list' && ownerClass === 'options') {
          return 'optionsListItem'
        }
        if (propKey && SCHEMA_ARRAY_CONTAINER_KEYS.has(propKey)) {
          if (ownerClass === 'crossRefSchema' && propKey === 'to') {
            return 'crossRefSchema'
          }
          if (
            ownerClass === 'schema' ||
            ownerClass === 'crossRefSchema' ||
            ownerClass === 'configSchema' ||
            ownerClass === 'config' ||
            ownerClass === 'marks'
          ) {
            const typeLit = getObjectTypeLiteral(node)
            return typeLit === 'crossDatasetReference' || typeLit === 'globalDocumentReference'
              ? 'crossRefSchema'
              : 'schema'
          }
        }
      }
    }

    // definePlugin((opts) => ({ ... })) direct arrow/return expression
    if (
      (parent.type === 'ArrowFunctionExpression' || parent.type === 'ReturnStatement') &&
      ancestors.some(
        (anc) => anc.type === 'CallExpression' && getCalleeName(anc.callee) === 'definePlugin',
      )
    ) {
      // Only classify when it's the direct return of the definePlugin factory callback.
      for (let i = index - 1; i >= 0; i -= 1) {
        const anc = ancestors[i]
        if (!anc) continue
        if (anc.type === 'FunctionExpression' || anc.type === 'ArrowFunctionExpression') {
          const fnParent = getEffectiveParent(ancestors.slice(0, i))
          if (
            fnParent.parent?.type === 'CallExpression' &&
            getCalleeName(fnParent.parent.callee) === 'definePlugin'
          ) {
            return 'config'
          }
          break
        }
      }
    }

    if (parent.type === 'Property') {
      const propKey = getPropertyKeyName(parent)
      const ownerInfo = getEffectiveParent(ancestors.slice(0, index))
      const ownerClass =
        ownerInfo.parent?.type === 'ObjectExpression'
          ? (objectClassifications.get(ownerInfo.parent) ?? 'none')
          : 'none'

      if (propKey === 'schema' && ownerClass === 'config') return 'configSchema'
      if (propKey === 'options' && (ownerClass === 'schema' || ownerClass === 'crossRefSchema')) {
        return 'options'
      }
      if (propKey === 'marks' && (ownerClass === 'schema' || ownerClass === 'crossRefSchema')) {
        return 'marks'
      }
      if (propKey === 'preview' && ownerClass === 'crossRefSchema') {
        return 'preview'
      }
      if (propKey === 'to' && (ownerClass === 'schema' || ownerClass === 'crossRefSchema')) {
        return ownerClass === 'crossRefSchema' ? 'crossRefSchema' : 'schema'
      }
    }

    if (isUnwrappedSchemaObject(node)) {
      const typeLit = getObjectTypeLiteral(node)
      return typeLit === 'crossDatasetReference' || typeLit === 'globalDocumentReference'
        ? 'crossRefSchema'
        : 'schema'
    }

    return 'none'
  }

  function isNodeMatch(wrapperOrExpr: ESTree.Node, target: ESTree.ObjectExpression): boolean {
    let curr: ESTree.Node = wrapperOrExpr
    while (isTransparentWrapper(curr)) {
      curr = curr.expression
    }
    return curr === target
  }

  function pushAncestor(node: ESTree.Node): void {
    ancestors.push(node)
  }

  function popAncestor(): void {
    ancestors.pop()
  }

  let reportedJsxInCurrentProp = false

  const visitor = new Visitor({
    'CallExpression': pushAncestor,
    'CallExpression:exit': popAncestor,
    'ArrayExpression': pushAncestor,
    'ArrayExpression:exit': popAncestor,
    'ArrowFunctionExpression': pushAncestor,
    'ArrowFunctionExpression:exit': popAncestor,
    'FunctionExpression': pushAncestor,
    'FunctionExpression:exit': popAncestor,
    'ReturnStatement': pushAncestor,
    'ReturnStatement:exit': popAncestor,
    'TSAsExpression': pushAncestor,
    'TSAsExpression:exit': popAncestor,
    'TSSatisfiesExpression': pushAncestor,
    'TSSatisfiesExpression:exit': popAncestor,
    'TSTypeAssertion': pushAncestor,
    'TSTypeAssertion:exit': popAncestor,
    'ParenthesizedExpression': pushAncestor,
    'ParenthesizedExpression:exit': popAncestor,

    'Property'(node) {
      ancestors.push(node)
      const key = getPropertyKeyName(node)
      const ownerInfo = getEffectiveParent(ancestors.slice(0, -1))
      const ownerClass =
        ownerInfo.parent?.type === 'ObjectExpression'
          ? (objectClassifications.get(ownerInfo.parent) ?? 'none')
          : 'none'
      if (
        (key === 'validation' || key === 'hidden') &&
        (ownerClass === 'schema' || ownerClass === 'crossRefSchema')
      ) {
        validationOrHiddenDepth += 1
        reportedJsxInCurrentProp = false
      }
    },
    'Property:exit'(node) {
      const key = getPropertyKeyName(node)
      const ownerInfo = getEffectiveParent(ancestors.slice(0, -1))
      const ownerClass =
        ownerInfo.parent?.type === 'ObjectExpression'
          ? (objectClassifications.get(ownerInfo.parent) ?? 'none')
          : 'none'
      if (
        (key === 'validation' || key === 'hidden') &&
        (ownerClass === 'schema' || ownerClass === 'crossRefSchema')
      ) {
        validationOrHiddenDepth -= 1
        reportedJsxInCurrentProp = false
      }
      ancestors.pop()
    },

    'JSXElement'() {
      if (validationOrHiddenDepth > 0 && !reportedJsxInCurrentProp) {
        reportedJsxInCurrentProp = true
        preLoweringDiagnostics.push({
          code: 'VALIDATION_CONTAINS_JSX',
          severity: 'error',
          message: 'Validation or hidden callback directly constructs a JSX element.',
          file: filename,
        })
      }
    },
    'JSXFragment'() {
      if (validationOrHiddenDepth > 0 && !reportedJsxInCurrentProp) {
        reportedJsxInCurrentProp = true
        preLoweringDiagnostics.push({
          code: 'VALIDATION_CONTAINS_JSX',
          severity: 'error',
          message: 'Validation or hidden callback directly constructs a JSX fragment.',
          file: filename,
        })
      }
    },

    'ObjectExpression'(node) {
      const classification = classifyObject(node)
      objectClassifications.set(node, classification)
      ancestors.push(node)

      if (classification === 'none' || classification === 'marks') return

      let shouldRemove: (prop: ESTree.ObjectProperty | ESTree.ObjectMethodProperty) => boolean
      switch (classification) {
        case 'config':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            return k !== null && !KEEP_CONFIG_KEYS.has(k)
          }
          break
        case 'configSchema':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            return k !== null && !KEEP_CONFIG_SCHEMA_KEYS.has(k)
          }
          break
        case 'schema':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            if (!k) return false
            if (k === 'preview') return true
            if (k === 'description') return !isSimpleStringExpression(prop.value)
            return STRIP_SCHEMA_KEYS.has(k)
          }
          break
        case 'crossRefSchema':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            if (!k) return false
            if (k === 'preview') return false
            if (k === 'description') return !isSimpleStringExpression(prop.value)
            return STRIP_SCHEMA_KEYS.has(k)
          }
          break
        case 'options':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            return k !== null && STRIP_OPTIONS_KEYS.has(k)
          }
          break
        case 'optionsListItem':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            return k !== null && STRIP_OPTION_LIST_ITEM_KEYS.has(k)
          }
          break
        case 'preview':
          shouldRemove = (prop) => {
            const k = getPropertyKeyName(prop)
            return k !== null && STRIP_PREVIEW_KEYS.has(k)
          }
          break
      }

      const res = collectPropertyRemovalEdits(code, node, shouldRemove)
      prunedPropertiesCount += res.removedCount
      edits.push(...res.edits)
    },
    'ObjectExpression:exit'() {
      ancestors.pop()
    },
  })

  visitor.visit(parsed.program)

  const prunedCode = applyDisjointEdits(code, edits)
  const importRes = pruneUnusedImportBindings(filename, prunedCode)

  return {
    code: importRes.code,
    changed: edits.length > 0 || importRes.prunedImportsCount > 0,
    prunedPropertiesCount,
    prunedImportsCount: importRes.prunedImportsCount,
    preLoweringDiagnostics,
  }
}

/**
 * Audit a post-treeshaken JS module (`RenderedModule.code`) for unsupported constructs
 * that survived into the validation bundle (`currentUser`, unguarded browser globals, JSX).
 */
export function auditRetainedModuleCode(filename: string, code: string): ExtractionDiagnostic[] {
  const parsed = parseSync(filename, code, {lang: 'js'})
  if (parsed.errors.length > 0) return []

  const diagnostics: ExtractionDiagnostic[] = []
  const seen = new Set<string>()
  const ancestors: ESTree.Node[] = []
  const scopeStack: Array<Set<string>> = [new Set<string>()]

  function currentScope(): Set<string> {
    return scopeStack[scopeStack.length - 1] ?? scopeStack[0]!
  }

  function isLocallyBound(name: string): boolean {
    for (let i = scopeStack.length - 1; i >= 0; i -= 1) {
      if (scopeStack[i]?.has(name)) return true
    }
    return false
  }

  function addDiagnostic(diag: ExtractionDiagnostic): void {
    const key = `${diag.code}:${diag.file}:${diag.detail ?? ''}`
    if (seen.has(key)) return
    seen.add(key)
    diagnostics.push(diag)
  }

  function isTypeofGuarded(identNode: ESTree.Node): boolean {
    const parent = ancestors[ancestors.length - 1]
    if (
      parent?.type === 'UnaryExpression' &&
      parent.operator === 'typeof' &&
      parent.argument === identNode
    ) {
      return true
    }
    if (
      parent?.type === 'MemberExpression' &&
      parent.object.type === 'Identifier' &&
      parent.object.name === 'globalThis'
    ) {
      const grandParent = ancestors[ancestors.length - 2]
      if (grandParent?.type === 'UnaryExpression' && grandParent.operator === 'typeof') {
        return true
      }
    }
    return false
  }

  function collectBindingNames(pattern: ESTree.Node | null | undefined, target: Set<string>): void {
    if (!pattern) return
    switch (pattern.type) {
      case 'Identifier':
        target.add(pattern.name)
        break
      case 'ObjectPattern':
        for (const p of pattern.properties) {
          if (p.type === 'Property') collectBindingNames(p.value, target)
          else if (p.type === 'RestElement') collectBindingNames(p.argument, target)
        }
        break
      case 'ArrayPattern':
        for (const el of pattern.elements) {
          if (el) collectBindingNames(el, target)
        }
        break
      case 'AssignmentPattern':
        collectBindingNames(pattern.left, target)
        break
      case 'RestElement':
        collectBindingNames(pattern.argument, target)
        break
    }
  }

  const visitor = new Visitor({
    'VariableDeclarator'(node) {
      collectBindingNames(node.id, currentScope())
    },
    'ImportSpecifier'(node) {
      currentScope().add(node.local.name)
    },
    'ImportDefaultSpecifier'(node) {
      currentScope().add(node.local.name)
    },
    'ImportNamespaceSpecifier'(node) {
      currentScope().add(node.local.name)
    },
    'FunctionDeclaration'(node) {
      if (node.id) currentScope().add(node.id.name)
      const fnScope = new Set<string>()
      for (const param of node.params) collectBindingNames(param, fnScope)
      scopeStack.push(fnScope)
    },
    'FunctionDeclaration:exit'() {
      scopeStack.pop()
    },
    'FunctionExpression'(node) {
      const fnScope = new Set<string>()
      if (node.id) fnScope.add(node.id.name)
      for (const param of node.params) collectBindingNames(param, fnScope)
      scopeStack.push(fnScope)
    },
    'FunctionExpression:exit'() {
      scopeStack.pop()
    },
    'ArrowFunctionExpression'(node) {
      const fnScope = new Set<string>()
      for (const param of node.params) collectBindingNames(param, fnScope)
      scopeStack.push(fnScope)
    },
    'ArrowFunctionExpression:exit'() {
      scopeStack.pop()
    },
    'CatchClause'(node) {
      const catchScope = new Set<string>()
      if (node.param) collectBindingNames(node.param, catchScope)
      scopeStack.push(catchScope)
    },
    'CatchClause:exit'() {
      scopeStack.pop()
    },
    'BlockStatement'() {
      scopeStack.push(new Set<string>())
    },
    'BlockStatement:exit'() {
      scopeStack.pop()
    },
    'ForStatement'() {
      scopeStack.push(new Set<string>())
    },
    'ForStatement:exit'() {
      scopeStack.pop()
    },
    'ForInStatement'() {
      scopeStack.push(new Set<string>())
    },
    'ForInStatement:exit'() {
      scopeStack.pop()
    },
    'ForOfStatement'() {
      scopeStack.push(new Set<string>())
    },
    'ForOfStatement:exit'() {
      scopeStack.pop()
    },
    'SwitchStatement'() {
      scopeStack.push(new Set<string>())
    },
    'SwitchStatement:exit'() {
      scopeStack.pop()
    },
    'UnaryExpression'(node) {
      ancestors.push(node)
    },
    'UnaryExpression:exit'() {
      ancestors.pop()
    },
    'MemberExpression'(node) {
      ancestors.push(node)
      if (
        !node.computed &&
        node.object.type === 'Identifier' &&
        node.object.name === 'globalThis' &&
        !isLocallyBound('globalThis') &&
        node.property.type === 'Identifier' &&
        BROWSER_GLOBALS.has(node.property.name)
      ) {
        const grandParent = ancestors[ancestors.length - 2]
        const guarded = grandParent?.type === 'UnaryExpression' && grandParent.operator === 'typeof'
        if (!guarded) {
          addDiagnostic({
            code: 'BROWSER_GLOBAL_IN_VALIDATION',
            severity: 'error',
            message: `Unguarded browser/DOM global "${node.property.name}" survived into headless validation bundle.`,
            file: filename,
            detail: `globalThis.${node.property.name}`,
          })
        }
      }
      if (
        !node.computed &&
        node.property.type === 'Identifier' &&
        node.property.name === 'currentUser'
      ) {
        addDiagnostic({
          code: 'UNSUPPORTED_CURRENT_USER',
          severity: 'error',
          message:
            'Server-side validation does not support `currentUser` in validation or hidden callbacks (validation runs role-agnostically; use ACL for role permissions).',
          file: filename,
          detail: code.slice(node.start, Math.min(node.end, node.start + 60)),
        })
      }
    },
    'MemberExpression:exit'() {
      ancestors.pop()
    },
    'Property'(node) {
      ancestors.push(node)
    },
    'Property:exit'() {
      ancestors.pop()
    },
    'ObjectPattern'(node) {
      ancestors.push(node)
      for (const prop of node.properties) {
        if (
          prop.type === 'Property' &&
          !prop.computed &&
          prop.key.type === 'Identifier' &&
          prop.key.name === 'currentUser'
        ) {
          addDiagnostic({
            code: 'UNSUPPORTED_CURRENT_USER',
            severity: 'error',
            message:
              'Server-side validation does not support destructuring `currentUser` in validation or hidden callbacks.',
            file: filename,
            detail: '{ currentUser }',
          })
        }
      }
    },
    'ObjectPattern:exit'() {
      ancestors.pop()
    },
    'Identifier'(node) {
      if (!BROWSER_GLOBALS.has(node.name)) return
      if (isLocallyBound(node.name)) return

      const parent = ancestors[ancestors.length - 1]
      if (parent) {
        if (
          parent.type === 'Property' &&
          !parent.computed &&
          !parent.shorthand &&
          parent.key === node
        ) {
          return
        }
        if (parent.type === 'MemberExpression' && !parent.computed && parent.property === node) {
          return
        }
      }

      if (isTypeofGuarded(node)) return

      addDiagnostic({
        code: 'BROWSER_GLOBAL_IN_VALIDATION',
        severity: 'error',
        message: `Unguarded browser/DOM global "${node.name}" survived into headless validation bundle.`,
        file: filename,
        detail: node.name,
      })
    },
  })

  visitor.visit(parsed.program)
  return diagnostics
}
