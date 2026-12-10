import {VARIANT_DOCUMENTS_PATH} from '../../variants/store/constants'
import {parseVariantStickyParam} from '../../variants/util/variantSelection'
import {TOUR_ANCHOR_ATTRIBUTE} from '../anchors'
import {
  type StudioGuide,
  type StudioGuideCheckContext,
  type StudioGuideConfirmContext,
} from '../types'

// Every check here reads the URL or what is on screen. None queries the dataset, so a check can be
// fooled by a page that looks the same, and can miss a step done in another tab. Each check says
// how robust it is.

/** Whether an element is rendered and not hidden: not under `[hidden]` or an inline `display: none`
 * (closed `@sanity/ui` overlays stay mounted that way). Works the same in jsdom and a browser. */
function isShown(element: Element): boolean {
  let current: Element | null = element
  while (current) {
    if (current.hasAttribute('hidden')) return false
    if (current instanceof HTMLElement && current.style.display === 'none') return false
    current = current.parentElement
  }
  return true
}

function hasShown(document: Document, selector: string): boolean {
  for (const element of document.querySelectorAll(selector)) {
    if (isShown(element)) return true
  }
  return false
}

function getSearchParam(ctx: StudioGuideCheckContext, name: string): string | null {
  return new URLSearchParams(ctx.location.search).get(name)
}

/** A variant is selected: the sticky `variant` URL parameter is set. Robust. */
export function hasVariantParam(ctx: StudioGuideCheckContext): boolean {
  return Boolean(getSearchParam(ctx, 'variant'))
}

/**
 * The Variants tool shows one definition: the path ends in `/variants/<id>`. Pane paths of the
 * structure tool use `;` and `,`, so they never match. Robust, unless a workspace names another
 * tool `variants`.
 */
export function isOnVariantDefinitionPage(ctx: StudioGuideCheckContext): boolean {
  return /\/variants\/[^/;,]+\/?$/.test(ctx.location.pathname)
}

/** The create variant definition dialog is open. Robust: it has a fixed id. */
export function isCreateVariantDialogOpen(ctx: StudioGuideCheckContext): boolean {
  return hasShown(ctx.document, '#create-variant-dialog, [data-testid="submit-variant-button"]')
}

/** A document is open: the document header is on screen. */
function isDocumentOpen(ctx: StudioGuideCheckContext): boolean {
  return hasShown(ctx.document, `[${TOUR_ANCHOR_ATTRIBUTE}="document-header-navigation"]`)
}

/** The banner that says the document has no version for the selected variant is on screen. */
export function isNotInVariantBannerShown(ctx: StudioGuideCheckContext): boolean {
  return (
    hasVariantParam(ctx) && hasShown(ctx.document, '[data-testid="document-not-in-variant-banner"]')
  )
}

/**
 * The open document has a version for the selected variant: a variant is selected, a document is
 * open, and the "not in this variant" banner is not on screen. Only counts after that banner was
 * seen (the step's `startedWhen`), so a document that is still loading does not tick it. Fairly
 * robust; opening another document that already has the variant also ticks it.
 */
export function isVariantVersionOpen(ctx: StudioGuideCheckContext): boolean {
  return (
    hasVariantParam(ctx) &&
    isDocumentOpen(ctx) &&
    !hasShown(ctx.document, '[data-testid="document-not-in-variant-banner"]')
  )
}

/** A field shows the mark that it differs from the Default. Robust. */
export function isFieldMarkShown(ctx: StudioGuideCheckContext): boolean {
  return hasShown(
    ctx.document,
    '[data-testid="base-variant-diff-indicator"], [data-testid="base-variant-diff-mark"]',
  )
}

/** The comparison view is open: the `diffView` URL parameter is set, or its pane is on screen. */
export function isCompareViewOpen(ctx: StudioGuideCheckContext): boolean {
  return (
    Boolean(getSearchParam(ctx, 'diffView')) ||
    hasShown(ctx.document, '[data-testid="diffView-document-panel-portal"]')
  )
}

/**
 * A document list shows its "With this variant" section, and the section holds at least one
 * document. Needs the group by variant list. The heading ends with the section's count, and it
 * renders with 0 when no document has the variant, so the heading alone does not tick the step.
 */
export function isWithVariantSectionShown(ctx: StudioGuideCheckContext): boolean {
  for (const element of ctx.document.querySelectorAll(
    '[data-testid="document-list-section-with-variant"]',
  )) {
    if (!isShown(element)) continue
    const count = /(\d+)\s*$/.exec(element.textContent ?? '')
    if (count && Number(count[1]) > 0) return true
  }
  return false
}

/**
 * A variant was just published: a variant is selected and the Publish action reads "Published",
 * which it does for about four seconds after a publish completes. The guide polls every second, so
 * it catches it while the panel is open. Weakest of the checks: a publish made while the panel is
 * closed is missed, and the person can skip the step.
 */
export function isVariantJustPublished(ctx: StudioGuideCheckContext): boolean {
  return hasVariantParam(ctx) && hasShown(ctx.document, '[data-testid="action-published"]')
}

const NON_RELEASE_PERSPECTIVES = new Set(['drafts', 'published', 'raw'])

/** The selected perspective is a release: the `perspective` URL parameter names one. Robust. */
export function isReleasePerspective(ctx: StudioGuideCheckContext): boolean {
  const perspective = getSearchParam(ctx, 'perspective')
  return perspective !== null && perspective !== '' && !NON_RELEASE_PERSPECTIVES.has(perspective)
}

/** How far the dataset's clock may run behind the browser's when comparing times. */
const CLOCK_SKEW_MS = 60_000

