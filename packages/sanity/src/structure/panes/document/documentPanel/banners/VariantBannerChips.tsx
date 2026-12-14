import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {VariantMark} from '../../../../../core/variants/components/VariantMark'
import {type BadgeTone} from '../../../../../kit'

const styles = stylex.create({
  /**
   * The space between a variant chip's diamond and its name. The inline chip sets no gap, since a
   * release's glyph carries its own space; the 8px diamond is drawn tip to tip and needs one.
   */
  variantChipMark: {
    marginInlineEnd: 4,
  },
  /**
   * The lead word ("variant", "release") and its chip as one unit that never breaks and is no
   * wider than the sentence. The chip may shrink below its name (`minWidth: 0`), so a long name
   * truncates next to the word instead of the unit running past the banner's edge (the chip's own
   * style reads `data-lead-with-chip`).
   */
  leadWithChip: {
    display: 'inline-flex',
    alignItems: 'baseline',
    maxWidth: '100%',
    whiteSpace: 'nowrap',
    verticalAlign: 'baseline',
  },
})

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
    <span {...stylex.props(styles.leadWithChip)} data-lead-with-chip="">
      {lead}&nbsp;{children}
    </span>
  )
}

/** The variant, as a chip with its diamond: the only purple in a variant banner. */
export function VariantBadge({children, variantLead}: VariantBannerChipProps) {
  return (
    <Lead lead={variantLead}>
      <VersionInlineBadge
        $tone="suggest"
        data-testid="variant-banner-variant-chip"
        icon={
          <VariantMark className={stylex.props(styles.variantChipMark).className} size="inline" />
        }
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
      <VersionInlineBadge $tone={releaseTone} truncate>
        {children}
      </VersionInlineBadge>
    </Lead>
  )
}

/** Drafts, where the Published banners point: a display chip, not a control. */
export function DraftsBadge({children, draftsTone}: VariantBannerChipProps) {
  return (
    <VersionInlineBadge $tone={draftsTone} truncate>
      {children}
    </VersionInlineBadge>
  )
}
