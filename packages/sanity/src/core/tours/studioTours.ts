import {type StudioTour} from './types'

/**
 * The document header with variants: the variant menu, the Published and Draft badges and the
 * releases menu, where the row of version chips used to be.
 */
const documentHeaderVariantsTour: StudioTour = {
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
const navbarPerspectiveTour: StudioTour = {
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
 * Every tour Studio knows about, in the order the Tours menu lists them and auto-start tries
 * them. A feature that changes a pattern adds its tour here and marks the elements it points at
 * with `data-tour-anchor`.
 *
 * @internal
 */
export const STUDIO_TOURS: readonly StudioTour[] = [
  documentHeaderVariantsTour,
  navbarPerspectiveTour,
]
