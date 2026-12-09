import {type ReleaseDocument} from '@sanity/client'
import {DotIcon} from '@sanity/icons/Dot'
import {useCallback, useState} from 'react'
import {type TargetPerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useGetDefaultPerspective} from '../../../../../../../core/perspective/useGetDefaultPerspective'
import {ReleaseAvatarIcon} from '../../../../../../../core/releases/components/ReleaseAvatar'
import {LATEST, PUBLISHED} from '../../../../../../../core/releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../../../core/releases/util/getReleaseTone'
import {MenuItem} from '../../../../../../../ui-components/menuItem/MenuItem'
import {structureLocaleNamespace} from '../../../../../../i18n'
import {type NavigationBadges, type NavigationBadgeState} from '../badges/useNavigationBadges'
import {DropdownButton} from '../DropdownButton'
import {DocumentNavigationMenu} from '../menu/DocumentNavigationMenu'
import {ReleaseMenuItem} from '../releases/DocumentReleasesMenu'
import {useDocumentReleases} from '../releases/useDocumentReleases'

function VersionMenuItem(props: {
  perspective: TargetPerspective
  onSelect: (perspective: TargetPerspective) => void
  state: NavigationBadgeState
  testId: string
  text: string
}) {
  const {perspective, onSelect, state, testId, text} = props
  const handleClick = useCallback(() => onSelect(perspective), [onSelect, perspective])

  return (
    <MenuItem
      data-active={state.active ? '' : undefined}
      data-testid={testId}
      // A bundle the selected variant has no version in keeps a plain dot, as its badge did
      icon={state.active ? <ReleaseAvatarIcon release={perspective} /> : DotIcon}
      onClick={handleClick}
      pressed={state.selected}
      selected={state.selected}
      text={text}
    />
  )
}

/**
 * Picks the version of the document the studio is working in, from one menu: Published, Draft
 * (when the document has a draft model) and the releases, the ones the selected variant has a
 * version in first. It replaces the Published and Draft badges and the releases menu. Picking
 * any of them changes the global perspective; the selected variant stays as it is.
 *
 * @internal
 */
export function DocumentVersionMenu(
  props: Pick<NavigationBadges, 'draft' | 'navigate' | 'published'>,
) {
  const {draft, navigate, published} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const defaultPerspective = useGetDefaultPerspective()
  const [filterQuery, setFilterQuery] = useState('')
  const releases = useDocumentReleases(filterQuery)

  const handleSelect = useCallback(
    (perspective: TargetPerspective) => {
      navigate(perspective)
      setFilterQuery('')
    },
    [navigate],
  )
  const handleSelectRelease = useCallback(
    (release: ReleaseDocument) => handleSelect(release),
    [handleSelect],
  )
  const handleClear = useCallback(
    () => navigate(defaultPerspective),
    [defaultPerspective, navigate],
  )

  const publishedText = tStudio('release.chip.published')
  const draftText = tStudio('release.chip.draft')
  const untitledRelease = tStudio('release.placeholder-untitled-release')
  const query = filterQuery.trim().toLowerCase()
  const matches = (text: string) => !query || text.toLowerCase().includes(query)

  const {selectedRelease, selectedReleaseId} = releases
  const renderReleaseItem = (release: ReleaseDocument) => (
    <ReleaseMenuItem
      isSelected={getReleaseIdFromReleaseDocumentId(release._id) === selectedReleaseId}
      key={release._id}
      onSelect={handleSelectRelease}
      release={release}
    />
  )

  // The trigger names the version in view. A release can be cleared back to the default
  // perspective; Published and Draft are picked, not cleared. Another bundle (an agent's, a
  // scheduled draft) has its own control, and the trigger then reads "Versions".
  let button
  if (selectedRelease) {
    button = (
      <DropdownButton
        data-testid="document-version-menu-button"
        data-tour-anchor="document-version-menu"
        icon={<ReleaseAvatarIcon release={selectedRelease} size="small" />}
        onClear={handleClear}
        text={selectedRelease.metadata.title || untitledRelease}
        tone={getReleaseTone(selectedRelease)}
      />
    )
  } else if (published.selected || draft?.selected) {
    const perspective = published.selected ? PUBLISHED : LATEST
    button = (
      <DropdownButton
        data-testid="document-version-menu-button"
        data-tour-anchor="document-version-menu"
        icon={<ReleaseAvatarIcon release={perspective} size="small" />}
        text={published.selected ? publishedText : draftText}
      />
    )
  } else {
    button = (
      <DropdownButton
        data-testid="document-version-menu-button"
        data-tour-anchor="document-version-menu"
        icon={DotIcon}
        text={t('document-panel-navigation.versions.button.text')}
      />
    )
  }

  const leadingItems = [
    matches(publishedText) ? (
      <VersionMenuItem
        key="published"
        onSelect={handleSelect}
        perspective={PUBLISHED}
        state={published}
        testId="document-version-published"
        text={publishedText}
      />
    ) : null,
    draft && matches(draftText) ? (
      <VersionMenuItem
        key="draft"
        onSelect={handleSelect}
        perspective={LATEST}
        state={draft}
        testId="document-version-draft"
        text={draftText}
      />
    ) : null,
  ].filter(Boolean)

  return (
    <DocumentNavigationMenu
      testId="document-version-menu"
      button={button}
      filterPlaceholder={t('document-panel-navigation.versions.filter-placeholder')}
      filterQuery={filterQuery}
      onFilterChange={setFilterQuery}
      leadingItems={leadingItems.length > 0 ? leadingItems : undefined}
      sections={
        releases.available
          ? [
              {
                key: 'document',
                label: t('document-panel-navigation.releases.section.with-document', {
                  count: releases.documentReleaseCount,
                }),
                items: releases.documentReleases.map(renderReleaseItem),
              },
              {
                key: 'other',
                label: t(
                  releases.documentReleaseCount > 0
                    ? 'document-panel-navigation.releases.section.add-to-more'
                    : 'document-panel-navigation.releases.section.add-to',
                ),
                items: releases.otherReleases.map(renderReleaseItem),
              },
            ]
          : []
      }
    />
  )
}
