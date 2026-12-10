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
export function isDocumentOpen(ctx: StudioGuideCheckContext): boolean {
  return hasShown(ctx.document, `[${TOUR_ANCHOR_ATTRIBUTE}="document-header-navigation"]`)
}

/** The title a practice copy starts with. It is content, so it is not translated. */
export const PRACTICE_COPY_TITLE_PREFIX = 'ZZ Tour'

/**
 * A practice copy is open: a document is open and the browser tab title, which Studio sets to the
 * open document's title, starts with "ZZ Tour". Fairly robust; any document titled that way counts.
 */
export function isPracticeCopyOpen(ctx: StudioGuideCheckContext): boolean {
  return isDocumentOpen(ctx) && ctx.document.title.trim().startsWith(PRACTICE_COPY_TITLE_PREFIX)
}

/** The Variants tool is open: the path ends in `/variants`, or a definition below it. Robust. */
export function isOnVariantsTool(ctx: StudioGuideCheckContext): boolean {
  return /\/variants(\/[^/;,]+)?\/?$/.test(ctx.location.pathname)
}

/** The list of variant definitions is open: the path ends in `/variants`. Robust. */
export function isOnVariantsOverview(ctx: StudioGuideCheckContext): boolean {
  return /\/variants\/?$/.test(ctx.location.pathname)
}

