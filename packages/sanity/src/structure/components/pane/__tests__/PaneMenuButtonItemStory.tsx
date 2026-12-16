import {CopyIcon} from '@sanity/icons/Copy'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {TrashIcon} from '@sanity/icons/Trash'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../ui-components/menu/Menu'
import {PaneMenuButtonItem} from '../PaneMenuButtonItem'
import {type _PaneMenuGroup} from '../types'

const NOOP = () => undefined

const DISPLAY_GROUP: _PaneMenuGroup = {
  type: 'group',
  key: 'display',
  title: 'Display options',
  expanded: true,
  renderAsButton: false,
  children: [
    {
      type: 'item',
      key: 'grid',
      title: 'Grid view',
      icon: ThLargeIcon,
      renderAsButton: false,
      onAction: NOOP,
    },
    {
      type: 'item',
      key: 'list',
      title: 'List view',
      icon: DocumentsIcon,
      selected: true,
      renderAsButton: false,
      onAction: NOOP,
    },
    {
      type: 'item',
      key: 'compact',
      title: 'Compact view',
      icon: DocumentsIcon,
      disabled: {reason: 'Not available in this layout'},
      renderAsButton: false,
      onAction: NOOP,
    },
  ],
}

const ACTIONS_GROUP: _PaneMenuGroup = {
  type: 'group',
  key: 'actions',
  title: 'Document actions',
  expanded: true,
  renderAsButton: false,
  children: [
    {
      type: 'item',
      key: 'duplicate',
      title: 'Duplicate',
      icon: CopyIcon,
      hotkey: 'Control+D',
      renderAsButton: false,
      onAction: NOOP,
    },
    {
      type: 'item',
      key: 'delete',
      title: 'Delete',
      icon: TrashIcon,
      tone: 'critical',
      renderAsButton: false,
      onAction: NOOP,
    },
  ],
}

const NESTED_GROUP: _PaneMenuGroup = {
  type: 'group',
  key: 'nested',
  title: 'More views',
  expanded: false,
  icon: DocumentsIcon,
  renderAsButton: false,
  children: [
    {
      type: 'item',
      key: 'table',
      title: 'Table view',
      icon: DocumentsIcon,
      renderAsButton: false,
      onAction: NOOP,
    },
  ],
}

/**
 * Chromatic sentinel for pane action menus after the Label to ui5 Eyebrow
 * migration. Expanded groups paint the section title as an Eyebrow above
 * their items (selected checkmark, disabled reason, hotkeys, critical
 * tone) and a following group is preceded by a divider. Nested MenuGroup
 * flyouts stay closed. Titles are fixtures; tooltips stay closed.
 */
export function PaneMenuButtonItemStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              expanded group title
            </Text>
            <Card padding={1} radius={2} shadow={2}>
              <Menu>
                <PaneMenuButtonItem isAfterGroup={false} node={DISPLAY_GROUP} />
              </Menu>
            </Card>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              two groups with divider
            </Text>
            <Card padding={1} radius={2} shadow={2}>
              <Menu>
                <PaneMenuButtonItem isAfterGroup={false} node={DISPLAY_GROUP} />
                <PaneMenuButtonItem isAfterGroup node={ACTIONS_GROUP} />
              </Menu>
            </Card>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              nested group closed
            </Text>
            <Card padding={1} radius={2} shadow={2}>
              <Menu>
                <PaneMenuButtonItem isAfterGroup={false} node={NESTED_GROUP} />
              </Menu>
            </Card>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
