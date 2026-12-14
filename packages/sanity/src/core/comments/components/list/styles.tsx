import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Card, type CardProps} from '../../../../kit'

const styles = stylex.create({
  card: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-gray-50']}, ${primitives['--sanity-palette-gray-900']})`,
  },
  active: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-50']}, ${primitives['--sanity-palette-yellow-900']})`,
  },
})

type ThreadCardProps = Omit<CardProps, 'data-active'> & {
  'data-active'?: boolean | 'true' | 'false'
}

export function ThreadCard(props: ThreadCardProps) {
  const {'data-active': dataActive, xstyle, ...rest} = props
  const active = dataActive === true || dataActive === 'true'

  return (
    <Card
      padding={3}
      radius={3}
      sizing="border"
      {...rest}
      data-active={dataActive}
      xstyle={[styles.card, active && styles.active, xstyle]}
    />
  )
}
