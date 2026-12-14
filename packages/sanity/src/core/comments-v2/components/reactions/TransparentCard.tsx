import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {transparentCard} from './Reactions.css'

/**
 * Returns a `<Box>` in the default tone without a background.
 * This is a workaround to force nested Sanity UI components to adhere to a specific tone.
 */
export function TransparentCard({className, ...props}: ComponentProps<typeof Box>) {
  return <Box {...props} className={clsx(toneClassName('default'), transparentCard, className)} />
}
