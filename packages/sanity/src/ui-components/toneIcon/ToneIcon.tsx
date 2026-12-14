import {type CSSProperties} from 'react'

import {type StateTone, themeTone} from '../_shared/tones'

type Tone = StateTone

export const ToneIcon = ({
  tone,
  icon: Icon,
  ...rest
}: {
  tone: Tone
  icon: React.FC<React.SVGProps<SVGSVGElement>>
}) => {
  const color = `var(--sanity-color-badge-${themeTone(tone)}-icon)`

  return <Icon {...rest} style={{color} satisfies CSSProperties} />
}
