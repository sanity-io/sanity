import {LockIcon} from '@sanity/icons/Lock'

/**
 * Sits inside a field action row, which is interactive itself, so the hint is a native tooltip:
 * `@sanity/ui` 5's `Tooltip` needs a button or link of its own to hang on.
 */
export function PrivateIcon() {
  return (
    <span aria-label="Only visible to you" role="img" title="Only visible to you">
      <LockIcon />
    </span>
  )
}
