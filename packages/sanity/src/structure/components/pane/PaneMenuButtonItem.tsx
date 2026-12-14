import {DropdownMenuDivider} from '@astryxdesign/core/DropdownMenu'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback} from 'react'
import {useIntentLink} from 'sanity/router'

import {TooltipOfDisabled} from '../../../core/components/TooltipOfDisabled'
import {useGetI18nText} from '../../../core/i18n/hooks/useGetI18nText'
import {useI18nText} from '../../../core/i18n/hooks/useI18nText'
import {MenuGroup} from '../../../ui-components/menuGroup/MenuGroup'
import {MenuItem} from '../../../ui-components/menuItem/MenuItem'
import {type PopoverProps} from '../../../ui-components/popover/Popover'
import {type Intent} from '../../structureBuilder/Intent'
import {toLowerCaseNoSpaces} from '../../util/toLowerCaseNoSpaces'
import {type _PaneMenuItem, type _PaneMenuNode} from './types'

const styles = stylex.create({
  groupTitle: {
    paddingTop: primitives['--sanity-space-3'],
    paddingRight: primitives['--sanity-space-3'],
    paddingBottom: primitives['--sanity-space-2'],
    paddingLeft: primitives['--sanity-space-3'],
  },
  eyebrow: {
    fontSize: primitives['--sanity-font-label-1-font-size'],
    lineHeight: primitives['--sanity-font-label-1-line-height'],
    letterSpacing: primitives['--sanity-font-label-1-letter-spacing'],
    textTransform: 'uppercase',
  },
})

const MENU_GROUP_POPOVER_PROPS: PopoverProps = {
  constrainSize: true,
  placement: 'left-start',
  portal: true,
}

export function PaneMenuButtonItem(props: {
  disabled?: boolean
  isAfterGroup: boolean
  node: _PaneMenuNode
}) {
  const {disabled, isAfterGroup, node} = props
  const getI18nText = useGetI18nText('i18n' in node ? node : undefined)

  if (node.type === 'divider') {
    return <DropdownMenuDivider />
  }

  const {title} = getI18nText(node)

  if (node.type === 'group') {
    if (node.children.length === 0) {
      return null
    }

    if (node.expanded) {
      return (
        <>
          {isAfterGroup && <DropdownMenuDivider />}
          {title && (
            <div {...stylex.props(styles.groupTitle)}>
              <Text
                as="div"
                color="secondary"
                hasCapsize
                type="label"
                weight="semibold"
                xstyle={styles.eyebrow}
              >
                {title}
              </Text>
            </div>
          )}
          {node.children.map((child, childIndex) => (
            <PaneMenuButtonItem
              key={child.key}
              disabled={disabled || Boolean(node.disabled)}
              isAfterGroup={node.children[childIndex - 1]?.type === 'group'}
              node={child}
            />
          ))}
        </>
      )
    }

    return (
      <>
        {isAfterGroup && <DropdownMenuDivider />}
        <MenuGroup
          disabled={disabled}
          icon={node.icon}
          popover={MENU_GROUP_POPOVER_PROPS}
          text={title}
        >
          {node.children.map((child, childIndex) => (
            <PaneMenuButtonItem
              key={child.key}
              disabled={disabled || Boolean(node.disabled)}
              isAfterGroup={node.children[childIndex - 1]?.type === 'group'}
              node={child}
            />
          ))}
        </MenuGroup>
      </>
    )
  }

  return (
    <>
      {isAfterGroup && <DropdownMenuDivider />}
      <PaneContextMenuItemResolver disabled={disabled} node={node} />
    </>
  )
}

function PaneContextMenuItemResolver(props: {disabled?: boolean; node: _PaneMenuItem}) {
  const {node} = props

  if (node.intent) {
    return <PaneContextIntentMenuItem {...props} intent={node.intent} />
  }

  return <PaneContextMenuItem {...props} />
}

function PaneContextMenuItem(props: {disabled?: boolean; node: _PaneMenuItem}) {
  const {disabled, node} = props
  const tooltipContent = typeof node.disabled === 'object' && (
    <Text as="div" hasCapsize type="supporting">
      {node.disabled.reason}
    </Text>
  )
  const {title} = useI18nText(node)

  const showSelectionIndicator = node.selected && !node.hideSelectionIndicator

  return (
    <TooltipOfDisabled content={tooltipContent} placement="left">
      <MenuItem
        disabled={disabled || Boolean(node.disabled)}
        hotkeys={node.hotkey?.split('+')}
        icon={node.icon}
        iconRight={node.iconRight || (showSelectionIndicator && CheckmarkIcon)}
        onClick={node.onAction}
        pressed={showSelectionIndicator}
        text={title}
        tone={node.tone}
        data-testid={`action-${toLowerCaseNoSpaces(node.title)}`}
      />
    </TooltipOfDisabled>
  )
}

function PaneContextIntentMenuItem(props: {
  disabled?: boolean
  intent: Intent
  node: _PaneMenuItem
}) {
  const {disabled, intent, node} = props
  const tooltipContent = typeof node.disabled === 'object' && (
    <Text as="div" hasCapsize type="supporting">
      {node.disabled.reason}
    </Text>
  )
  const intentLink = useIntentLink({intent: intent.type, params: intent.params})

  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      intentLink.onClick(event)
      node.onAction()
    },
    [intentLink, node],
  )

  const {title} = useI18nText(node)

  const showSelectionIndicator = node.selected && !node.hideSelectionIndicator

  return (
    <TooltipOfDisabled content={tooltipContent} placement="left">
      <MenuItem
        as="a"
        disabled={disabled || Boolean(node.disabled)}
        hotkeys={node.hotkey?.split('+')}
        href={intentLink.href}
        icon={node.icon}
        iconRight={showSelectionIndicator ? CheckmarkIcon : undefined}
        onClick={handleClick}
        pressed={showSelectionIndicator}
        text={title}
        tone={node.tone}
      />
    </TooltipOfDisabled>
  )
}
