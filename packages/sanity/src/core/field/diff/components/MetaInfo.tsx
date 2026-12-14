import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type ReactNode} from 'react'

import {iconSizeStyles} from '../../../form/inputs/arrays/common/typography'

/** @internal */
export interface MetaInfoProps {
  title: string
  action?: string
  icon?: ComponentType
  children?: ReactNode
  markRemoved?: boolean
}

const styles = stylex.create({
  iconBox: {
    padding: primitives['--sanity-space-2'],
  },
  details: {
    minWidth: 0,
    paddingLeft: primitives['--sanity-space-2'],
  },
  // A removed item's `del` element takes the font of the text inside it
  del: {
    font: 'inherit',
    minWidth: 0,
  },
})

/** @internal */
export function MetaInfo(props: MetaInfoProps) {
  const {title, action, icon: IconComponent, children, markRemoved} = props
  const IconBox = markRemoved ? 'del' : 'div'

  const titleText = (
    <Text as="h3" color="inherit" hasCapsize hasTruncateTooltip={false} maxLines={1} type="label">
      {title}
    </Text>
  )

  return (
    <HStack align="center" padding={2}>
      {IconComponent && (
        <IconBox {...stylex.props(styles.iconBox)}>
          <Icon color="inherit" icon={IconComponent} size="lg" xstyle={iconSizeStyles.size4} />
        </IconBox>
      )}

      <VStack gap={2} xstyle={styles.details}>
        {markRemoved ? <del {...stylex.props(styles.del)}>{titleText}</del> : titleText}

        {action && <div>{action}</div>}

        <Text
          as="div"
          color="inherit"
          hasCapsize
          hasTruncateTooltip={false}
          maxLines={1}
          size="xsm"
        >
          {children}
        </Text>
      </VStack>
    </HStack>
  )
}