/** The new variant definition has a name: the title field of its form is not empty. Robust. */
export function isDefinitionNamed(ctx: StudioGuideCheckContext): boolean {
  for (const input of ctx.document.querySelectorAll<HTMLInputElement>(
    '[data-testid="variant-form-title"] input, input[data-testid="variant-form-title"]',
  )) {
    if (isShown(input) && input.value.trim() !== '') return true
  }
  return false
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
      picture: 'definitions',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'navbar-tool-variants'}],
          text: 'tours.getting-started-variants.step.meet-definitions.show-me.1',
          doneWhen: isOnVariantsTool,
        },
        {
          kind: 'surface',
          targets: [{selector: '[data-testid="variant-definitions-table"]'}],
          text: 'tours.getting-started-variants.step.meet-definitions.show-me.2',
          callouts: [
            {
              target: {
                selector:
                  '[data-testid="variant-definitions-table"] [data-testid="table-row"] td:first-child',
              },
              label: 'tours.getting-started-variants.step.meet-definitions.show-me.2.callout.row',
            },
            {
              target: {anchor: 'variants-create-definition'},
              label: 'tours.getting-started-variants.step.meet-definitions.show-me.2.callout.new',
            },
          ],
        },
        {
          kind: 'action',
          targets: [
            {selector: '[data-testid="variant-definitions-table"] [data-testid="table-row"]'},
          ],
          text: 'tours.getting-started-variants.step.meet-definitions.show-me.3',
          doneWhen: isOnVariantDefinitionPage,
        },
        {
          kind: 'surface',
          targets: [{selector: '[data-testid="variant-detail-targeting"]'}],
          text: 'tours.getting-started-variants.step.meet-definitions.show-me.4',
          callouts: [
            {
              target: {selector: '[data-testid="variant-documents-heading"]'},
              label:
                'tours.getting-started-variants.step.meet-definitions.show-me.4.callout.documents',
            },
            {
              target: {selector: '[data-testid="variant-detail-actions"]'},
              label:
                'tours.getting-started-variants.step.meet-definitions.show-me.4.callout.actions',
            },
          ],
        },
      ],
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
      picture: 'new-definition',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'navbar-tool-variants'}],
          text: 'tours.getting-started-variants.step.create-definition.show-me.1',
          doneWhen: isOnVariantsOverview,
        },
        {
          kind: 'action',
          targets: [{anchor: 'variants-create-definition'}],
          text: 'tours.getting-started-variants.step.create-definition.show-me.2',
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="variant-form-title"]'}],
          text: 'tours.getting-started-variants.step.create-definition.show-me.3',
          doneWhen: isDefinitionNamed,
        },
        {
          kind: 'surface',
          targets: [{selector: '[data-testid="variant-form-targeting"]'}],
          text: 'tours.getting-started-variants.step.create-definition.show-me.4',
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="submit-variant-button"]'}],
          text: 'tours.getting-started-variants.step.create-definition.show-me.5',
        },
      ],
    },
    {
      id: 'practice-copy',
      optional: true,
      anchors: ['document-list'],
      title: 'tours.getting-started-variants.step.practice-copy.title',
      body: 'tours.getting-started-variants.step.practice-copy.body',
      where: 'tours.getting-started-variants.step.practice-copy.where',
      doneWhen: isPracticeCopyOpen,
      picture: 'practice-copy',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'document-list'}, {selector: '[data-testid="document-list-pane"]'}],
          text: 'tours.getting-started-variants.step.practice-copy.show-me.1',
          doneWhen: isDocumentOpen,
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="action-menu-button"]'}],
          text: 'tours.getting-started-variants.step.practice-copy.show-me.2',
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="action-Duplicate"]'}],
          text: 'tours.getting-started-variants.step.practice-copy.show-me.3',
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="form-view"]'}],
          text: 'tours.getting-started-variants.step.practice-copy.show-me.4',
          doneWhen: isPracticeCopyOpen,
        },
      ],
    },
    {
      id: 'select-variant',
      anchors: ['document-variants-menu', 'document-header-navigation'],
      title: 'tours.getting-started-variants.step.select-variant.title',
      body: 'tours.getting-started-variants.step.select-variant.body',
      where: 'tours.getting-started-variants.step.select-variant.where',
      doneWhen: hasVariantParam,
      picture: 'select-variant',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'document-list'}, {selector: '[data-testid="document-list-pane"]'}],
          text: 'tours.getting-started-variants.step.select-variant.show-me.1',
          doneWhen: isDocumentOpen,
        },
        {
          kind: 'surface',
          targets: [{anchor: 'document-header-navigation'}],
          text: 'tours.getting-started-variants.step.select-variant.show-me.2',
          callouts: [
            {
              target: {anchor: 'document-variants-menu'},
              label: 'tours.getting-started-variants.step.select-variant.show-me.2.callout.variant',
            },
            {
              target: {anchor: 'document-version-menu'},
              label: 'tours.getting-started-variants.step.select-variant.show-me.2.callout.version',
            },
          ],
        },
        {
          kind: 'action',
          targets: [{anchor: 'document-variants-menu'}],
          text: 'tours.getting-started-variants.step.select-variant.show-me.3',
        },
        {
          kind: 'action',
          targets: [{selector: '[role="menu"]'}],
          text: 'tours.getting-started-variants.step.select-variant.show-me.4',
          doneWhen: hasVariantParam,
        },
      ],
    },
    {
      id: 'create-variant',
      anchors: ['document-group-create-variant', 'document-group-inventory-button'],
      title: 'tours.getting-started-variants.step.create-variant.title',
      body: 'tours.getting-started-variants.step.create-variant.body',
      where: 'tours.getting-started-variants.step.create-variant.where',
      startedWhen: isNotInVariantBannerShown,
      doneWhen: isVariantVersionOpen,
      picture: 'create-variant',
      showMe: [
        {
          kind: 'surface',
          targets: [{selector: '[data-testid="document-not-in-variant-banner"]'}],
          text: 'tours.getting-started-variants.step.create-variant.show-me.1',
        },
        {
          kind: 'action',
          targets: [{anchor: 'document-group-inventory-button'}],
          text: 'tours.getting-started-variants.step.create-variant.show-me.2',
        },
        {
          kind: 'surface',
          targets: [{selector: '[data-testid="document-group-inventory"]'}],
          text: 'tours.getting-started-variants.step.create-variant.show-me.3',
          callouts: [
            {
              target: {anchor: 'document-group-create-variant'},
              label: 'tours.getting-started-variants.step.create-variant.show-me.3.callout.create',
            },
          ],
        },
        {
          kind: 'action',
          targets: [{anchor: 'document-group-create-variant'}],
          text: 'tours.getting-started-variants.step.create-variant.show-me.4',
        },
        {
          kind: 'action',
          targets: [
            {anchor: 'create-variant-variant'},
            {selector: '[data-testid="create-variant-variant-menu-field"]'},
          ],
          text: 'tours.getting-started-variants.step.create-variant.show-me.5',
        },
        {
          kind: 'action',
          targets: [
            {anchor: 'create-variant-add-to'},
            {selector: '[data-testid="create-variant-target-menu-field"]'},
          ],
          text: 'tours.getting-started-variants.step.create-variant.show-me.6',
        },
        {
          kind: 'action',
          targets: [
            {anchor: 'create-variant-start-from'},
            {selector: '[data-testid="create-variant-base-menu-field"]'},
          ],
          text: 'tours.getting-started-variants.step.create-variant.show-me.7',
        },
        {
          kind: 'action',
          targets: [
            {anchor: 'create-variant-confirm'},
            {selector: '[data-testid="create-variant-confirm"]'},
          ],
          text: 'tours.getting-started-variants.step.create-variant.show-me.8',
        },
      ],
    },
    {
      id: 'change-field',
      title: 'tours.getting-started-variants.step.change-field.title',
      body: 'tours.getting-started-variants.step.change-field.body',
      where: 'tours.getting-started-variants.step.change-field.where',
      doneWhen: isFieldMarkShown,
      picture: 'change-field',
      showMe: [
        {
          kind: 'action',
          targets: [{selector: '[data-testid="form-view"]'}],
          text: 'tours.getting-started-variants.step.change-field.show-me.1',
          doneWhen: isFieldMarkShown,
        },
        {
          kind: 'surface',
          targets: [
            {
              selector:
                '[data-testid="base-variant-diff-indicator"], [data-testid="base-variant-diff-mark"]',
            },
          ],
          text: 'tours.getting-started-variants.step.change-field.show-me.2',
        },
      ],
    },
    {
      id: 'compare-default',
      anchors: ['document-compare-versions', 'document-group-inventory-button'],
      title: 'tours.getting-started-variants.step.compare-default.title',
      body: 'tours.getting-started-variants.step.compare-default.body',
      where: 'tours.getting-started-variants.step.compare-default.where',
      doneWhen: isCompareViewOpen,
      picture: 'compare',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'document-group-inventory-button'}],
          text: 'tours.getting-started-variants.step.compare-default.show-me.1',
        },
        {
          kind: 'action',
          targets: [{anchor: 'document-compare-versions'}],
          text: 'tours.getting-started-variants.step.compare-default.show-me.2',
          doneWhen: isCompareViewOpen,
        },
        {
          kind: 'surface',
          targets: [
            {selector: '[data-testid="diffView-document-panel-portal"]'},
            {selector: '[role="dialog"]'},
          ],
          text: 'tours.getting-started-variants.step.compare-default.show-me.3',
        },
      ],
    },
    {
      id: 'find-in-list',
      anchors: ['document-list'],
      title: 'tours.getting-started-variants.step.find-in-list.title',
      body: 'tours.getting-started-variants.step.find-in-list.body',
      where: 'tours.getting-started-variants.step.find-in-list.where',
      doneWhen: isWithVariantSectionShown,
      picture: 'group-list',
      showMe: [
        {
          kind: 'action',
          targets: [
            {
              selector:
                '[data-testid="document-list-pane"] [data-testid="pane-context-menu-button"]',
            },
          ],
          text: 'tours.getting-started-variants.step.find-in-list.show-me.1',
        },
        {
          kind: 'action',
          targets: [
            {selector: '[data-testid="action-groupbyvariant"]'},
            {selector: '[role="menu"]'},
          ],
          text: 'tours.getting-started-variants.step.find-in-list.show-me.2',
          doneWhen: isWithVariantSectionShown,
        },
        {
          kind: 'surface',
          targets: [{anchor: 'document-list'}, {selector: '[data-testid="document-list-pane"]'}],
          text: 'tours.getting-started-variants.step.find-in-list.show-me.3',
        },
      ],
    },
    {
      id: 'publish-variant',
      anchors: ['document-publish-action'],
      title: 'tours.getting-started-variants.step.publish-variant.title',
      body: 'tours.getting-started-variants.step.publish-variant.body',
      where: 'tours.getting-started-variants.step.publish-variant.where',
      doneWhen: isVariantJustPublished,
      picture: 'publish',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'document-publish-action'}],
          text: 'tours.getting-started-variants.step.publish-variant.show-me.1',
          doneWhen: isVariantJustPublished,
        },
      ],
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
      picture: 'release',
      showMe: [
        {
          kind: 'action',
          targets: [{anchor: 'document-version-menu'}, {anchor: 'document-releases-menu'}],
          text: 'tours.getting-started-variants.step.add-to-release.show-me.1',
        },
        {
          kind: 'action',
          targets: [{selector: '[role="menu"]'}],
          text: 'tours.getting-started-variants.step.add-to-release.show-me.2',
          doneWhen: isReleasePerspective,
        },
      ],
    },
    {
      id: 'clean-up',
      optional: true,
      title: 'tours.getting-started-variants.step.clean-up.title',
      body: 'tours.getting-started-variants.step.clean-up.body',
      where: 'tours.getting-started-variants.step.clean-up.where',
      picture: 'clean-up',
      showMe: [
        {
          kind: 'action',
          targets: [{selector: '[data-testid="action-menu-button"]'}],
          text: 'tours.getting-started-variants.step.clean-up.show-me.1',
        },
        {
          kind: 'action',
          targets: [{selector: '[role="menu"]'}],
          text: 'tours.getting-started-variants.step.clean-up.show-me.2',
        },
        {
          kind: 'action',
          targets: [{anchor: 'navbar-tool-variants'}],
          text: 'tours.getting-started-variants.step.clean-up.show-me.3',
        },
        {
          kind: 'action',
          targets: [
            {selector: '[data-testid="variant-definitions-table"] [data-testid="table-row"]'},
          ],
          text: 'tours.getting-started-variants.step.clean-up.show-me.4',
          doneWhen: isOnVariantDefinitionPage,
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="variant-detail-menu-button"]'}],
          text: 'tours.getting-started-variants.step.clean-up.show-me.5',
        },
        {
          kind: 'action',
          targets: [{selector: '[data-testid="delete-variant-menu-item"]'}],
          text: 'tours.getting-started-variants.step.clean-up.show-me.6',
        },
      ],
    },
  ],
}
