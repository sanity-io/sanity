import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import * as stylex from '@stylexjs/stylex'
import {useMemo, useRef, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useClickOutsideEvent} from '../../../../../core/astryx'
import {Chip} from '../../../../../core/releases/components/Chip'
import {VersionChip} from '../../../../../core/releases/components/documentHeader/VersionChip'
import {type VersionInfoDocumentStub} from '../../../../../core/releases/store/types'
import {type AgentVersionDisplay} from '../../../../../core/store/agent/useAgentVersionDisplay'
import {getPublishedId, getVersionFromId} from '../../../../../core/util/draftUtils'
import {Popover} from '../../../../../ui-components/popover/Popover'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'

const styles = stylex.create({
  container: {
    maxWidth: primitives['--sanity-container-1'],
    width: '100%',
  },
})

export function NonReleaseVersionsSelect(props: {
  nonReleaseVersions: VersionInfoDocumentStub[]
  selectedPerspective?: string
  onSelectBundle: (version: VersionInfoDocumentStub) => void
  onCopyToDraftsComplete: () => void
  releases: ReleaseDocument[]
  releasesLoading: boolean
  documentType: string
  getVersionDisplay: (version: VersionInfoDocumentStub) => AgentVersionDisplay | null
  mode: 'versions' | 'variants'
}) {
  const {
    nonReleaseVersions,
    selectedPerspective,
    onSelectBundle,
    onCopyToDraftsComplete,
    documentType,
    getVersionDisplay,
    releasesLoading,
    releases,
    mode,
  } = props
  const {t} = useTranslation()
  const [nonReleaseDropdownOpen, setNonReleaseDropdownOpen] = useState(false)
  const [popoverReferenceElement, setPopoverReferenceElement] = useState<HTMLElement | null>(null)

  const [selectedNonReleaseVersion, otherNonReleaseVersions] = useMemo(() => {
    return extract(nonReleaseVersions, (v) => getVersionFromId(v._id) === selectedPerspective)
  }, [selectedPerspective, nonReleaseVersions])

  const popoverRef = useRef(null)

  useClickOutsideEvent(
    (event) => {
      if (event.target && 'matches' in event.target && typeof event.target.matches === 'function') {
        // note: this is an (ugly) workaround for useClickOutside not working through portals (as its based on elements.contains())
        // do not close dropdown if click happens in a portal
        // note: this *can* cause false positives if the user clicks outside any other portal
        // element on the page and expects the dropdown to close
        const isPortal = (event.target as {matches: HTMLElement['matches']}).matches(
          '[data-portal] *',
        )
        if (!isPortal) {
          setNonReleaseDropdownOpen(false)
        }
      } else {
        setNonReleaseDropdownOpen(false)
      }
    },
    () => [popoverRef.current],
  )

  if (nonReleaseVersions.length === 0) {
    return null
  }

  return (
    <>
      {selectedNonReleaseVersion &&
        (() => {
          const bundleId = getVersionFromId(selectedNonReleaseVersion._id)!
          const versionDisplay = getVersionDisplay(selectedNonReleaseVersion)
          return (
            <VersionChip
              key={selectedNonReleaseVersion._id}
              selected
              text={versionDisplay?.displayName ?? bundleId}
              tone={versionDisplay?.tone ?? 'default'}
              onClick={() => onSelectBundle(selectedNonReleaseVersion)}
              onCopyToDraftsComplete={onCopyToDraftsComplete}
              contextValues={{
                documentGroupId: getPublishedId(selectedNonReleaseVersion._id),
                versionId: selectedNonReleaseVersion._id,
                releases,
                releasesLoading: releasesLoading,
                documentType: documentType,
                bundleId: bundleId,
                isVersion: true,
              }}
            />
          )
        })()}
      {otherNonReleaseVersions.length > 0 ? (
        <Tooltip
          content={t(`release.chip.tooltip.other-${mode}`, {
            count: otherNonReleaseVersions.length,
          })}
          fallbackPlacements={[]}
          portal
          placement={nonReleaseDropdownOpen ? 'top' : 'bottom'}
        >
          <Chip
            mode="bleed"
            fontSize={1}
            muted
            selected={nonReleaseDropdownOpen}
            iconRight={nonReleaseDropdownOpen ? ChevronUpIcon : ChevronDownIcon}
            ref={setPopoverReferenceElement}
            onClick={() => setNonReleaseDropdownOpen((v) => !v)}
            text={t(`release.chip.button.other-${mode}`, {count: otherNonReleaseVersions.length})}
          />
        </Tooltip>
      ) : null}

      <Popover
        animate={false}
        open={nonReleaseDropdownOpen}
        portal
        arrow
        ref={popoverRef}
        placement="bottom"
        referenceElement={popoverReferenceElement}
        zOffset={10}
        content={
          <VStack xstyle={styles.container}>
            <HStack padding={3} gap={2} wrap="wrap">
              {otherNonReleaseVersions.map((nonReleaseVersion) => {
                const scopeId = nonReleaseVersion._system.scopeId!
                const selected = selectedPerspective === scopeId

                const versionDisplay = getVersionDisplay(nonReleaseVersion)
                return (
                  <VersionChip
                    key={nonReleaseVersion._id}
                    selected={selected}
                    text={versionDisplay?.displayName ?? scopeId}
                    disabled={false}
                    contextMenuPortal={false}
                    tone={versionDisplay?.tone ?? 'default'}
                    onClick={() => onSelectBundle(nonReleaseVersion)}
                    onCopyToDraftsComplete={onCopyToDraftsComplete}
                    contextValues={{
                      documentGroupId: getPublishedId(nonReleaseVersion._id),
                      versionId: nonReleaseVersion._id,
                      releases,
                      releasesLoading: releasesLoading,
                      documentType: documentType,
                      bundleId: scopeId,
                      isVersion: true,
                    }}
                  />
                )
              })}
            </HStack>
          </VStack>
        }
      />
    </>
  )
}

function extract<T>(xs: T[], predicate: (x: T) => boolean): [T | undefined, T[]] {
  const i = xs.findIndex(predicate)
  const match = i === -1 ? undefined : xs[i]
  const rest = i === -1 ? xs : xs.slice(0, i).concat(xs.slice(i + 1))

  return [match, rest]
}
