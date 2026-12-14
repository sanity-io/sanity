import {DocumentsIcon} from '@sanity/icons/Documents'
import {ResetIcon} from '@sanity/icons/Reset'
import {Text} from '@sanity/ui'
import {useCallback, useMemo, useState} from 'react'
import {type SystemVariant, useListFormat, usePerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Flex} from 'ui5'

import {useDocumentVersions} from '../../../../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../../../../core/releases/store/useActiveReleases'
import {LATEST, PUBLISHED} from '../../../../../../../core/releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {isAgentBundleName} from '../../../../../../../core/store/agent/createAgentBundlesStore'
import {useAgentVersionDisplay} from '../../../../../../../core/store/agent/useAgentVersionDisplay'
import {
  getPublishedId,
  getVersionFromId,
  getVersionId,
} from '../../../../../../../core/util/draftUtils'
import {VariantMark} from '../../../../../../../core/variants/components/VariantMark'
import {useAllVariants} from '../../../../../../../core/variants/store/useAllVariants'
import {
  filterVariantsForSearch,
  getVariantId,
  getVariantTitle,
  isDefaultVariant,
} from '../../../../../../../core/variants/tool/util'
import {parseVariantStickyParam} from '../../../../../../../core/variants/util/variantSelection'
import {
  DEFAULT_VARIANT_TYPE_KEY,
  getVariantType,
} from '../../../../../../../core/variants/util/variantType'
import {MenuItem} from '../../../../../../../ui-components/menuItem/MenuItem'
import {Tooltip} from '../../../../../../../ui-components/tooltip/Tooltip'
import {usePerspectiveNavigator} from '../../../../../../hooks/usePerspectiveNavigator'
import {structureLocaleNamespace} from '../../../../../../i18n'
import {useDocumentPane} from '../../../../useDocumentPane'
import {usePaneVariant} from '../../../../usePaneVariant'
import {DropdownButton} from '../DropdownButton'
import {DocumentNavigationMenu} from '../menu/DocumentNavigationMenu'
import {menuDivider, versionCount} from './DocumentVariantsMenu.css'
import {getDocumentVariantBundles} from './getDocumentVariantBundles'
import {useSelectedVariant} from './useSelectedVariant'

/** The number of versions, naming their bundles in a tooltip. */
function VersionCount(props: {bundleTitles: string[]}) {
  const {bundleTitles} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const listFormat = useListFormat({type: 'unit', style: 'short'})

  return (
    <Tooltip
      content={
        <Text size={1} as="div">
          {t('document-panel-navigation.variants.versions-tooltip', {
            count: bundleTitles.length,
            bundles: listFormat.format(bundleTitles),
          })}
        </Text>
      }
      placement="top"
      portal
    >
      <Flex alignItems="center" gap={2}>
        <Text muted size={1} className={versionCount} data-testid="variant-version-count">
          {bundleTitles.length}
        </Text>
        <Text muted size={0}>
          <DocumentsIcon />
        </Text>
      </Flex>
    </Tooltip>
  )
}

function VariantMenuItem(props: {
  /** Titles of the bundles the variant has a version in. */
  bundleTitles: string[] | undefined
  isSelected: boolean
  onSelect: (variant: SystemVariant) => void
  variant: SystemVariant
}) {
  const {bundleTitles, isSelected, onSelect, variant} = props
  const handleClick = useCallback(() => onSelect(variant), [onSelect, variant])
  const hasVersions = bundleTitles !== undefined && bundleTitles.length > 0

  return (
    <MenuItem
      aria-checked={isSelected}
      data-testid={`document-variant-${variant._id}`}
      icon={<VariantMark fill={hasVersions ? 'filled' : 'outline'} size="row" />}
      iconRight={hasVersions ? <VersionCount bundleTitles={bundleTitles} /> : undefined}
      onClick={handleClick}
      pressed={isSelected}
      role="menuitemradio"
      selected={isSelected}
      text={getVariantTitle(variant)}
    />
  )
}

/**
 * Version ids for the agent bundles on this document, one per bundle name, in version order.
 * Variant versions have opaque ids, so each id is the one that bundle would have outside a
 * variant. `useAgentVersionDisplay` reads the bundle name from it.
 */
function agentBundleVersionIds(versions: VersionInfoDocumentStub[], groupId: string): string[] {
  const seen = new Set<string>()
  const versionIds: string[] = []
  for (const version of versions) {
    const bundleId = version._system.bundleId
    if (!bundleId || !isAgentBundleName(bundleId) || seen.has(bundleId)) continue
    seen.add(bundleId)
    versionIds.push(getVersionId(groupId, bundleId))
  }
  return versionIds
}

