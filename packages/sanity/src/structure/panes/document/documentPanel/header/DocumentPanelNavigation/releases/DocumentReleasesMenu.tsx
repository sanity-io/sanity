import {type ReleaseDocument} from '@sanity/client'
import {DotIcon} from '@sanity/icons/Dot'
import {useCallback, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useGetDefaultPerspective} from '../../../../../../../core/perspective/useGetDefaultPerspective'
import {
  ReleaseAvatar,
  ReleaseAvatarIcon,
} from '../../../../../../../core/releases/components/ReleaseAvatar'
import {useFormatRelativeLocalePublishDate} from '../../../../../../../core/releases/hooks/useFormatRelativeLocalePublishDate'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../../../core/releases/util/getReleaseTone'
import {MenuItem} from '../../../../../../../ui-components/menuItem/MenuItem'
import {usePerspectiveNavigator} from '../../../../../../hooks/usePerspectiveNavigator'
import {structureLocaleNamespace} from '../../../../../../i18n'
import {DropdownButton} from '../DropdownButton'
import {DocumentNavigationMenu} from '../menu/DocumentNavigationMenu'
import {useDocumentReleases} from './useDocumentReleases'

/** @internal */
export function ReleaseMenuItem(props: {
  isSelected: boolean
  onSelect: (release: ReleaseDocument) => void
  release: ReleaseDocument
}) {
  const {isSelected, onSelect, release} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const formatPublishDate = useFormatRelativeLocalePublishDate()
  const handleClick = useCallback(() => onSelect(release), [onSelect, release])

  const title = release.metadata.title || tStudio('release.placeholder-untitled-release')
  const hasPublishDate =
    release.metadata.releaseType === 'scheduled' &&
    Boolean(release.publishAt || release.metadata.intendedPublishAt)

  return (
    <MenuItem
      data-testid={`document-release-${getReleaseIdFromReleaseDocumentId(release._id)}`}
      icon={<ReleaseAvatar padding={0} release={release} />}
      onClick={handleClick}
      pressed={isSelected}
      selected={isSelected}
      text={
        hasPublishDate
          ? t('document-panel-navigation.releases.item.title-with-date', {
              title,
              date: formatPublishDate(release),
            })
          : title
      }
    />
  )
}

/**
 * Picks the release the studio is working in. Lists the releases the selected variant of the
 * document (Default when none is selected) has a version in, and the other releases. Picking one
 * changes the global perspective. Renders only when releases are enabled and at least one exists.
 *
 * @internal
 */
export function DocumentReleasesMenu() {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const defaultPerspective = useGetDefaultPerspective()
  const {navigate} = usePerspectiveNavigator()
  const [filterQuery, setFilterQuery] = useState('')
  const {
    available,
    documentReleaseCount,
    documentReleases,
    otherReleases,
    selectedRelease,
    selectedReleaseId,
  } = useDocumentReleases(filterQuery)

  const handleSelectRelease = useCallback(
    (release: ReleaseDocument) => {
      navigate(release)
      setFilterQuery('')
    },
    [navigate],
  )
  const handleClear = useCallback(
    () => navigate(defaultPerspective),
    [defaultPerspective, navigate],
  )

  if (!available) {
    return null
  }

  const untitledRelease = tStudio('release.placeholder-untitled-release')
  const renderReleaseItem = (release: ReleaseDocument) => (
    <ReleaseMenuItem
      isSelected={getReleaseIdFromReleaseDocumentId(release._id) === selectedReleaseId}
      key={release._id}
      onSelect={handleSelectRelease}
      release={release}
    />
  )

  return (
    <DocumentNavigationMenu
      testId="document-releases-menu"
      button={
        <DropdownButton
          data-testid="document-releases-menu-button"
          data-tour-anchor="document-releases-menu"
          icon={
            selectedRelease ? <ReleaseAvatarIcon release={selectedRelease} size="small" /> : DotIcon
          }
          onClear={selectedRelease ? handleClear : undefined}
          tone={selectedRelease ? getReleaseTone(selectedRelease) : undefined}
          text={
            selectedRelease
              ? selectedRelease.metadata.title || untitledRelease
              : t('document-panel-navigation.releases.button.text')
          }
        />
      }
      filterPlaceholder={t('document-panel-navigation.releases.filter-placeholder')}
      filterQuery={filterQuery}
      onFilterChange={setFilterQuery}
      sections={[
        {
          key: 'document',
          label: t('document-panel-navigation.releases.section.with-document', {
            count: documentReleaseCount,
          }),
          // Hidden when the document is in no release: the menu then lists "Other releases" only.
          items: documentReleases.map(renderReleaseItem),
        },
        {
          key: 'other',
          // Invites the pick: picking a release opens it, where the banner offers to add the
          // document. "More" once the section above lists releases the document is already in.
          label: t(
            documentReleaseCount > 0
              ? 'document-panel-navigation.releases.section.add-to-more'
              : 'document-panel-navigation.releases.section.add-to',
          ),
          items: otherReleases.map(renderReleaseItem),
        },
      ]}
    />
  )
}
