import {type Node} from 'oxc-parser'

import {type ReadImportedModule} from './changedBindings'
import {getChildNodes, getMemberName, isFunctionNode} from './moduleEvaluation'
import {
  analyzeModuleScope,
  collectSubtreeReferences,
  getExportName,
  getStaticPropertyName,
  getStaticStringKey,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'

interface Mention {
  node: Node
  analysis: ModuleScopeAnalysis
}

const TYPE_ONLY_NODES = new Set<string>([
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
  'TSTypeAnnotation',
  'TSTypeParameterDeclaration',
  'TSTypeParameterInstantiation',
])

/** Context properties that hold content, whose fields may be called anything. */
const CONTENT_PROPERTIES = new Set(['document', 'parent'])

/**
 * Finds a read of anything called `currentUser` in `root` or in the code it refers to, also in
 * other source modules. It does not ask where the value comes from, so that it still finds reads
 * the context tracking lost. Only fields of the validated value and document are left out.
 */
export function findCurrentUserMention(
  root: Node,
  rootAnalysis: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
): Mention | null {
  const analyses = new Map([[rootAnalysis.filePath, rootAnalysis]])
  const visited = new Map<Node, Set<string>>()
  const visitedExports = new Set<string>()

  function searchExport(
    fromFile: string,
    specifier: string,
    name: string,
    contentArguments: number[],
  ): Mention | null {
    const file = readImportedModule?.(fromFile, specifier)
    const visitKey = `${file?.file}#${name}#${contentArguments.join()}`
    if (!file || visitedExports.has(visitKey)) return null
    visitedExports.add(visitKey)
    const analysis = analyses.get(file.file) ?? analyzeModuleScope(file.file, file.content)
    analyses.set(file.file, analysis)

    for (const decl of analysis.declarations) {
      if (name !== '*' && !decl.exportNames.includes(name)) continue
      if (name === '*' && decl.exportNames.length === 0) continue
      const found = search(decl.innerNode, analysis, contentArguments)
      if (found) return found
    }
    for (const stmt of analysis.program.body) {
      let found: Mention | null = null
      if (stmt.type === 'ExportDefaultDeclaration' && (name === 'default' || name === '*')) {
        found = search(stmt.declaration, analysis, contentArguments)
      } else if (stmt.type === 'ExportAllDeclaration' && stmt.exportKind !== 'type') {
        const exported = stmt.exported ? getExportName(stmt.exported) : null
        if (exported === null || exported === name || name === '*') {
          found = searchExport(
            file.file,
            stmt.source.value,
            exported === null ? name : '*',
            contentArguments,
          )
        }
      } else if (stmt.type === 'ExportNamedDeclaration' && stmt.exportKind !== 'type') {
        for (const spec of stmt.specifiers) {
          if (name !== '*' && getExportName(spec.exported) !== name) continue
          const localName = getExportName(spec.local)
          const imported = analysis.importByLocalName.get(localName)
          if (stmt.source)
            found ??= searchExport(file.file, stmt.source.value, localName, contentArguments)
          else if (imported) {
            found ??= searchExport(
              file.file,
              imported.importInfo.source,
              imported.specifier.importedName,
              contentArguments,
            )
          }
        }
      }
      if (found) return found
    }
    return null
  }

  // `contentParameters` are the positions in which every call passes the validated value or document
  function search(
    node: Node,
    analysis: ModuleScopeAnalysis,
    contentParameters: number[],
  ): Mention | null {
    const visitedWith = visited.get(node) ?? new Set()
    if (visitedWith.has(contentParameters.join())) return null
    visited.set(node, visitedWith.add(contentParameters.join()))
    const {mention, calls} = findMentionInside(node, analysis, contentParameters)
    if (mention) return {node: mention, analysis}

    const {references} = collectSubtreeReferences(node, analysis)
    for (const {name, resolvedBinding} of references) {
      if (!resolvedBinding) continue
      const known = calls.get(resolvedBinding)
      const uses = references.filter((ref) => ref.resolvedBinding === resolvedBinding).length
      // A function that is also passed around may be called with anything
      const contentArguments = known?.count === uses ? known.contentArguments : []
      if (resolvedBinding.kind === 'import') {
        const imported = analysis.importByLocalName.get(name)
        const found =
          imported &&
          searchExport(
            analysis.filePath,
            imported.importInfo.source,
            imported.specifier.importedName,
            contentArguments,
          )
        if (found) return found
        continue
      }
      const {declNode} = resolvedBinding
      const isInside = declNode.start >= node.start && declNode.end <= node.end
      const found = isInside ? null : search(declNode, analysis, contentArguments)
      if (found) return found
    }
    return null
  }

  return search(root, rootAnalysis, [])
}

interface KnownCalls {
  count: number
  contentArguments: number[]
}

function findMentionInside(
  root: Node,
  analysis: ModuleScopeAnalysis,
  contentParameters: number[],
): {mention: Node | null; calls: Map<ScopeBinding, KnownCalls>} {
  const valueParameters = new Set<Node>()
  const calls = new Map<ScopeBinding, KnownCalls>()
  const rootFunction =
    root.type === 'VariableDeclarator' && root.init ? unwrapExpression(root.init) : root
  if (isFunctionNode(rootFunction)) {
    for (const index of contentParameters) {
      const param = rootFunction.params[index]
      if (param) valueParameters.add(param)
    }
  }

  /** Whether `node` is the value passed to a `custom` callback, or part of the document. */
  function isContent(node: Node): boolean {
    const target = unwrapExpression(node)
    if (target.type === 'ChainExpression') return isContent(target.expression)
    if (target.type === 'MemberExpression') {
      return CONTENT_PROPERTIES.has(getMemberName(target) ?? '') || isContent(target.object)
    }
    if (target.type !== 'Identifier') return false
    const scope = analysis.nodeToScope.get(target) ?? analysis.moduleScope
    const declNode = resolveBinding(scope, target.name)?.declNode
    return declNode !== undefined && valueParameters.has(declNode)
  }

  function visitAll(nodes: Node[]): Node | null {
    for (const node of nodes) {
      const found = visit(node)
      if (found) return found
    }
    return null
  }

  function visit(node: Node): Node | null {
    if (TYPE_ONLY_NODES.has(node.type)) return null
    switch (node.type) {
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
      case 'TSTypeAssertion':
        return visit(node.expression)
      case 'Literal':
      case 'TemplateLiteral':
        if (getStaticStringKey(node) === 'currentUser') return node
        break
      case 'MemberExpression':
        if (getMemberName(node) === 'currentUser') {
          return isContent(node.object) ? visit(node.object) : node
        }
        break
      case 'ObjectPattern':
        for (const prop of node.properties) {
          if (prop.type === 'Property' && getStaticPropertyName(prop) === 'currentUser') return prop
        }
        break
      case 'ObjectExpression':
        // Writing a property of that name reads nothing
        return visitAll(
          node.properties.flatMap((prop): Node[] => {
            if (prop.type !== 'Property') return [prop]
            return getStaticPropertyName(prop) === null ? [prop.key, prop.value] : [prop.value]
          }),
        )
      case 'VariableDeclarator':
        if (node.init && node.id.type === 'ObjectPattern' && isContent(node.init)) {
          return visit(node.init)
        }
        break
      case 'CallExpression': {
        const callee = unwrapExpression(node.callee)
        const [callback] = node.arguments
        if (
          callee.type === 'MemberExpression' &&
          getMemberName(callee) === 'custom' &&
          callback &&
          isFunctionNode(callback) &&
          callback.params[0]
        ) {
          valueParameters.add(callback.params[0])
        }
        if (callee.type === 'Identifier') {
          const scope = analysis.nodeToScope.get(callee) ?? analysis.moduleScope
          const binding = resolveBinding(scope, callee.name)
          const spread = node.arguments.findIndex((arg) => arg.type === 'SpreadElement')
          const positional = spread < 0 ? node.arguments : node.arguments.slice(0, spread)
          const content = positional.flatMap((arg, index) => (isContent(arg) ? [index] : []))
          if (binding) {
            const known = calls.get(binding)
            calls.set(binding, {
              count: (known?.count ?? 0) + 1,
              contentArguments: known
                ? known.contentArguments.filter((index) => content.includes(index))
                : content,
            })
          }
        }
        break
      }
      default:
        break
    }
    return visitAll(getChildNodes(node))
  }

  return {mention: visit(root), calls}
}
