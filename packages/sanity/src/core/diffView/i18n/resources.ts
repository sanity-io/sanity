import {defineLocalesResources} from '../../i18n/helpers'

/**
 * Defined locale strings for the diff view, in US English.
 *
 * @internal
 */
// oxlint-disable-next-line no-deprecated -- the locales repository finds namespaces through this helper
const diffViewLocaleStrings = defineLocalesResources('diff-view', {
  /** The error message shown when the specified document comparison mode is not supported */
  'compare-version.error.invalidModeParam':
    '"{{input}}" is not a supported document comparison mode.',
  /** The error message shown when the next document for comparison could not be extracted from the URL */
  'compare-version.error.invalidNextDocumentParam': 'The next document parameter is invalid.',
  /** The error message shown when the document comparison URL could not be parsed */
  'compare-version.error.invalidParams.title': 'Unable to compare documents',
  /** The error message shown when the previous document for comparison could not be extracted from the URL */
  'compare-version.error.invalidPreviousDocumentParam':
    'The previous document parameter is invalid.',
  /** The error message shown when releases failed to load */
  'compare-version.error.loadReleases.title': 'Failed to load releases',
  /** The error message shown when document versions or variants failed to load */
  'compare-version.error.loadVersions.title': 'Failed to load versions',
  /** The text for the tooltip when the "Compare versions" action for a document is disabled */
  'compare-versions.menu-item.disabled-reason':
    'There are no other versions of this document to compare.',
  /** The text for the "Compare versions" action for a document */
  'compare-versions.menu-item.title': 'Compare versions',
  /** The string used to label draft documents */
  'compare-versions.status.draft': 'Draft',
  /** The string used to label published documents */
  'compare-versions.status.published': 'Published',
  /** The title used when comparing versions of a document, with Content Variants on */
  'compare-versions.comparison-view.title': 'Comparison view',
  /** The title used when comparing versions of a document */
  'compare-versions.title': 'Compare versions',
  /** The next side of Compare versions before a version is picked to compare with */
  'compare-versions.empty.description': 'Pick a version above to compare with',
  /** The next side's picker in Compare versions before a version is picked */
  'compare-versions.picker.placeholder': 'Pick a version',
  /** A side's picker in Compare versions when the URL names a version that does not exist */
  'compare-versions.picker.missing': 'Missing version',
  /** A side of Compare versions whose version no longer exists */
  'compare-versions.missing-version': 'This version no longer exists. Pick another one above.',
  /** The label before the left side's picker in Compare versions: the version the other side is compared against */
  'compare-versions.side.reference': 'Reference',
  /** The label before the right side's picker in Compare versions: the version whose changes are marked */
  'compare-versions.side.compared': 'Comparing with',
})

/**
 * @internal
 */
export type DiffViewLocaleResourceKeys = keyof typeof diffViewLocaleStrings

export default diffViewLocaleStrings
