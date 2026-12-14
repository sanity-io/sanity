import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'

import {releaseUrl} from '../trends/links'
import {type TagSlice} from './data'

// A real button (keyboard/AT-correct), styled as the surrounding link text
const styles = stylex.create({
  linkButton: {
    background: 'none',
    border: 0,
    color: 'inherit',
    cursor: 'pointer',
    font: 'inherit',
    padding: 0,
    textDecoration: 'underline',
  },
})

/**
 * "Included in v6.9.2 (stable), v6.10.0, … +12 more" — the releases whose
 * ancestry contains a commit, truncated past a few with an inline expander.
 */
export function IncludedIn(props: {releases: TagSlice[]}) {
  const {releases} = props
  const [expanded, setExpanded] = useState(false)
  const limit = 3
  const visible = expanded ? releases : releases.slice(0, limit)
  const hiddenCount = releases.length - visible.length
  return (
    <Text type="supporting" color="secondary" as="div">
      {releases.length === 0 ? (
        'Not included in any release yet.'
      ) : (
        <>
          Included in{' '}
          {visible.map((release, index) => (
            <span key={release.tag}>
              {index > 0 && ', '}
              <Link href={releaseUrl(release.tag)} isExternalLink type="inherit">
                {release.tag}
              </Link>
              {release.npm?.distTags?.length ? ` (${release.npm.distTags.join(', ')})` : ''}
            </span>
          ))}
          {hiddenCount > 0 && (
            <>
              {' '}
              <button
                type="button"
                {...stylex.props(styles.linkButton)}
                onClick={() => setExpanded(true)}
              >
                +{hiddenCount} more
              </button>
            </>
          )}
          {expanded && releases.length > limit && (
            <>
              {' '}
              <button
                type="button"
                {...stylex.props(styles.linkButton)}
                onClick={() => setExpanded(false)}
              >
                show less
              </button>
            </>
          )}
        </>
      )}
    </Text>
  )
}