/**
 * Dataset check for the create step: the definition on screen was created after the step started,
 * so opening a definition that already existed does not count. Progress stored before start times
 * were kept has none: then any definition that exists counts.
 */
export async function isDefinitionCreatedSinceStart(
  ctx: StudioGuideConfirmContext,
): Promise<boolean> {
  const shortId = /\/variants\/([^/;,]+)\/?$/.exec(ctx.location.pathname)?.[1]
  if (!shortId) return false
  const createdAt = await ctx.client.fetch<string | null>(
    '*[_id == $id][0]._createdAt',
    {id: `${VARIANT_DOCUMENTS_PATH}.${decodeURIComponent(shortId)}`},
    {perspective: 'raw'},
  )
  if (!createdAt) return false
  if (!ctx.startedAt) return true
  return Date.parse(createdAt) >= Date.parse(ctx.startedAt) - CLOCK_SKEW_MS
}

/**
 * Dataset check for the release step: the selected release holds a version for the selected
 * variant, so selecting a release is not enough on its own.
 */
export async function isVariantVersionInRelease(ctx: StudioGuideConfirmContext): Promise<boolean> {
  const release = getSearchParam(ctx, 'perspective')
  const [variant] = parseVariantStickyParam(getSearchParam(ctx, 'variant') ?? undefined)
  if (!release || NON_RELEASE_PERSPECTIVES.has(release) || !variant) return false
  const count = await ctx.client.fetch<number>(
    'count(*[sanity::partOfRelease($release) && sanity::partOfVariant($variantId)])',
    {release, variantId: variant.name},
    {perspective: 'raw'},
  )
  return count > 0
}

/**
 * Getting started with Content Variants: a checklist from a first variant definition to a
 * published variant of a document.
 *
 * @internal
 */
export const gettingStartedVariantsGuide: StudioGuide = {
  id: 'getting-started-variants',
  kind: 'guide',
  title: 'tours.getting-started-variants.title',
  description: 'tours.getting-started-variants.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      id: 'meet-definitions',
      anchors: ['navbar-tool-variants'],
      title: 'tours.getting-started-variants.step.meet-definitions.title',
      body: 'tours.getting-started-variants.step.meet-definitions.body',
      where: 'tours.getting-started-variants.step.meet-definitions.where',
      doneWhen: isOnVariantDefinitionPage,
    },
    {
      id: 'create-definition',
      anchors: ['variants-create-definition'],
      title: 'tours.getting-started-variants.step.create-definition.title',
      body: 'tours.getting-started-variants.step.create-definition.body',
      where: 'tours.getting-started-variants.step.create-definition.where',
      // The dialog was opened, then a definition page showed: the page of the new definition
      startedWhen: isCreateVariantDialogOpen,
      doneWhen: isOnVariantDefinitionPage,
      confirmWhen: isDefinitionCreatedSinceStart,
    },
    {
      id: 'select-variant',
      anchors: ['document-variants-menu', 'document-header-navigation'],
      title: 'tours.getting-started-variants.step.select-variant.title',
      body: 'tours.getting-started-variants.step.select-variant.body',
      where: 'tours.getting-started-variants.step.select-variant.where',
      doneWhen: hasVariantParam,
    },
    {
      id: 'create-variant',
      anchors: ['document-group-create-variant', 'document-group-inventory-button'],
      title: 'tours.getting-started-variants.step.create-variant.title',
      body: 'tours.getting-started-variants.step.create-variant.body',
      where: 'tours.getting-started-variants.step.create-variant.where',
      startedWhen: isNotInVariantBannerShown,
      doneWhen: isVariantVersionOpen,
    },
    {
      id: 'change-field',
      title: 'tours.getting-started-variants.step.change-field.title',
      body: 'tours.getting-started-variants.step.change-field.body',
      where: 'tours.getting-started-variants.step.change-field.where',
      doneWhen: isFieldMarkShown,
    },
    {
      id: 'compare-default',
      anchors: ['document-compare-versions', 'document-group-inventory-button'],
      title: 'tours.getting-started-variants.step.compare-default.title',
      body: 'tours.getting-started-variants.step.compare-default.body',
      where: 'tours.getting-started-variants.step.compare-default.where',
      doneWhen: isCompareViewOpen,
    },
    {
      id: 'find-in-list',
      anchors: ['document-list'],
      title: 'tours.getting-started-variants.step.find-in-list.title',
      body: 'tours.getting-started-variants.step.find-in-list.body',
      where: 'tours.getting-started-variants.step.find-in-list.where',
      doneWhen: isWithVariantSectionShown,
    },
    {
      id: 'publish-variant',
      anchors: ['document-publish-action'],
      title: 'tours.getting-started-variants.step.publish-variant.title',
      body: 'tours.getting-started-variants.step.publish-variant.body',
      where: 'tours.getting-started-variants.step.publish-variant.where',
      doneWhen: isVariantJustPublished,
    },
    {
      id: 'add-to-release',
      optional: true,
      anchors: ['document-version-menu', 'document-releases-menu'],
      title: 'tours.getting-started-variants.step.add-to-release.title',
      body: 'tours.getting-started-variants.step.add-to-release.body',
      where: 'tours.getting-started-variants.step.add-to-release.where',
      doneWhen: isReleasePerspective,
      confirmWhen: isVariantVersionInRelease,
    },
    {
      id: 'clean-up',
      optional: true,
      title: 'tours.getting-started-variants.step.clean-up.title',
      body: 'tours.getting-started-variants.step.clean-up.body',
      where: 'tours.getting-started-variants.step.clean-up.where',
    },
  ],
}
