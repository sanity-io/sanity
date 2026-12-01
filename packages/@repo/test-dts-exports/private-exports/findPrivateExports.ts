import {type ExportedDeclarations, Node, type SourceFile} from 'ts-morph'
import ts from 'typescript'

import {isTombstoneDeclaration} from '../tombstones/surface.mjs'

export const PRIVATE_TAGS = ['internal', 'hidden'] as const

export type PrivateTag = (typeof PRIVATE_TAGS)[number]

export type AllowList = Readonly<Record<string, readonly string[]>>

export const ALLOW_LIST_PATH = 'packages/@repo/test-dts-exports/private-exports/allowList.ts'

function jsDocHostsOf(declaration: ExportedDeclarations): Node[] {
  if (Node.isVariableDeclaration(declaration)) {
    const statement = declaration.getVariableStatement()
    return statement ? [statement] : []
  }
  if (Node.isFunctionDeclaration(declaration)) return [declaration, ...declaration.getOverloads()]
  return [declaration]
}

function privateTagsOf(declaration: ExportedDeclarations): PrivateTag[] {
  const tags = jsDocHostsOf(declaration).flatMap((host) =>
    Node.isJSDocable(host)
      ? host.getJsDocs().flatMap((doc) => doc.getTags().map((tag) => tag.getTagName()))
      : [],
  )
  return PRIVATE_TAGS.filter((tag) => tags.includes(tag))
}

/**
 * Every name the entry exports whose declaration carries `@internal` or `@hidden`, following
 * `export {x} from`, `export *` and `export type *` to the declaration, wherever it lives
 * (dependencies included: the entry decides what it re-exports). `never` tombstones are skipped.
 */
export function findPrivateExports(entry: SourceFile): Map<string, PrivateTag[]> {
  const found = new Map<string, PrivateTag[]>()
  for (const [name, declarations] of entry.getExportedDeclarations()) {
    const real = declarations.filter((declaration) => !isTombstoneDeclaration(declaration))
    const tags = PRIVATE_TAGS.filter((tag) =>
      real.some((declaration) => privateTagsOf(declaration).includes(tag)),
    )
    if (tags.length > 0) found.set(name, tags)
  }
  return found
}

/** The names the entry exports, without its `never` tombstones. */
export function realExportNames(entry: SourceFile): Set<string> {
  return new Set(
    [...entry.getExportedDeclarations()]
      .filter(([, declarations]) => !declarations.every(isTombstoneDeclaration))
      .map(([name]) => name),
  )
}

export function formatViolations(
  entry: string,
  privateExports: Map<string, PrivateTag[]>,
  allowed: readonly string[],
): string[] {
  const allowedNames = new Set(allowed)
  return [...privateExports]
    .filter(([name]) => !allowedNames.has(name))
    .map(
      ([name, tags]) =>
        `\`${entry}\` exports \`${name}\`, which is tagged ${tags.map((tag) => `@${tag}`).join(' and ')}. ` +
        `Remove the export, or add \`${name}\` to the '${entry}' list in ${ALLOW_LIST_PATH} ` +
        'with a comment explaining why it has to stay on this entry.',
    )
}

export function formatStaleEntries(
  entry: string,
  privateExports: Map<string, PrivateTag[]>,
  allowed: readonly string[],
  exportedNames: ReadonlySet<string>,
): string[] {
  return allowed
    .filter((name) => !privateExports.has(name))
    .map((name) =>
      exportedNames.has(name)
        ? `\`${name}\` is no longer tagged @internal or @hidden on \`${entry}\`: remove it from the '${entry}' list in ${ALLOW_LIST_PATH}.`
        : `\`${entry}\` no longer exports \`${name}\`: remove it from the '${entry}' list in ${ALLOW_LIST_PATH}.`,
    )
}

/**
 * Allow-list names that no comment explains. A name is explained by a comment right above it, or
 * by the comment that opens its group: the names on the lines directly above it, up to the first
 * blank line.
 */
export function findUnexplainedAllowListNames(fileName: string, text: string): string[] {
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true)
  const unexplained: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && ts.isArrayLiteralExpression(node.initializer)) {
      const entry = ts.isStringLiteral(node.name) ? node.name.text : node.name.getText(source)
      let explained = false
      let previousEnd = node.initializer.elements.pos
      for (const element of node.initializer.elements) {
        const comments = ts.getLeadingCommentRanges(text, element.pos) ?? []
        const gap = text.slice(previousEnd, element.getStart(source))
        if (comments.length > 0) {
          explained = true
        } else if (/\n[ \t]*\n/.test(gap)) {
          explained = false
        }
        if (!explained && ts.isStringLiteral(element)) {
          unexplained.push(`${entry}: ${element.text}`)
        }
        previousEnd = element.end
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return unexplained
}
