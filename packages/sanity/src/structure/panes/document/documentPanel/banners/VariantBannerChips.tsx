import {type ComponentProps, type ReactNode} from 'react'

import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {VariantMark} from '../../../../../core/variants/components/VariantMark'
import {leadWithChip, variantChipMark} from './VariantBannerChips.css'

type BadgeTone = ComponentProps<typeof VersionInlineBadge>['$tone']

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
    <span className={leadWithChip}>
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
        icon={<VariantMark className={variantChipMark} size="inline" />}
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
