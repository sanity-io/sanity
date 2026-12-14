import * as stylex from '@stylexjs/stylex'

import {Box, type BoxProps, Card, type CardProps, Flex, type FlexProps} from '../../../../kit'

// `header.height` is `PREVIEW_SIZES.block.media.height`: StyleX only takes literals here
const styles = stylex.create({
  header: {
    height: 33,
    whiteSpace: 'nowrap',
    position: 'relative',
    zIndex: 1,
  },
  media: (ratio: number) => ({
    overflow: 'hidden',
    paddingBottom: `${ratio}%`,
    position: {'default': 'relative', ':is(*) > span': 'absolute'},
    top: {'default': null, ':is(*) > span': 0},
    left: {'default': null, ':is(*) > span': 0},
    right: {'default': null, ':is(*) > span': 0},
    bottom: {'default': null, ':is(*) > span': 0},
  }),
  root: {
    borderRadius: 1,
    overflow: 'hidden',
  },
})

export function HeaderFlex(props: FlexProps) {
  return <Flex alignItems="center" {...props} xstyle={styles.header} />
}

export function MediaCard(props: CardProps & {ratio: number}) {
  const {ratio, ...rest} = props
  return <Card {...rest} xstyle={styles.media(ratio)} />
}

export function RootBox(props: BoxProps) {
  return <Box {...props} xstyle={styles.root} />
}
