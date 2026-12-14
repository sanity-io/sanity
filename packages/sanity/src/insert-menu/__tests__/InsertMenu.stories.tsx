import {BlockquoteIcon} from '@sanity/icons/Blockquote'
import {CodeBlockIcon} from '@sanity/icons/CodeBlock'
import {ImageIcon} from '@sanity/icons/Image'
import {LinkIcon} from '@sanity/icons/Link'
import {PlayIcon} from '@sanity/icons/Play'
import {StarIcon} from '@sanity/icons/Star'
import {ThListIcon} from '@sanity/icons/ThList'
import {Schema} from '@sanity/schema'
import {type SchemaType} from '@sanity/types'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import noop from 'lodash-es/noop.js'
import {type ComponentType} from 'react'
import {Box, Flex, Text, VStack} from '@sanity/ui'

import {toneProps} from '../../ui-components/tones/tones'
import {InsertMenu, type InsertMenuProps} from '../InsertMenu'

const BLOCKS: Array<[name: string, title: string, icon: ComponentType]> = [
  ['hero', 'Hero', StarIcon],
  ['figure', 'Image', ImageIcon],
  ['video', 'Video', PlayIcon],
  ['quote', 'Quote', BlockquoteIcon],
  ['code', 'Code', CodeBlockIcon],
  ['table', 'Table', ThListIcon],
  ['link', 'Link', LinkIcon],
]

const schema = Schema.compile({
  name: 'insert-menu-story',
  types: BLOCKS.map(([name, title, icon]) => ({
    name,
    title,
    icon,
    type: 'object',
    fields: [{name: 'title', type: 'string'}],
  })),
})

const SCHEMA_TYPES: SchemaType[] = BLOCKS.map(([name]) => schema.get(name)!)

// The array input and Portable Text toolbar pass the `inputs.array.insert-menu.*`
// studio strings through as labels; fixed copy keeps the story hermetic.
const LABELS: InsertMenuProps['labels'] = {
  'insert-menu.filter.all-items': 'All',
  'insert-menu.search.no-results': 'No items found',
  'insert-menu.search.placeholder': 'Search',
  'insert-menu.toggle-grid-view.tooltip': 'Toggle grid view',
  'insert-menu.toggle-list-view.tooltip': 'Toggle list view',
}

const GROUPS: InsertMenuProps['groups'] = [
  {name: 'media', title: 'Media', of: ['figure', 'video']},
  {name: 'text', title: 'Text', of: ['quote', 'code']},
]

/**
 * The menu the array input's "Add item" button and the Portable Text
 * toolbar's insert buttons open, rendered outside its popover.
 */
const meta = {
  title: 'Insert Menu/Insert Menu',
  component: InsertMenu,
} satisfies Meta<typeof InsertMenu>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Chromatic sentinel for the list and grid results after the ui5
 * Stack-to-Flex migration: the `gap` between list rows, the tab strip and
 * search field above them, and the grid's tile spacing and icon placeholders.
 * The bare list (fewer than six types, so `filter: 'auto'` hides the search
 * field and no groups) is the shape most array fields see.
 */
export const Views: Story = {
  args: {labels: LABELS, onSelect: noop, schemaTypes: SCHEMA_TYPES},
  render: (args) => (
    <Box padding={4} {...toneProps('default')}>
      <Flex alignItems="flex-start" gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            list
          </Text>
          <Box radius={2} shadow={2} width="280px" {...toneProps('default')}>
            <InsertMenu {...args} schemaTypes={SCHEMA_TYPES.slice(0, 4)} />
          </Box>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            list with search and groups
          </Text>
          <Box radius={2} shadow={2} width="280px" {...toneProps('default')}>
            <InsertMenu {...args} groups={GROUPS} views={[{name: 'list'}, {name: 'grid'}]} />
          </Box>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            grid with search and groups
          </Text>
          <Box radius={2} shadow={2} width="280px" {...toneProps('default')}>
            <InsertMenu {...args} groups={GROUPS} views={[{name: 'grid'}, {name: 'list'}]} />
          </Box>
        </VStack>
      </Flex>
    </Box>
  ),
}
