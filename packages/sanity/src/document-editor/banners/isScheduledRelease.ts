import {type ReleaseDocument} from '@sanity/client'

import {type TargetPerspective} from '../../core/perspective/types'
import {isReleaseDocument} from '../../core/releases/store/types'
import {isReleaseScheduledOrScheduling} from '../../core/releases/util/util'

export function isScheduledRelease(perspective: TargetPerspective): perspective is ReleaseDocument {
  return isReleaseDocument(perspective) && isReleaseScheduledOrScheduling(perspective)
}
