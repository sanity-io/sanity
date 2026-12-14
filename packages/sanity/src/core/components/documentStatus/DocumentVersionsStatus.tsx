import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {StudioCard} from '../../astryx'
import {useDocumentVersionTitle} from '../../hooks/useDocumentVersionTitle'
import {useRelativeTime} from '../../hooks/useRelativeTime'
import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useDocumentVersions} from '../../releases/hooks/useDocumentVersions'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {useWorkspace} from '../../studio/workspace'
import {type SystemVariant} from '../../variants/types'
import {DocumentVersionIcons} from './DocumentVersionIcons'
import {getDocumentVersionStatusTimestampKey} from './getDocumentVersionStatusTimestampKey'
import {GroupedDocumentVersionsStatus} from './GroupedDocumentVersionsStatus'
import {
  type DocumentVersionStatusItem,
  groupDocumentVersionsForStatus,
  SHOW_AGENT_VERSIONS_IN_STATUS,
} from './sortDocumentVersionsForStatus'

const styles = stylex.create({
  loading: {
    padding: primitives['--sanity-space-2'],
  },
  item: {
    paddingBlock: 2,
  },
  titleStack: {
    minWidth: 0,
    width: '100%',
  },
  updatedAt: {
    color: 'var(--card-muted-fg-color)',
    flex: 'none',
    whiteSpace: 'nowrap',
  },
  iconBox: {
    paddingRight: primitives['--sanity-space-2'],
  },
})

const NO_VARIANTS = new Map<string, SystemVariant>()

/**
 * Displays document status for all of the versions of a given document.
 *
 * With variants enabled it shows `GroupedDocumentVersionsStatus` instead, which groups the
 * versions by variant definition.
 *
 * @internal
 */
export function DocumentVersionsStatus({documentGroupId}: {documentGroupId: string}) {
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  if (variantsEnabled) {
    return <GroupedDocumentVersionsStatus documentGroupId={documentGroupId} />
  }

  return <VersionStatusList documentGroupId={documentGroupId} />
}

function VersionStatusList({documentGroupId}: {documentGroupId: string}) {
  const {t} = useTranslation()
  const {byId: releasesById} = useActiveReleases()
  const {loading, versions} = useDocumentVersions({documentId: documentGroupId})

  const versionGroups = useMemo(
    () =>
      groupDocumentVersionsForStatus(versions, releasesById, NO_VARIANTS, {
        variantsEnabled: false,
        showAgentVersions: SHOW_AGENT_VERSIONS_IN_STATUS,
      }),
    [releasesById, versions],
  )

  if (loading) {
    return (
      <div {...stylex.props(styles.loading)}>
        <Text as="div" color="secondary" hasCapsize type="supporting">
          {t('common.loading')}
        </Text>
      </div>
    )
  }

  return (
    <VStack gap={1}>
      {versionGroups.map((group, groupIndex, allGroups) => (
        <StudioCard
          borderBottom={groupIndex < allGroups.length - 1}
          key={group.variantId ?? 'default'}
          paddingBottom={groupIndex < allGroups.length - 1 ? 1 : 0}
        >
          {group.items.map((item) => (
            <VersionStatus key={item.version._id} {...item} />
          ))}
        </StudioCard>
      ))}
    </VStack>
  )
}

function VersionStatus({version}: DocumentVersionStatusItem) {
  const {t} = useTranslation()
  const schema = useSchema()
  const liveEdit = Boolean(version._type && schema.get(version._type)?.liveEdit)

  const {title, isTruncated, fullTitle} = useDocumentVersionTitle({version})

  const updatedAt = useRelativeTime(version._updatedAt, {
    minimal: true,
    useTemporalPhrase: true,
  })
  const timestampLabel = t(getDocumentVersionStatusTimestampKey(version, liveEdit), {
    date: updatedAt,
  })

  return (
    <div {...stylex.props(styles.item)}>
      <HStack gap={2} justify="between" paddingBlock={2}>
        <VStack gap={2} xstyle={styles.titleStack}>
          <div title={isTruncated ? fullTitle : undefined}>
            <Text as="div" color="inherit" hasCapsize type="label">
              {title}
            </Text>
          </div>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.updatedAt}>
            {timestampLabel}
          </Text>
        </VStack>
        <div {...stylex.props(styles.iconBox)}>
          <DocumentVersionIcons version={version} />
        </div>
      </HStack>
    </div>
  )
}
