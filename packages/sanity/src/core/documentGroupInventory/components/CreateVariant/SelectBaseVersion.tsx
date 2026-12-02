import {type ReleaseDocument} from '@sanity/client'
import DocumentsIcon from '@sanity/icons/Documents'
import {type ComponentType} from 'react'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {ReleaseAvatarIcon} from '../../../releases/components/ReleaseAvatar'
import {type VersionInfoDocumentStub} from '../../../releases/store/types'
import {isAgentBundleName} from '../../../store/agent/createAgentBundlesStore'
import {getVersionFromId} from '../../../util/draftUtils'
import {readVersionType} from '../../../util/versionsUtils'
import {type VariantSet} from '../../machines/documentGroupInventoryMachine'
import {
  CreateVariantPicker,
  type CreateVariantPickerOption,
  TrimmedGlyph,
} from './CreateVariantPicker'

interface Props {
  /** The document group's versions, in the sets the inventory lists them in. */
  sets: VariantSet[]
  releases: ReadonlyMap<string, ReleaseDocument>
  /**
   * The version the new variant copies: the picked one, or else the one the studio falls back to.
   * `undefined` only when the document has no version at all.
   */
  value: VersionInfoDocumentStub | undefined
  /** Called with the picked version's id. */
  onChange: (versionId: string) => void
  disabled: boolean
}

export const SelectBaseVersion: ComponentType<Props> = ({
  sets,
  releases,
  value,
  onChange,
  disabled,
}) => {
  const {t} = useTranslation(studioLocaleNamespace)

  // The agent's proposed changes are not offered as a version to start from.
  const options = sets.flatMap((set) =>
    set.variants
      .filter(({document}) => !isAgentBundleName(getVersionFromId(document._id)))
      .map<CreateVariantPickerOption>((version) => ({
        key: version.id,
        text: t('document-group.create-variant.base-option', {
          variantName: version.name,
          bundleName: set.name,
        }),
        icon: <VersionIcon document={version.document} releases={releases} />,
        selectIcon: (
          <TrimmedGlyph>
            <VersionIcon document={version.document} releases={releases} />
          </TrimmedGlyph>
        ),
      })),
  )

  return (
    <CreateVariantPicker
      label={t('document-group.create-variant.form.base-label')}
      info={{
        text: t('document-group.create-variant.form.base-info'),
        label: t('document-group.create-variant.form.base-info-label'),
      }}
      testId="create-variant-base-menu"
      emptyIcon={<DocumentsGlyph />}
      options={options}
      value={
        typeof value === 'undefined'
          ? undefined
          : options.find((option) => option.key === value._id)
      }
      onChange={onChange}
      disabled={disabled}
    />
  )
}

function DocumentsGlyph() {
  return (
    <TrimmedGlyph>
      <DocumentsIcon />
    </TrimmedGlyph>
  )
}

const VersionIcon: ComponentType<{
  document: VersionInfoDocumentStub
  releases: ReadonlyMap<string, ReleaseDocument>
}> = ({document, releases}) => {
  switch (readVersionType(document)) {
    case 'draft':
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- this string is not shown to users
      return <ReleaseAvatarIcon release="drafts" />
    case 'published':
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- this string is not shown to users
      return <ReleaseAvatarIcon release="published" />
    case 'release': {
      const release = releases.get(document._system.release?._ref ?? '')
      return release ? <ReleaseAvatarIcon release={release} /> : <DocumentsIcon />
    }
    default:
      return <DocumentsIcon />
  }
}
