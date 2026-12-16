import {Card, Stack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {type CSSProperties, type ReactNode} from 'react'
import {Flex, Grid, Text} from 'ui5'

import {MenuLeadingColumn} from '../../menuLeadingColumn/MenuLeadingColumn'
import {StatusMark} from '../StatusMark'
import {type StatusMarkName, type StatusMarkSize} from '../statusMarkGeometry'

const MARKS: StatusMarkName[] = [
  'published',
  'draft',
  'undecided',
  'asap',
  'scheduled',
  'agent',
  'variant',
  'variant-empty',
]
const SIZES: StatusMarkSize[] = ['row', 'list', 'inline']

// The inventory's open-version blue (blue-600 / blue-400). StatusMark then
// takes its tone's emphasized foreground so the glyph stays readable.
const SELECTED_BACKGROUND: CSSProperties = {
  background: 'light-dark(var(--sui-blue-600), var(--sui-blue-400))',
  padding: '8px',
  borderRadius: '4px',
}

function Caption({children}: {children: ReactNode}) {
  return (
    <Text muted size={1} weight="medium" as="div" trim={true}>
      {children}
    </Text>
  )
}

/**
 * Chromatic sentinel for the status-mark primitive: every drawing at row,
 * list and inline size, then the same marks in the 21px menu leading
 * column, then selected on the strong selected blue. Tone and optical size
 * live in CSS variables the Sanity UI theme owns, so a token or drawing
 * drift is a snapshot miss TypeScript cannot catch.
 */
const meta = {
  title: 'UI Components/Status Mark',
  component: StatusMark,
} satisfies Meta<typeof StatusMark>

export default meta
type Story = StoryObj<typeof meta>

export const AllVariants: Story = {
  args: {mark: 'published'},
  render: () => (
    <Card padding={4}>
      <Stack gap={5}>
        {SIZES.map((size) => (
          <Stack key={size} gap={2}>
            <Caption>size="{size}"</Caption>
            <Grid gap={3} gridTemplateColumns={`repeat(${MARKS.length}, minmax(0, 1fr))`}>
              {MARKS.map((mark) => (
                <Flex key={mark} alignItems="center" flexDirection="column" gap={2}>
                  <StatusMark mark={mark} size={size} />
                  <Text muted size={0} as="div" trim={true}>
                    {mark}
                  </Text>
                </Flex>
              ))}
            </Grid>
          </Stack>
        ))}
        <Stack gap={2}>
          <Caption>row size in the 21px menu leading column</Caption>
          <Flex gap={2}>
            {MARKS.map((mark) => (
              <MenuLeadingColumn key={mark}>
                <StatusMark mark={mark} size="row" />
              </MenuLeadingColumn>
            ))}
          </Flex>
        </Stack>
        <Stack gap={2}>
          <Caption>selected on the open-version blue</Caption>
          <Flex gap={2} style={SELECTED_BACKGROUND}>
            {MARKS.map((mark) => (
              <StatusMark key={mark} mark={mark} selected size="row" />
            ))}
          </Flex>
        </Stack>
      </Stack>
    </Card>
  ),
}
