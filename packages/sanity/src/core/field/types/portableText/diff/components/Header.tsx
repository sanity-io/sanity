import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Heading, type HeadingProps} from '../../../../../../kit'

const headingSizes: Record<string, HeadingProps['size'] | undefined> = {
  h1: 2,
  h2: 1,
  h3: 0,
  h4: 0,
  h5: 0,
  h6: 0,
}

const styles = stylex.create({
  heading: {
    display: 'inline',
  },
})

export function Header({style, children}: {style: string; children: ReactNode}): React.JSX.Element {
  return (
    <Heading as="h2" size={headingSizes[style]} trim={false} xstyle={styles.heading}>
      {children}
    </Heading>
  )
}
