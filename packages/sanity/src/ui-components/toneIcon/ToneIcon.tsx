import {type CSSProperties} from 'react'

type Tone = 'default' | 'primary' | 'positive' | 'caution' | 'critical'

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
          // The kit `Icon` paints with `color`, and the icon of a `Text` or a `Button` with
          // `--card-icon-color`
          'color': `var(--card-badge-${tone}-icon-color)`,
          '--card-icon-color': `var(--card-badge-${tone}-icon-color)`,
        } as CSSProperties
      }
    />
  )
}
