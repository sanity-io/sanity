import {Card} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type CSSProperties, type ReactNode} from 'react'
import {Flex, Text, VStack} from 'ui5'

import {
  STATUS_MARKS,
  type StatusMarkName,
} from '../../../../../ui-components/statusMark/statusMarkGeometry'
import {LeadingGlyph} from '../LeadingGlyph'
import {StatusBadge} from '../StatusBadge'

const MARKS = Object.keys(STATUS_MARKS) as StatusMarkName[]
const CELL_CLASS = 'story-leading-glyph-cell'

const CELL: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 21,
  height: 21,
}

const SELECTED_CELL: CSSProperties = {
  ...CELL,
  background: 'light-dark(var(--sui-blue-600), var(--sui-blue-400))',
}

function Field({label, children}: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {label}
      </Text>
      {children}
    </VStack>
  )
}

function Cell({children, selected = false}: {children: ReactNode; selected?: boolean}) {
  return <span style={selected ? SELECTED_CELL : CELL}>{children}</span>
}

/**
 * Chromatic sentinel for the inventory's leading-column cell (`LeadingGlyph`)
 * and the editing / served `StatusBadge`. Every mark at row size, the empty
 * Default cell, the same marks on the open-version blue, then the badge tones
 * the inventory paints.
 */
function LeadingGlyphStory() {
  return (
    <Card padding={4}>
      <VStack gap={5}>
        <Field label="row marks, empty first">
          <Flex alignItems="center" gap={3}>
            <Cell>
              <LeadingGlyph className={CELL_CLASS} data-testid="leading-glyph-empty" />
            </Cell>
            {MARKS.map((mark) => (
              <Cell key={mark}>
                <LeadingGlyph
                  className={CELL_CLASS}
                  mark={mark}
                  data-testid={`leading-glyph-${mark}`}
                />
              </Cell>
            ))}
          </Flex>
        </Field>
        <Field label="selected on open-version blue">
          <Flex alignItems="center" gap={3}>
            {MARKS.map((mark) => (
              <Cell key={mark} selected>
                <LeadingGlyph
                  className={CELL_CLASS}
                  mark={mark}
                  selected
                  data-testid={`leading-glyph-selected-${mark}`}
                />
              </Cell>
            ))}
          </Flex>
        </Field>
        <Field label="status badges">
          <Flex alignItems="center" gap={2}>
            <StatusBadge radius={2} tone="primary" data-badge="editing">
              Editing
            </StatusBadge>
            <StatusBadge radius={2} tone="positive" data-badge="served">
              Served
            </StatusBadge>
            <StatusBadge radius={2} tone="suggest" data-badge="served">
              Served instead
            </StatusBadge>
          </Flex>
        </Field>
      </VStack>
    </Card>
  )
}

const meta = {
  title: 'Document Group Inventory/Leading Glyph',
  component: LeadingGlyphStory,
} satisfies Meta<typeof LeadingGlyphStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {}
