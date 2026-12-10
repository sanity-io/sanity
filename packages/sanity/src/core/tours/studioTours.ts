import {gettingStartedVariantsGuide} from './guides/gettingStartedVariants'
import {type StudioChangeTour, type StudioTour} from './types'

/**
 * The document header with variants: the variant menu, the Published and Draft badges and the
 * releases menu, where the row of version chips used to be.
 */
const documentHeaderVariantsTour: StudioChangeTour = {
  id: 'variants-document-header',
  title: 'tours.variants-document-header.title',
  description: 'tours.variants-document-header.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      anchor: 'document-header-navigation',
      title: 'tours.variants-document-header.step.navigation.title',
      body: 'tours.variants-document-header.step.navigation.body',
      previously: 'tours.variants-document-header.step.navigation.previously',
    },
    {
      anchor: 'document-variants-menu',
      title: 'tours.variants-document-header.step.variants-menu.title',
      body: 'tours.variants-document-header.step.variants-menu.body',
    },
    {
      anchor: 'document-releases-menu',
      title: 'tours.variants-document-header.step.releases-menu.title',
      body: 'tours.variants-document-header.step.releases-menu.body',
      previously: 'tours.variants-document-header.step.releases-menu.previously',
    },
  ],
}

/** The navbar perspective pickers with variants: a variant chip and a releases chip. */
const navbarPerspectiveTour: StudioChangeTour = {
  id: 'variants-navbar-perspective',
  title: 'tours.variants-navbar-perspective.title',
  description: 'tours.variants-navbar-perspective.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      anchor: 'navbar-variants-menu',
      title: 'tours.variants-navbar-perspective.step.variants-menu.title',
      body: 'tours.variants-navbar-perspective.step.variants-menu.body',
    },
    {
      anchor: 'navbar-releases-menu',
      title: 'tours.variants-navbar-perspective.step.releases-menu.title',
      body: 'tours.variants-navbar-perspective.step.releases-menu.body',
      previously: 'tours.variants-navbar-perspective.step.releases-menu.previously',
    },
  ],
}

/**
 * The regrouped navbar (open beta follow-up): tools beside the workspace, search and new document
 * on the right, then the perspective menu. Its anchors exist only with that layout.
 */
const navbarRegroupedTour: StudioChangeTour = {
  id: 'navbar-regrouped',
  title: 'tours.navbar-regrouped.title',
  description: 'tours.navbar-regrouped.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      anchor: 'navbar-tools',
      title: 'tours.navbar-regrouped.step.tools.title',
      body: 'tours.navbar-regrouped.step.tools.body',
      previously: 'tours.navbar-regrouped.step.tools.previously',
    },
    {
      anchor: 'navbar-actions',
      title: 'tours.navbar-regrouped.step.actions.title',
      body: 'tours.navbar-regrouped.step.actions.body',
      previously: 'tours.navbar-regrouped.step.actions.previously',
    },
    {
      anchor: 'navbar-releases-menu',
      title: 'tours.navbar-regrouped.step.perspective.title',
      body: 'tours.navbar-regrouped.step.perspective.body',
      previously: 'tours.navbar-regrouped.step.perspective.previously',
    },
  ],
}

/**
 * Variant and Version in the document header (open beta follow-ups): the variant is picked only
 * in the document, and Published, Draft and the releases share one menu.
 */
const documentVariantVersionTour: StudioChangeTour = {
  id: 'document-variant-version',
  title: 'tours.document-variant-version.title',
  description: 'tours.document-variant-version.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      anchor: 'document-header-navigation',
      title: 'tours.document-variant-version.step.variant.title',
      body: 'tours.document-variant-version.step.variant.body',
      previously: 'tours.document-variant-version.step.variant.previously',
    },
    {
      anchor: 'document-version-menu',
      title: 'tours.document-variant-version.step.version.title',
      body: 'tours.document-variant-version.step.version.body',
      previously: 'tours.document-variant-version.step.version.previously',
    },
  ],
}

/** Group by variant in a document list's menu (open beta follow-up). */
const groupByVariantTour: StudioChangeTour = {
  id: 'document-list-group-by-variant',
  title: 'tours.document-list-group-by-variant.title',
  description: 'tours.document-list-group-by-variant.description',
  isAvailable: (ctx) => ctx.variantsEnabled,
  steps: [
    {
      anchor: 'document-list',
      title: 'tours.document-list-group-by-variant.step.list.title',
      body: 'tours.document-list-group-by-variant.step.list.body',
    },
  ],
}

/**
 * Every tour Studio knows about, in the order the Tours menu lists them and auto-start tries
 * them. Guides come first; they never start on their own. A feature that changes a pattern adds its tour here and marks the elements it points at
 * with `data-tour-anchor`.
 *
 * @internal
 */
export const STUDIO_TOURS: readonly StudioTour[] = [
  gettingStartedVariantsGuide,
  navbarRegroupedTour,
  documentVariantVersionTour,
  groupByVariantTour,
  documentHeaderVariantsTour,
  navbarPerspectiveTour,
]
