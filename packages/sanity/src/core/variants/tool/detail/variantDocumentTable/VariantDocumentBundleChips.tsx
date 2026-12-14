import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {IntentLink} from 'sanity/router'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../../../releases/__telemetry__/releases.telemetry'
import {ReleaseAvatarIcon} from '../../../../releases/components/ReleaseAvatar'
import {ReleaseTitle} from '../../../../releases/components/ReleaseTitle'
import {RELEASES_INTENT} from '../../../../releases/plugin'
import {getReleaseIdFromReleaseDocumentId} from '../../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {variantsLocaleNamespace} from '../../../i18n'
import {getSortedRowBundles, type ReleaseLaneKind} from '../releaseLane'
import {type VariantDocumentVersion} from '../types'

const styles = stylex.create({
  // Constrains a chip to a single line, so a long release name truncates with an ellipsis instead
  // of wrapping into a tall, heavy two-line filled badge that dominates the row
  link: {
    display: 'inline-flex',
    maxWidth: '100%',
    minWidth: 0,
    textDecoration: 'none',
  },
  clip: {
    overflow: 'hidden',
  },
  row: {
    overflow: 'hidden',
  },
  tip: {
    padding: primitives['--sanity-space-1'],
  },
  overflow: {
    display: 'inline-flex',
  },
})

// Only one chip fits comfortably in the fixed-width cell; the rest collapse into a "+N" badge
// whose hover tooltip lists them, so the row never crops or scrolls horizontally.
const MAX_VISIBLE_CHIPS = 1

interface ResolvedChip {
  key: string
  kind: ReleaseLaneKind
  release?: ReleaseDocument
}

function useChipLabel() {
  const {t} = useTranslation()

  return (chip: ResolvedChip): string => {
    if (chip.kind === 'published') return t('release.chip.published')
    if (chip.kind === 'drafts') return t('release.chip.draft')
    return chip.release?.metadata?.title ?? t('release.placeholder-untitled-release')
  }
}

function getChipVariant(kind: ReleaseLaneKind): 'success' | 'info' | 'neutral' {
  if (kind === 'published') return 'success'
  if (kind === 'release') return 'info'
  return 'neutral'
}

// The shared perspective-bar iconography (dot / bolt / clock, tone-coloured). Used only in the
// overflow list — the visible chips lean on their badge tone, and the document preview already
// carries this icon per row, so repeating it on the chip would be redundant.
function ChipIcon({chip}: {chip: ResolvedChip}) {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  if (chip.kind === 'published') return <ReleaseAvatarIcon tone="positive" fontSize={0} />
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  if (chip.kind === 'drafts') return <ReleaseAvatarIcon tone="caution" fontSize={0} />
  if (chip.release) return <ReleaseAvatarIcon release={chip.release} fontSize={0} />
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  return <ReleaseAvatarIcon tone="default" fontSize={0} />
}

function ReleaseBundleChip({release}: {release: ReleaseDocument}) {
  const {t} = useTranslation()
  const telemetry = useTelemetry()
  const releaseId = getReleaseIdFromReleaseDocumentId(release._id)

  return (
    <ReleaseTitle
      title={release.metadata?.title}
      fallback={t('release.placeholder-untitled-release')}
    >
      {({displayTitle}) => (
        <IntentLink
          {...stylex.props(styles.link)}
          intent={RELEASES_INTENT}
          params={{id: releaseId}}
          onClick={() => telemetry.log(ReleaseDetailLinkClicked, {location: 'variant_detail'})}
        >
          <Badge label={displayTitle} variant="info" />
        </IntentLink>
      )}
    </ReleaseTitle>
  )
}

function VisibleChip({chip, label}: {chip: ResolvedChip; label: string}) {
  if (chip.kind === 'release' && chip.release) {
    return <ReleaseBundleChip release={chip.release} />
  }
  return <Badge label={label} variant={getChipVariant(chip.kind)} />
}

export function VariantDocumentBundleChips({
  versions,
  releasesById,
}: {
  versions: VariantDocumentVersion[]
  releasesById: Map<string, ReleaseDocument>
}): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const getLabel = useChipLabel()

  // Dedupe by bundle and order like the release lane / preview primary badge so the visible
  // chip always matches the leading icon when a document appears in multiple releases.
  const chips = useMemo<ResolvedChip[]>(() => {
    return getSortedRowBundles(versions, releasesById).map((resolved) => ({
      key: resolved.id,
      kind: resolved.kind,
      release: resolved.release,
    }))
  }, [versions, releasesById])

  const visible = chips.slice(0, MAX_VISIBLE_CHIPS)
  const overflow = chips.slice(MAX_VISIBLE_CHIPS)

  return (
    <HStack align="center" gap={2} wrap="nowrap" xstyle={styles.row}>
      {visible.map((chip) => (
        <div key={chip.key} {...stylex.props(styles.clip)}>
          <VisibleChip chip={chip} label={getLabel(chip)} />
        </div>
      ))}
      {overflow.length > 0 && (
        <Tooltip
          content={
            <VStack gap={3} xstyle={styles.tip}>
              <Text as="div" color="secondary" hasCapsize size="xsm" weight="medium">
                {t('detail.documents.appears-in.also-in')}
              </Text>
              <VStack gap={2}>
                {overflow.map((chip) => (
                  <HStack align="center" gap={2} key={chip.key}>
                    <ChipIcon chip={chip} />
                    <Text as="div" hasCapsize type="supporting">
                      {getLabel(chip)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          }
          placement="bottom-start"
          portal
        >
          <span {...stylex.props(styles.overflow)} data-testid="variant-bundle-chips-overflow">
            <Badge label={`+${overflow.length}`} variant="neutral" />
          </span>
        </Tooltip>
      )}
    </HStack>
  )
}
