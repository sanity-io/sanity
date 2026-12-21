import {
  type ConfigContext,
  type DocumentBadgeComponent,
  type DocumentBadgesContext,
  type DocumentInspector,
  type DocumentInspectorContext,
} from 'sanity'
import {type LocaleSource} from 'sanity/i18n'
import {describe, expect, it} from 'vitest'

import {defaultLocale} from '../core/i18n/locales'
import {createSchema} from '../core/schema/createSchema'
import {useLiveEditBadge} from '../document-editor/actions/documentBadges/LiveEditBadge'
import {useSingletonBadge} from '../document-editor/actions/documentBadges/SingletonBadge'
import {documentGroupInspector} from '../document-editor/inspectors/documentGroup'
import {inspectInspector} from '../document-editor/inspectors/inspect'
import {structureLocaleNamespace} from './i18n'
import {structureTool} from './structureTool'

const stubContext: ConfigContext = {
  projectId: 'ppsg7ml5',
  dataset: 'production',
  schema: createSchema({name: 'test', types: []}),
  currentUser: null,
  getClient: () => {
    throw new Error('`getClient` is not mocked.')
  },
  i18n: {
    currentLocale: defaultLocale,
    locales: [defaultLocale],
    loadNamespaces: () => Promise.resolve(),
    t: ((key: string) => key) as unknown as LocaleSource['t'],
  },
}

const singletonContext: DocumentBadgesContext = {
  ...stubContext,
  schemaType: 'settings',
  documentId: 'settingsDocument',
  singleton: 'settingsSingleton',
}

const regularContext: DocumentBadgesContext = {
  ...stubContext,
  schemaType: 'article',
  documentId: 'someArticle',
}

const pluginBadge: DocumentBadgeComponent = () => null

describe('badges', () => {
  it('adds the singleton badge for singleton documents', () => {
    expect(resolveBadges([], singletonContext)).toEqual([useLiveEditBadge, useSingletonBadge])
  })

  it('omits the singleton badge for documents that are not singletons', () => {
    expect(resolveBadges([], regularContext)).toEqual([useLiveEditBadge])
  })

  it('preserves badges added by other plugins', () => {
    expect(resolveBadges([pluginBadge], singletonContext)).toEqual([
      pluginBadge,
      useLiveEditBadge,
      useSingletonBadge,
    ])
  })

  it('adds each badge exactly once when several structure tools are configured', () => {
    const firstTool = resolveBadges([], singletonContext)
    const secondTool = resolveBadges(firstTool, singletonContext)

    expect(secondTool).toEqual(firstTool)
    expect(secondTool.filter((badge) => badge === useSingletonBadge)).toHaveLength(1)
    expect(secondTool.filter((badge) => badge === useLiveEditBadge)).toHaveLength(1)
  })
})

const inspectorContext: DocumentInspectorContext = {
  ...stubContext,
  documentType: 'article',
  documentId: 'someArticle',
}

const documentGroupInventoryContext: DocumentInspectorContext = {
  ...inspectorContext,
  beta: {documentGroupInventory: {enabled: true}},
}

const pluginInspector: DocumentInspector = {
  name: 'test/plugin-inspector',
  component: () => null,
}

describe('inspectors', () => {
  it('omits the document group inspector when the document group inventory is disabled', () => {
    expect(resolveInspectors([], inspectorContext)).not.toContain(documentGroupInspector)
    expect(
      resolveInspectors([], {
        ...inspectorContext,
        beta: {documentGroupInventory: {enabled: false}},
      }),
    ).not.toContain(documentGroupInspector)
  })

  it('adds the document group inspector when the document group inventory is enabled', () => {
    expect(resolveInspectors([], documentGroupInventoryContext)).toContain(documentGroupInspector)
  })

  it('lists the document group inspector first, so the inventory leads the document menu', () => {
    expect(resolveInspectors([], documentGroupInventoryContext)[0]).toBe(documentGroupInspector)
  })

  it('preserves inspectors added by other plugins', () => {
    expect(resolveInspectors([pluginInspector], documentGroupInventoryContext)[0]).toBe(
      pluginInspector,
    )
  })

  it('adds the document group inspector exactly once when several structure tools are configured', () => {
    const firstTool = resolveInspectors([], documentGroupInventoryContext)
    const secondTool = resolveInspectors(firstTool, documentGroupInventoryContext)

    expect(secondTool).toEqual(firstTool)
    expect(secondTool.filter((inspector) => inspector === documentGroupInspector)).toHaveLength(1)
  })

  it.each([
    ['disabled', inspectorContext],
    ['enabled', documentGroupInventoryContext],
  ])('adds the inspect inspector last, with the document group inventory %s', (_, context) => {
    expect(resolveInspectors([pluginInspector], context).at(-1)).toBe(inspectInspector)
  })

  it('adds the inspect inspector exactly once when several structure tools are configured', () => {
    const firstTool = resolveInspectors([], inspectorContext)
    const secondTool = resolveInspectors(firstTool, inspectorContext)

    expect(secondTool).toEqual(firstTool)
    expect(secondTool.filter((inspector) => inspector === inspectInspector)).toHaveLength(1)
  })
})

function resolveInspectors(
  prevInspectors: DocumentInspector[],
  context: DocumentInspectorContext,
): DocumentInspector[] {
  const inspectors = structureTool().document?.inspectors

  if (typeof inspectors !== 'function') {
    throw new TypeError('Expected `structureTool` to declare `document.inspectors` as a resolver')
  }

  return inspectors(prevInspectors, context)
}

function resolveBadges(
  prevBadges: DocumentBadgeComponent[],
  context: DocumentBadgesContext,
): DocumentBadgeComponent[] {
  const badges = structureTool().document?.badges

  if (typeof badges !== 'function') {
    throw new TypeError('Expected `structureTool` to declare `document.badges` as a resolver')
  }

  return badges(prevBadges, context)
}

describe('structureTool i18n bundles', () => {
  it('registers only its own strings, and leaves the document editor strings to core', () => {
    const bundles = structureTool().i18n?.bundles
    if (!Array.isArray(bundles)) throw new Error('Expected `i18n.bundles` to be an array')

    expect(bundles.map((bundle) => bundle.namespace)).toEqual([structureLocaleNamespace])
  })
})
