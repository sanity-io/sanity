// The colour of a perspective (old studio pane/stateTone.ts): the state is said by a base and an icon
// colour. Drafts caution, Published positive, a release neutral. Theme variables, so they must be read
// inside the theme.

export interface StateTone {
  /** The base of a section. */
  bg: string
  /** The cube's outline. */
  icon: string
}

export function stateToneOf(perspective: string | undefined): StateTone {
  // The navbar names no perspective for Drafts (it is the default), so a missing name is Drafts too.
  const name =
    perspective === undefined || perspective === 'drafts'
      ? 'caution'
      : perspective === 'published'
        ? 'positive'
        : 'default'
  return {
    bg: `var(--card-badge-${name}-bg-color)`,
    icon: `var(--card-badge-${name}-icon-color)`,
  }
}
