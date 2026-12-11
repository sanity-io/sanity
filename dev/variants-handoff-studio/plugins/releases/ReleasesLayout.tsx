// The Releases plugin's studio layout: tells the perspective cube which type each release row is (Bundle, Launch,
// Campaign, Recurring campaign, Test; unknown releases read as Bundle) and gives it a short window line ("Live until 26 Dec"). FUSE (11 Dec): the
// Release row is grouped by type. It adds a context only; the studio renders as before.
// Loaded with React.lazy from index.tsx, because it imports the internals `/lazy` entry (AGENTS.md: a plugin imports
// that entry only from code that is loaded dynamically).
import {useMemo} from 'react'
import {type LayoutProps} from 'sanity'
import {CubeValueDetailsProvider} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {
  campaignDefinitionId,
  KIND_WORDS,
  menuReleases,
  STATE_WORDS,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {useReleases} from './useReleases'

const VARIANT_PREFIX = '_.variants.'

export default function ReleasesLayout(props: LayoutProps & {workspace: Workspace}) {
  const {workspace, ...layoutProps} = props
  const {releases, now} = useReleases(workspace)
  const value = useMemo(() => {
    const menu = new Map(menuReleases(releases, now).map((m) => [m.releaseId, m]))
    const all = new Map(releases.map((r) => [r._id.replace('_.releases.', ''), r]))
    // The cube passes the short id (rWinterGifts). A release the mock does not know is an old-model release, and old
    // releases read as Bundle (LEGACY_KIND); with no detail, the cube shows its own date line for it.
    return (id: string) => {
      // Definition rows: answer only the campaign definitions this plugin owns (FUSE B, hidden). Every other definition
      // id is left to the next provider, so the localization plugin's coverage text still shows on locale rows.
      if (id.startsWith(VARIANT_PREFIX)) {
        return id.slice(VARIANT_PREFIX.length).startsWith(campaignDefinitionId(''))
          ? {hidden: true}
          : undefined
      }
      const short = id.replace('_.releases.', '')
      const r = all.get(short)
      if (!r) return {group: KIND_WORDS.bundle.label}
      const m = menu.get(short)
      return {
        group: KIND_WORDS[r.metadata.releaseKind].label,
        detail: m?.windowText ?? STATE_WORDS[r.state],
      }
    }
  }, [releases, now])
  return (
    <CubeValueDetailsProvider value={value}>
      {layoutProps.renderDefault(layoutProps)}
    </CubeValueDetailsProvider>
  )
}
