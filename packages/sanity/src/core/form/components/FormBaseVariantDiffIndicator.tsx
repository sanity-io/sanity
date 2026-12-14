import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion} from 'motion/react'
import {type ComponentType, type ReactNode, use} from 'react'
import {BaseVariantComparisonContext} from 'sanity/_singletons'

import {Flex, Text} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {usePerspective} from '../../perspective/usePerspective'
import {ReleaseAvatarIcon} from '../../releases/components/ReleaseAvatar'
import {VersionInlineBadge} from '../../releases/components/VersionInlineBadge'
import {isReleaseDocument} from '../../releases/store/types'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {LATEST, PUBLISHED} from '../../releases/util/const'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {getReleaseTone} from '../../releases/util/getReleaseTone'
import {VariantMark} from '../../variants/components/VariantMark'
import {type BaseFieldProps} from '../types/fieldProps'
import {gutterStyles} from './FormFieldGutter.styles'

const styles = stylex.create({
  /**
   * The chips of the mark's tooltip. They keep the inline badge's colours and its square 3px
   * corners (a pill would look clickable), but sit on the text line as a flex row, so the glyph and
   * the name share a vertical centre, with a little more room inside than the inline badge has.
   *
   * An inline flex box takes its baseline from its first item. In the Draft, Published and release
   * chips that item is the glyph, which has no text, so the chip lined up by the glyph's bottom
   * edge and sat about 2px higher than the plain Default chip, on a taller line. Aligning every
   * chip by its middle instead puts them all on one centre line, whatever comes first inside them.
   */
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'middle',
    gap: 4,
    paddingBlock: 2,
    paddingInline: 6,
  },

  /**
   * A glyph before a chip's name. The release avatar draws a block svg and trims it with an inline
   * negative margin, which leaves a margin box about as small as the glyph. This box centres that
   * margin box on the chip's text line. The chip used to fake the line position with a scale and a
   * vertical-align offset, and the dot rendered raised, like a superscript asterisk.
   */
  chipGlyph: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 'none',
    width: '1em',
    height: '1em',
  },

  /**
   * The mark's button, drawn as the bare icon it was before: no chrome, and a focus ring that
   * follows the icon so a keyboard user can see where focus is.
   */
  markButton: {
    'position': 'relative',
    'display': 'inline-flex',
    'alignItems': 'center',
    'justifyContent': 'center',
    // A 24x24 box in the layout whatever the glyph's size (WCAG 2.5.8), so the field title row
    // keeps its height. The drawn rhombus is smaller.
    'minWidth': 24,
    'minHeight': 24,
    // The pointer target reaches 32x32 past that box, so the tooltip is easy to reach with a mouse
    // without moving anything around the mark.
    '::before': {
      content: '""',
      position: 'absolute',
      inset: -4,
      borderRadius: '50%',
    },
    'padding': 0,
    'borderWidth': 0,
    'backgroundColor': 'transparent',
    'color': 'inherit',
    'cursor': 'default',
    'borderRadius': '50%',
    'outlineStyle': {'default': null, ':focus-visible': 'solid'},
    'outlineWidth': {'default': null, ':focus-visible': 2},
    'outlineColor': {
      'default': null,
      ':focus-visible': 'var(--card-focus-ring-color, currentColor)',
    },
    'outlineOffset': {'default': null, ':focus-visible': 1},
  },
})

type Props = Pick<BaseFieldProps, 'changedFromBaseVariant'>

