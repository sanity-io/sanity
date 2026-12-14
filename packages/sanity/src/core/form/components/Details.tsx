import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useEffect, useState} from 'react'

import {Box, Flex, Icon, type LayoutProps, Text, type TextProps} from '../../../kit'

type MarginProps = Pick<
  LayoutProps,
  'margin' | 'marginX' | 'marginY' | 'marginTop' | 'marginRight' | 'marginBottom' | 'marginLeft'
>

interface DetailsProps extends MarginProps {
  children?: ReactNode
  open?: boolean
  icon?: ReactNode
  title?: ReactNode
  tone?: TextProps['tone']
}

const styles = stylex.create({
  headerButton: {
    display: 'block',
    WebkitFontSmoothing: 'inherit',
    appearance: 'none',
    font: 'inherit',
    backgroundColor: 'transparent',
    width: '100%',
    textAlign: 'left',
    borderWidth: 0,
    margin: 0,
    padding: 0,
    outline: 'none',
  },
  header: {
    cursor: 'default',
    lineHeight: 0,
  },
  arrow: {
    transform: 'rotate(0)',
    transition: 'transform 100ms',
  },
  arrowOpen: {
    transform: 'rotate(90deg)',
  },
})

export function Details(props: DetailsProps) {
  const {children, open: openProp, icon, title = 'Details', tone, ...restProps} = props
  const [open, setOpen] = useState(openProp || false)

  const handleToggle = useCallback(() => setOpen((v) => !v), [])

  // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
  useEffect(() => setOpen(openProp || false), [openProp])

  return (
    <Box {...restProps}>
      <button type="button" onClick={handleToggle} {...stylex.props(styles.headerButton)}>
        <Flex xstyle={styles.header}>
          <Flex alignItems="center">
            <Flex data-open={open ? '' : undefined}>
              <Icon
                size={1}
                muted
                icon={ToggleArrowRightIcon}
                tone={tone}
                style={{margin: '-0.375rem'}}
                xstyle={[styles.arrow, open && styles.arrowOpen]}
              />
            </Flex>
            {icon && <Box marginLeft={1}>{icon}</Box>}
            <Box flexBasis="0%" flexGrow={1} marginLeft={1}>
              <Text truncate={1} size={1} weight="medium" as="div" trim={true} tone={tone}>
                {title}
              </Text>
            </Box>
          </Flex>
        </Flex>
      </button>

      <Box hidden={!open} marginTop={3}>
        {children}
      </Box>
    </Box>
  )
}
