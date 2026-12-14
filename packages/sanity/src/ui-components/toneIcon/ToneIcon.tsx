import {type CSSProperties} from 'react'

import {type ButtonTone} from '../../kit'

type Tone = Exclude<ButtonTone, 'neutral'>

export const ToneIcon = ({
  tone,
  icon: Icon,
  ...rest
}: {
  tone: Tone
  icon: React.FC<React.SVGProps<SVGSVGElement>>
}) => {
  return (
    <Icon
      {...rest}
      style={
        {
          '--card-icon-color': `var(--card-badge-${tone}-icon-color)`,
          'color': `var(--card-badge-${tone}-icon-color)`,
        } as CSSProperties
      }
    />
  )
}
