import {TextLineSkeleton} from '../_common/TextLineSkeleton'

/**
 * The placeholder of the title line of a preview, for rows that lay out their own preview while it
 * loads.
 */
export function TitleSkeleton() {
  return <TextLineSkeleton maxWidth={160} width="80%" />
}
