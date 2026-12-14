import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode} from 'react'

import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {VariantMark} from '../../../../../core/variants/components/VariantMark'

type BadgeTone = ComponentProps<typeof VersionInlineBadge>['$tone']

const styles = stylex.create({
  // The space between a variant chip's diamond and its name. The inline chip sets no gap, since a
  // release's glyph carries its own space; the 8px diamond is drawn tip to tip and needs one.
  variantChipMark: {
    marginInlineEnd: 4,
  },
  // The lead word ("variant", "release") and its chip as one unit that never breaks and is no wider
  // than the sentence.
  leadWithChip: {
    alignItems: 'baseline',
    display: 'inline-flex',
    maxWidth: '100%',
    verticalAlign: 'baseline',
    whiteSpace: 'nowrap',
  },
  // The chip may shrink below its name, so a long name truncates next to the word instead of the
  // unit running past the banner's edge.
  chip: {
    minWidth: 0,
  },
})

const chipClassName = stylex.props(styles.chip).className

/**
 * The props `<Translate>` forwards to every chip in a variant banner's sentence (it passes the
 * same `componentProps` to each component).
 */
export interface VariantBannerChipProps {
  children?: ReactNode
  /** The word before the variant's chip ("variant"). */
  variantLead?: string
  /** The word before the release's chip ("release"). */
  releaseLead?: string
  releaseTone?: BadgeTone
  draftsTone?: BadgeTone
}

function Lead({lead, children}: {lead?: string; children: ReactNode}) {
  if (!lead) return children
  // The lead and its chip are one unit (see `leadWithChip`): a no-break space alone would not hold
  // them together, since browsers break a line next to an inline block even after one.
  return (
    <span {...stylex.props(styles.leadWithChip)}>
      {lead}&nbsp;{children}
    </span>
  )
}

/** The variant, as a chip with its diamond: the only purple in a variant banner. */
export function VariantBadge({children, variantLead}: VariantBannerChipProps) {
  return (
    <Lead lead={variantLead}>
      <VersionInlineBadge
        className={chipClassName}
        $tone="suggest"
        data-testid="variant-banner-variant-chip"
        icon={<VariantMark {...stylex.props(styles.variantChipMark)} size="inline" />}
      >
        {children}
      </VersionInlineBadge>
    </Lead>
  )
}

/** The release in view, as a chip in its tone. */
export function ReleaseBadge({children, releaseLead, releaseTone}: VariantBannerChipProps) {
  return (
    <Lead lead={releaseLead}>
      <VersionInlineBadge className={chipClassName} $tone={releaseTone} truncate>
        {children}
      </VersionInlineBadge>
    </Lead>
  )
}

/** Drafts, where the Published banners point: a display chip, not a control. */
export function DraftsBadge({children, draftsTone}: VariantBannerChipProps) {
  return (
    <VersionInlineBadge className={chipClassName} $tone={draftsTone} truncate>
      {children}
    </VersionInlineBadge>
  )
}