/** Drops every agent bundle except the one `useAgentVersionDisplay` kept. */
function withoutOtherAgentBundles(
  bundles: string[],
  visibleAgentBundleId: string | undefined,
): string[] {
  return bundles.filter((bundle) => !isAgentBundleName(bundle) || bundle === visibleAgentBundleId)
}

/**
 * Picks the variant of the default type the studio is working in. Lists Default, the variants the
 * document has versions in, with a count of those versions, and the other variants. Picking one
 * shows it in this pane only (the navbar picks the variant for every pane), and closes the
 * scheduled draft open in this pane. The mark says which: an outline while the pane follows the
 * navbar, filled while it shows a variant of its own, with "Follow the navbar" to go back.
 *
 * @internal
 */
export function DocumentVariantsMenu(
  props: {
    /**
     * A "Variant" label sits before the menu, so the trigger needs not say "Variants": with no
     * variant selected it names Default, the version in view.
     */
    labelled?: boolean
  } = {},
) {
  const {labelled = false} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const {documentId} = useDocumentPane()
  const {data: variants} = useAllVariants()
  const {versions} = useDocumentVersions({documentId})
  const {data: activeReleases} = useActiveReleases()
  const {selectedPerspectiveName} = usePerspective()
  const selectedVariant = useSelectedVariant(DEFAULT_VARIANT_TYPE_KEY)
  const {setVariant} = usePerspectiveNavigator()
  const {local, globalVariant, follow} = usePaneVariant()
  const [filterQuery, setFilterQuery] = useState('')
  const groupId = getPublishedId(documentId)

  const typeVariants = useMemo(
    () => variants.filter((variant) => getVariantType(variant) === DEFAULT_VARIANT_TYPE_KEY),
    [variants],
  )
  const {defaultBundles, variantBundles} = useMemo(
    () => getDocumentVariantBundles(versions),
    [versions],
  )
  const agentVersionIds = useMemo(
    () => agentBundleVersionIds(versions, groupId),
    [groupId, versions],
  )
  const {filteredVersionIds, getVersionDisplay} = useAgentVersionDisplay(
    agentVersionIds,
    selectedPerspectiveName,
  )
  const visibleAgentBundleId = filteredVersionIds[0]
    ? getVersionFromId(filteredVersionIds[0])
    : undefined
  const visibleDefaultBundles = useMemo(
    () => withoutOtherAgentBundles(defaultBundles, visibleAgentBundleId),
    [defaultBundles, visibleAgentBundleId],
  )
  const visibleVariantBundles = useMemo(() => {
    const visible = new Map<string, string[]>()
    for (const [variantId, bundles] of variantBundles) {
      const kept = withoutOtherAgentBundles(bundles, visibleAgentBundleId)
      if (kept.length > 0) visible.set(variantId, kept)
    }
    return visible
  }, [variantBundles, visibleAgentBundleId])
  const documentVariantCount = useMemo(
    () => typeVariants.filter((variant) => visibleVariantBundles.has(variant._id)).length,
    [typeVariants, visibleVariantBundles],
  )

  const releaseTitles = useMemo(
    () =>
      new Map(
        activeReleases.map((release) => [
          getReleaseIdFromReleaseDocumentId(release._id),
          release.metadata.title || tStudio('release.placeholder-untitled-release'),
        ]),
      ),
    [activeReleases, tStudio],
  )
  const getBundleTitles = useCallback(
    (bundles: string[]) =>
      bundles.map((bundle) => {
        if (bundle === PUBLISHED) return tStudio('release.chip.published')
        if (bundle === LATEST) return tStudio('release.chip.draft')
        if (isAgentBundleName(bundle)) {
          return (
            getVersionDisplay(getVersionId(groupId, bundle))?.displayName ??
            tStudio('version.agent-bundle.proposed-changes')
          )
        }
        return releaseTitles.get(bundle) ?? bundle
      }),
    [getVersionDisplay, groupId, releaseTitles, tStudio],
  )
  const defaultBundleTitles = useMemo(
    () => getBundleTitles(visibleDefaultBundles),
    [getBundleTitles, visibleDefaultBundles],
  )

  const defaultLabel = tStudio('navbar.variant.default')
  const filteredVariants = useMemo(
    () => filterVariantsForSearch(typeVariants, filterQuery, defaultLabel),
    [defaultLabel, filterQuery, typeVariants],
  )
  const showDefault = filteredVariants.some(isDefaultVariant)
  const {documentVariants, otherVariants} = useMemo(() => {
    const inDocument: SystemVariant[] = []
    const others: SystemVariant[] = []
    for (const variant of filteredVariants) {
      if (isDefaultVariant(variant)) continue
      if (visibleVariantBundles.has(variant._id)) {
        inDocument.push(variant)
      } else {
        others.push(variant)
      }
    }
    return {documentVariants: inDocument, otherVariants: others}
  }, [filteredVariants, visibleVariantBundles])

  const handleSelectDefault = useCallback(() => {
    setVariant({type: DEFAULT_VARIANT_TYPE_KEY, variantId: undefined})
    setFilterQuery('')
  }, [setVariant])

  const handleSelectVariant = useCallback(
    (variant: SystemVariant) => {
      setVariant({type: DEFAULT_VARIANT_TYPE_KEY, variantId: variant._id})
      setFilterQuery('')
    },
    [setVariant],
  )

  const handleFollow = useCallback(() => {
    follow()
    setFilterQuery('')
  }, [follow])

  if (typeVariants.length === 0) {
    return null
  }

  // The variant the navbar picked, which the pane shows again once it follows
  const navbarVariantName = parseVariantStickyParam(globalVariant).find(
    (selection) => selection.type === DEFAULT_VARIANT_TYPE_KEY,
  )?.name
  const navbarVariant = navbarVariantName
    ? typeVariants.find((variant) => getVariantId(variant._id) === navbarVariantName)
    : undefined
  const followItem = local ? (
    <MenuItem
      data-testid="document-variant-follow-navbar"
      icon={ResetIcon}
      onClick={handleFollow}
      __unstable_subtitle={t('document-panel-navigation.variants.follow-navbar-subtitle', {
        variant: navbarVariant ? getVariantTitle(navbarVariant) : defaultLabel,
      })}
      text={t('document-panel-navigation.variants.follow-navbar')}
    />
  ) : null

  const isDefaultSelected = !selectedVariant
  const renderVariantItem = (variant: SystemVariant) => {
    const bundles = visibleVariantBundles.get(variant._id)
    return (
      <VariantMenuItem
        bundleTitles={bundles ? getBundleTitles(bundles) : undefined}
        isSelected={selectedVariant?._id === variant._id}
        key={variant._id}
        onSelect={handleSelectVariant}
        variant={variant}
      />
    )
  }

  return (
    <>
      <DocumentNavigationMenu
        testId="document-variants-menu"
        button={
          <DropdownButton
            aria-description={
              local ? t('document-panel-navigation.variants.local-description') : undefined
            }
            data-local={local ? '' : undefined}
            data-testid="document-variants-menu-button"
            icon={<VariantMark fill={local ? 'filled' : 'outline'} size="inline" />}
            onClear={selectedVariant ? handleSelectDefault : undefined}
            tone="suggest"
            text={
              selectedVariant
                ? getVariantTitle(selectedVariant)
                : labelled
                  ? defaultLabel
                  : t('document-panel-navigation.variants.button.text')
            }
          />
        }
        filterPlaceholder={t('document-panel-navigation.variants.filter-placeholder')}
        filterQuery={filterQuery}
        onFilterChange={setFilterQuery}
        leadingItems={
          followItem || showDefault ? (
            <>
              {followItem}
              {showDefault ? (
                <MenuItem
                  aria-checked={isDefaultSelected}
                  data-testid="document-variant-default"
                  icon={
                    <VariantMark
                      fill={defaultBundleTitles.length > 0 ? 'filled' : 'outline'}
                      size="row"
                    />
                  }
                  iconRight={
                    defaultBundleTitles.length > 0 ? (
                      <VersionCount bundleTitles={defaultBundleTitles} />
                    ) : undefined
                  }
                  onClick={handleSelectDefault}
                  pressed={isDefaultSelected}
                  role="menuitemradio"
                  selected={isDefaultSelected}
                  text={defaultLabel}
                />
              ) : null}
            </>
          ) : null
        }
        sections={[
          {
            key: 'document',
            label: t('document-panel-navigation.variants.section.of-document', {
              count: documentVariantCount,
            }),
            // Hidden when the document has no variants: the menu then lists "Other variants" only.
            items: documentVariants.map(renderVariantItem),
          },
          {
            key: 'other',
            label: t('document-panel-navigation.variants.section.other'),
            items: otherVariants.map(renderVariantItem),
          },
        ]}
      />
      <div aria-hidden className={menuDivider} data-testid="document-variants-menu-divider" />
    </>
  )
}
