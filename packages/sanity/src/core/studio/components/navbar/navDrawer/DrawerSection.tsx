import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard} from '../../../../astryx'
import {layoutStyles} from '../layoutStyles'

const styles = stylex.create({
  section: {
    flex: 'none',
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
})

/**
 * A band of the navigation drawer: a padded card that keeps its height and is separated from the
 * band above it by a rule.
 */
export function DrawerSection(props: {
  children: ReactNode
  /** Whether the band scrolls when it outgrows the drawer. */
  isScrollable?: boolean
}) {
  const {children, isScrollable} = props

  return (
    <StudioCard
      borderTop
      overflow={isScrollable ? 'auto' : undefined}
      padding={2}
      xstyle={styles.section}
    >
      {children}
    </StudioCard>
  )
}

/** The list of rows of a `DrawerSection`. */
export function DrawerList(props: {children: ReactNode}) {
  return (
    <VStack as="ul" gap={1} xstyle={[layoutStyles.shrinkable, styles.list]}>
      {props.children}
    </VStack>
  )
}

/** A row of a `DrawerList`. */
export function DrawerListItem(props: {children: ReactNode}) {
  return (
    <VStack as="li" xstyle={layoutStyles.shrinkable}>
      {props.children}
    </VStack>
  )
}