export const FormBaseVariantDiffIndicator: ComponentType<Props> = ({changedFromBaseVariant}) => {
  return (
    <AnimatePresence>
      {changedFromBaseVariant && (
        <motion.div
          // Lines the gutter up with the title row while this mark is the child it shows
          // (`formFieldAnchor`), fade-out included.
          data-gutter-label-anchored=""
          {...stylex.props(stylex.defaultMarker(), gutterStyles.child)}
          data-testid="base-variant-diff-indicator"
          initial={{opacity: 0}}
          exit={{opacity: 0}}
          animate={{opacity: 1}}
        >
          <DiffersFromMark />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * The mark itself. UI 5 puts a tooltip on a focusable trigger, and a bare icon cannot take focus, so the
 * mark is a button. Its accessible name is the full sentence ("Differs from Default Draft"), the same
 * words the tooltip shows, so a screen reader announces what a sighted user reads on hover or focus.
 * The drawn mark is small, so the button pads out to a 24x24 target (WCAG 2.5.8). The gutter shows one
 * mark per field (`formFieldGutter`), so a tab stop is added only to a field that actually differs.
 */
function DiffersFromMark() {
  const {t} = useTranslation()
  const {isReferenceSlot} = useComparedSlot()
  const slotName = useComparedSlotName()
  return (
    <Tooltip content={<DiffersFrom />} placement="left">
      <button
        type="button"
        {...stylex.props(styles.markButton)}
        aria-label={
          isReferenceSlot
            ? `${t('changes.from-base-variant.differs-from')} ${slotName}`
            : `${t('changes.from-base-variant.differs-from')} ${t('document-group.base-variant')} ${slotName}`
        }
        data-testid="base-variant-diff-mark"
      >
        <VariantMark size="row" />
      </button>
    </Tooltip>
  )
}

/**
 * The slot of the version actually compared, as the word a chip shows. Shared by the tooltip chips and
 * the description, so the two cannot disagree.
 */
function useComparedSlot() {
  const compared = use(BaseVariantComparisonContext)
  const {selectedPerspective} = usePerspective()
  const {byId: activeReleases} = useActiveReleases()
  // `compared` is `'drafts'`, `'published'` or a release id. The release comes from the perspective
  // when it is that release, and otherwise from the active releases, so the chip never reads Draft
  // for a comparison that was not the draft.
  // `'reference'`: the comparison view, whose marks compare with its Reference side
  const isReferenceSlot = compared === 'reference'
  const isReleaseSlot =
    Boolean(compared) && !isReferenceSlot && compared !== 'drafts' && compared !== 'published'
  const comparedReleaseDocumentId = isReleaseSlot
    ? getReleaseDocumentIdFromReleaseId(compared as string)
    : undefined
  const release =
    comparedReleaseDocumentId === undefined
      ? undefined
      : isReleaseDocument(selectedPerspective) &&
          selectedPerspective._id === comparedReleaseDocumentId
        ? selectedPerspective
        : activeReleases.get(comparedReleaseDocumentId)
  return {compared, isReferenceSlot, isReleaseSlot, release}
}

function useComparedSlotName(): string {
  const {t} = useTranslation()
  const {compared, isReferenceSlot, isReleaseSlot, release} = useComparedSlot()
  if (isReferenceSlot) return t('changes.from-reference.reference')
  if (release) return release.metadata.title || t('release.placeholder-untitled-release')
  if (isReleaseSlot) return compared ?? ''
  if (compared === 'published') return t('release.chip.published')
  return t('release.chip.draft')
}

/** A glyph inside a chip, centred on the chip's text line. */
function ChipGlyph({children}: {children: ReactNode}) {
  return (
    <span aria-hidden {...stylex.props(styles.chipGlyph)}>
      {children}
    </span>
  )
}

/**
 * The mark's tooltip, as chips: "Differs from [Default] [Draft]". It names the base variant and the slot
 * of the version actually compared (Published, Draft or the release), which can be a fallback below the
 * slot in view.
 */
function DiffersFrom() {
  const {t} = useTranslation()
  const {compared, isReferenceSlot, isReleaseSlot, release} = useComparedSlot()
  if (isReferenceSlot) {
    // The comparison view: the Reference can be any version, so the chip names its role
    return (
      <Flex
        alignItems="center"
        data-testid="base-variant-diff-tooltip"
        gap={1}
        padding={1}
        flexWrap="wrap"
      >
        <Text muted size={1}>
          {t('changes.from-base-variant.differs-from')}
        </Text>
        <Text size={1}>
          <VersionInlineBadge $tone="default" className={stylex.props(styles.chip).className}>
            {t('changes.from-reference.reference')}
          </VersionInlineBadge>
        </Text>
      </Flex>
    )
  }
  const slot = release ? (
    <VersionInlineBadge
      $tone={getReleaseTone(release)}
      className={stylex.props(styles.chip).className}
    >
      <ChipGlyph>
        <ReleaseAvatarIcon release={release} size="small" />
      </ChipGlyph>
      {release.metadata.title || t('release.placeholder-untitled-release')}
    </VersionInlineBadge>
  ) : isReleaseSlot ? (
    <VersionInlineBadge $tone="default" className={stylex.props(styles.chip).className}>
      {compared}
    </VersionInlineBadge>
  ) : compared === 'published' ? (
    <VersionInlineBadge $tone="positive" className={stylex.props(styles.chip).className}>
      <ChipGlyph>
        <ReleaseAvatarIcon release={PUBLISHED} size="small" />
      </ChipGlyph>
      {t('release.chip.published')}
    </VersionInlineBadge>
  ) : (
    <VersionInlineBadge $tone="caution" className={stylex.props(styles.chip).className}>
      <ChipGlyph>
        <ReleaseAvatarIcon release={LATEST} size="small" />
      </ChipGlyph>
      {t('release.chip.draft')}
    </VersionInlineBadge>
  )
  return (
    <Flex
      alignItems="center"
      data-testid="base-variant-diff-tooltip"
      gap={1}
      padding={1}
      flexWrap="wrap"
    >
      <Text muted size={1}>
        {t('changes.from-base-variant.differs-from')}
      </Text>
      <Text size={1}>
        <VersionInlineBadge $tone="default" className={stylex.props(styles.chip).className}>
          {t('document-group.base-variant')}
        </VersionInlineBadge>
      </Text>
      <Text size={1}>{slot}</Text>
    </Flex>
  )
}
