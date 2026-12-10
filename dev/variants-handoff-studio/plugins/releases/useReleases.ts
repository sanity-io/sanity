// One hook for every Releases view: re-renders on every mock write, and reads the workspace's releases and clock.
import {useSyncExternalStore} from 'react'

import {type Workspace} from '../_mock-lake/releases/fixtures'
import {
  getVersion,
  laneIndex,
  definitions,
  listReleases,
  now,
  subscribe,
} from '../_mock-lake/releases/mockLake'

export function useReleases(workspace: Workspace) {
  useSyncExternalStore(subscribe, getVersion)
  return {
    releases: listReleases(workspace),
    now: now(workspace),
    index: laneIndex(workspace),
    definitions: definitions(workspace),
  }
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
})
export const formatDate = (iso?: string) => (iso ? dateFormat.format(new Date(iso)) : '—')
export const formatTime = (iso?: string) => (iso ? timeFormat.format(new Date(iso)) : '—')
