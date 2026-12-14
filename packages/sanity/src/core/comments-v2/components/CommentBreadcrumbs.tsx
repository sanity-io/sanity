import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {Fragment, useMemo} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {textStyles} from './textStyles'

const styles = stylex.create({
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  item: {
    margin: 0,
    padding: 0,
  },
  separator: {
    margin: '-0.3125rem',
  },
})

export interface CommentBreadcrumbsProps {
  titlePath: string[]
  maxLength: number
}

type Item = string | string[]

const separator = (
  <Icon
    color="inherit"
    icon={ChevronRightIcon}
    size="md"
    xstyle={[styles.separator, textStyles.muted]}
  />
)

const renderItem = (item: string, index: number) => {
  return (
    <li key={`${item}-${index}`} {...stylex.props(styles.item)}>
      <Text
        as="div"
        color="inherit"
        hasCapsize
        hasTruncateTooltip={false}
        maxLines={1}
        type="label"
      >
        {item}
      </Text>
    </li>
  )
}

export function CommentBreadcrumbs(props: CommentBreadcrumbsProps) {
  const {titlePath, maxLength} = props

  const items: Item[] = useMemo(() => {
    const len = titlePath.length
    const beforeLength = Math.ceil(maxLength / 2)
    const afterLength = Math.floor(maxLength / 2)

    if (maxLength && len > maxLength) {
      return [
        ...titlePath.slice(0, beforeLength - 1),
        titlePath.slice(beforeLength - 1, len - afterLength),
        ...titlePath.slice(len - afterLength),
      ]
    }

    return titlePath
  }, [maxLength, titlePath])

  const nodes = useMemo(() => {
    return items.map((item, index) => {
      const key = `${item}-${index}`
      const showSeparator = index < items.length - 1

      if (Array.isArray(item)) {
        return (
          <Fragment key={key}>
            <Tooltip
              content={
                <VStack as="ul" gap={2} padding={2} xstyle={styles.list}>
                  {item.map(renderItem)}
                </VStack>
              }
            >
              <div>{renderItem('...', index)}</div>
            </Tooltip>

            {showSeparator && separator}
          </Fragment>
        )
      }

      return (
        <Fragment key={key}>
          {renderItem(item, index)}

          {showSeparator && separator}
        </Fragment>
      )
    })
  }, [items])

  return (
    <HStack align="center" as="ol" gap={2} xstyle={styles.list}>
      {nodes}
    </HStack>
  )
}
