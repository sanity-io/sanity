import {useMemo} from 'react'
import {Subject} from 'rxjs'

import type {PathSyncChannel, PathSyncState} from '../types/pathSyncChannel'

/**
 * @internal
 */
export function useCreatePathSyncChannel(): PathSyncChannel {
  return useMemo(() => new Subject<PathSyncState>(), [])
}
