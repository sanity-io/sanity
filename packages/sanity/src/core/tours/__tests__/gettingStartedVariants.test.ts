import {afterEach, describe, expect, it} from 'vitest'

import {applyGuideChecks, EMPTY_GUIDE_PROGRESS, summarizeGuide} from '../guideProgress'
import {
  gettingStartedVariantsGuide,
  hasVariantParam,
  isCompareViewOpen,
  isCreateVariantDialogOpen,
  isFieldMarkShown,
  isNotInVariantBannerShown,
  isOnVariantDefinitionPage,
  isReleasePerspective,
  isVariantJustPublished,
  isVariantVersionOpen,
  isWithVariantSectionShown,
} from '../guides/gettingStartedVariants'
import {type StudioGuideCheckContext} from '../types'

function ctxAt(url: string): StudioGuideCheckContext {
  const {pathname, search} = new URL(url, 'https://studio.test')
  return {location: {pathname, search}, document}
}

/** Puts fixture markup on the page, standing in for what Studio renders. */
function screen(html: string) {
  document.body.innerHTML = html
}

const DOCUMENT_HEADER = '<div data-tour-anchor="document-header-navigation"></div>'
const NOT_IN_VARIANT_BANNER = '<div data-testid="document-not-in-variant-banner"></div>'

describe('getting started with Content Variants: done checks', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('1, 2: a definition page is /variants/<id> in any workspace, not the overview or a pane', () => {
    expect(isOnVariantDefinitionPage(ctxAt('/test/variants/abc123'))).toBe(true)
    expect(isOnVariantDefinitionPage(ctxAt('/variants/abc123/'))).toBe(true)
    expect(isOnVariantDefinitionPage(ctxAt('/test/variants'))).toBe(false)
    expect(isOnVariantDefinitionPage(ctxAt('/test/structure/variants;abc'))).toBe(false)
  })

  it('2: the create dialog counts only while it is open', () => {
    screen('<div id="create-variant-dialog"></div>')
    expect(isCreateVariantDialogOpen(ctxAt('/variants'))).toBe(true)
    // A closed overlay stays mounted with display: none
    screen('<div style="display: none"><div id="create-variant-dialog"></div></div>')
    expect(isCreateVariantDialogOpen(ctxAt('/variants'))).toBe(false)
  })

  it('3: a variant is selected when the variant parameter is set', () => {
    expect(hasVariantParam(ctxAt('/structure/book;b1?variant=v1'))).toBe(true)
    expect(hasVariantParam(ctxAt('/structure/book;b1?variant='))).toBe(false)
    expect(hasVariantParam(ctxAt('/structure/book;b1'))).toBe(false)
  })

  it('4: the variant version is open once the not-in-variant banner is gone', () => {
    screen(DOCUMENT_HEADER + NOT_IN_VARIANT_BANNER)
    expect(isNotInVariantBannerShown(ctxAt('/s?variant=v1'))).toBe(true)
    expect(isVariantVersionOpen(ctxAt('/s?variant=v1'))).toBe(false)
    screen(DOCUMENT_HEADER)
    expect(isVariantVersionOpen(ctxAt('/s?variant=v1'))).toBe(true)
    // No variant, or no document open
    expect(isVariantVersionOpen(ctxAt('/s'))).toBe(false)
    screen('')
    expect(isVariantVersionOpen(ctxAt('/s?variant=v1'))).toBe(false)
  })

  it('4: needs the banner first, so a document that is still loading does not tick it', () => {
    const step = gettingStartedVariantsGuide.steps.find((entry) => entry.id === 'create-variant')!
    screen(DOCUMENT_HEADER)
    const loading = applyGuideChecks([step], EMPTY_GUIDE_PROGRESS, ctxAt('/s?variant=v1'))
    expect(loading.done).toEqual([])
    screen(DOCUMENT_HEADER + NOT_IN_VARIANT_BANNER)
    const banner = applyGuideChecks([step], loading, ctxAt('/s?variant=v1'))
    expect(banner.done).toEqual([])
    screen(DOCUMENT_HEADER)
    expect(applyGuideChecks([step], banner, ctxAt('/s?variant=v1')).done).toEqual([
      'create-variant',
    ])
  })

  it('5: a field mark is on screen', () => {
    expect(isFieldMarkShown(ctxAt('/'))).toBe(false)
    screen('<span data-testid="base-variant-diff-mark"></span>')
    expect(isFieldMarkShown(ctxAt('/'))).toBe(true)
  })

  it('6: the comparison view is open by URL or by its pane', () => {
    expect(isCompareViewOpen(ctxAt('/s?diffView=version'))).toBe(true)
    expect(isCompareViewOpen(ctxAt('/s'))).toBe(false)
    screen('<div data-testid="diffView-document-panel-portal"></div>')
    expect(isCompareViewOpen(ctxAt('/s'))).toBe(true)
  })

  it('7: the With this variant section is on screen and holds a document', () => {
    expect(isWithVariantSectionShown(ctxAt('/'))).toBe(false)
    screen(
      '<div data-testid="document-list-section-with-variant"><span>With this variant</span><span>0</span></div>',
    )
    expect(isWithVariantSectionShown(ctxAt('/'))).toBe(false)
    screen(
      '<div data-testid="document-list-section-with-variant"><span>With this variant</span><span>2</span></div>',
    )
    expect(isWithVariantSectionShown(ctxAt('/'))).toBe(true)
  })

  it('8: Publish reads Published while a variant is selected', () => {
    screen('<button data-testid="action-published"></button>')
    expect(isVariantJustPublished(ctxAt('/s?variant=v1'))).toBe(true)
    expect(isVariantJustPublished(ctxAt('/s'))).toBe(false)
    screen('<button data-testid="action-publish"></button>')
    expect(isVariantJustPublished(ctxAt('/s?variant=v1'))).toBe(false)
  })

  it('9: the perspective is a release', () => {
    expect(isReleasePerspective(ctxAt('/s?perspective=rAbc123'))).toBe(true)
    expect(isReleasePerspective(ctxAt('/s?perspective=drafts'))).toBe(false)
    expect(isReleasePerspective(ctxAt('/s?perspective=published'))).toBe(false)
    expect(isReleasePerspective(ctxAt('/s'))).toBe(false)
  })
})

describe('getting started with Content Variants: the guide', () => {
  it('has eleven steps, three of them optional, and only the last is ticked by hand', () => {
    const {steps} = gettingStartedVariantsGuide
    expect(steps).toHaveLength(11)
    expect(steps.filter((step) => step.optional).map((step) => step.id)).toEqual([
      'practice-copy',
      'add-to-release',
      'clean-up',
    ])
    expect(steps.filter((step) => !step.doneWhen).map((step) => step.id)).toEqual(['clean-up'])
    expect(summarizeGuide(gettingStartedVariantsGuide, EMPTY_GUIDE_PROGRESS).total).toBe(8)
    expect(new Set(steps.map((step) => step.id)).size).toBe(steps.length)
  })

  it('is only available with variants enabled', () => {
    expect(gettingStartedVariantsGuide.isAvailable?.({variantsEnabled: true})).toBe(true)
    expect(gettingStartedVariantsGuide.isAvailable?.({variantsEnabled: false})).toBe(false)
  })
})
