import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Card, type CardTone} from '../../../../../../ui-kit'
import {tone as toneClasses} from '../../../../../../ui-kit/theme/tones.css'
import {withFocusRing} from '../../../../components/withFocusRing/withFocusRing'
import {uploadTarget} from './uploadTarget'
import {uploadTargetCard} from './uploadTarget.css'

/**
 * The tone flips while files are dragged over the target. A kit `Card` returns a different root
 * (a context provider around the element) when its tone starts or stops matching the tone above,
 * so React would remount the element that holds the drag handlers mid-drag and `dragleave` would
 * never reach it. The Card therefore always inherits and the tone's variables come from the kit's
 * tone class.
 */
function StyledCard(props: ComponentProps<typeof Card>) {
  const {className, tone = 'default', ...rest} = props
  const toneClass =
    tone === 'inherit' ? undefined : toneClasses[tone satisfies Exclude<CardTone, 'inherit'>]
  return (
    <Card
      {...rest}
      className={clsx(uploadTargetCard, toneClass, className)}
      data-tone={tone === 'inherit' ? undefined : tone}
      tone="inherit"
    />
  )
}

export const UploadTargetCard = withFocusRing(uploadTarget(StyledCard))
