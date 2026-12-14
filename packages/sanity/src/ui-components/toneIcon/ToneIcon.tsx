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
          '--card-icon-color': `var(--card-badge-${tone}-icon-color)`,
          '--sui-icon-color': `var(--card-badge-${tone}-icon-color)`,
        } as CSSProperties & {'--sui-icon-color': string}
      }
    />
  )
}
