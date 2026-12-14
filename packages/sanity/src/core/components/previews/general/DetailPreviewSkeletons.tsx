import {rem} from '../../../../ui-components/hooks/units'
import {Skeleton} from '../../../../ui-components/skeleton/Skeleton'
import {TextSkeleton} from '../../../../ui-components/skeleton/TextSkeleton'
import {PREVIEW_SIZES} from '../constants'

/** The placeholder of the media of a detail preview. */
export function MediaSkeleton(props: {'data-testid'?: string}) {
  return (
    <Skeleton
      animated
      height={rem(PREVIEW_SIZES.detail.media.height)}
      radius={2}
      width={rem(PREVIEW_SIZES.detail.media.width)}
      {...props}
    />
  )
}

/** The placeholder of a title: 80% of 200px. */
export function TitleSkeleton() {
  return <TextSkeleton animated maxWidth={rem(160)} radius={1} size={1} width="80%" />
}

/** The placeholder of a subtitle: 60% of 200px. */
export function SubtitleSkeleton() {
  return <TextSkeleton animated maxWidth={rem(120)} radius={1} size={1} width="60%" />
}

/** The placeholder of a description: 90% of 200px. */
export function DescriptionSkeleton() {
  return <TextSkeleton animated maxWidth={rem(180)} radius={1} size={1} width="90%" />
}
