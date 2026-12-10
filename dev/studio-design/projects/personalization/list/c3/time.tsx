import {type ReactNode} from 'react'
import {useRelativeTime} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {useTranslation} from 'sanity/i18n'

import {type AudienceVersion} from './types'

/**
 * The muted time line of one version, as the Studio's own status list writes it: the real
 * `useRelativeTime` (minimal, temporal phrase) and the real `document-status.*` strings picked by
 * `getDocumentVersionStatusTimestampKey`: "Published {date}", "Created {date}" when never edited, else "Edited {date}".
 * LIVE: ported from the Storybook original, which counted from a fixed fixture clock. This reads the version
 * document's real `_createdAt` / `_updatedAt`. `null` for a version that carries no time.
 */
export function useVersionTime(version: AudienceVersion): string | null {
  const {t} = useTranslation()
  const updatedAt = version.updatedAt
  const createdAt = version.createdAt ?? updatedAt
  const date = useRelativeTime(updatedAt ?? new Date(0).toISOString(), {
    minimal: true,
    useTemporalPhrase: true,
  })
  if (!updatedAt || !createdAt) return null
  const bundleId =
    version.bundleId && version.bundleId !== 'published' ? version.bundleId : undefined
  // As core's getDocumentVersionStatusTimestampKey (not public): Published for the published
  // version, Created when never edited, else Edited.
  const key =
    !bundleId && version.bundleId === 'published'
      ? 'document-status.published-at'
      : createdAt === updatedAt
        ? 'document-status.created'
        : 'document-status.edited'
  return t(key, {date})
}

/** The time line of a version as text, for a render prop (a tooltip, a line, a cell). */
export function VersionTime(props: {
  version: AudienceVersion
  children: (text: string | null) => ReactNode
}) {
  return <>{props.children(useVersionTime(props.version))}</>
}
