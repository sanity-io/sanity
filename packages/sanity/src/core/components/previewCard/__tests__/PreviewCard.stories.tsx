import {DocumentIcon} from '@sanity/icons/Document'
import {Box, Flex, Icon, Text, VStack} from '@sanity/ui'
import {type Meta, type StoryObj} from '@storybook/react-vite'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {TextWithTone} from '../../textWithTone/TextWithTone'
import {PreviewCard} from '../PreviewCard'

const STATES = [
  {label: 'default', props: {}},
  {label: 'selected', props: {selected: true, tone: 'primary'}},
  {label: 'pressed', props: {pressed: true}},
  {label: 'disabled', props: {disabled: true}},
] as const

const AUTHORS = ['Leo Tolstoy', 'Jane Austen', 'Fyodor Dostoevsky', 'Virginia Woolf']

function Row(props: {title: string; status?: string}) {
  return (
    <Flex alignItems="center" gap={3} padding={2}>
      <Icon
        muted
        size={1}
        icon={DocumentIcon}
        style={{margin: '-0.375rem', color: 'var(--card-icon-color)'}}
      />
      <Box flexBasis="0%" flexGrow={1}>
        <Text size={1} truncate={1} as="div" trim={true} style={{color: 'inherit'}}>
          {props.title}
        </Text>
      </Box>
      {props.status && (
        <TextWithTone size={0} tone="caution">
          {props.status}
        </TextWithTone>
      )}
    </Flex>
  )
}

/**
 * The selectable container behind every list row and reference preview. A
 * `styled(Card)` that forwards all `CardProps` and adds two things: it
 * publishes a `PreviewCardContext` so the preview inside can read
 * `usePreviewCard().selected`, and in the `selected`, `pressed` and `:active`
 * states it forces any nested `TextWithTone` to `color: inherit`, so a toned
 * status label does not clash with the selected-row background. The rows
 * below carry a caution-toned status to show that override in effect.
 */
const meta = {
  title: 'Studio/Preview Card',
  component: PreviewCard,
  args: {padding: 1, radius: 2},
} satisfies Meta<typeof PreviewCard>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The four interaction states side by side, then a list with exactly one row
 * selected, the shape of a structure list pane or reference-input result list.
 */
export const AllVariants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={5} padding={4}>
      <Flex flexDirection="column" gap={3} maxWidth="320px">
        {STATES.map(({label, props}) => (
          <VStack gap={2} key={label}>
            <Text muted size={0} weight="medium" as="div" trim={true}>
              {label}
            </Text>
            <PreviewCard padding={1} radius={2} {...props}>
              <Row status="Unpublished" title="Anna Karenina" />
            </PreviewCard>
          </VStack>
        ))}
      </Flex>
      <Box border className={toneClassName()} maxWidth="320px" overflow="hidden" radius={2}>
        <VStack gap={0}>
          {AUTHORS.map((author, index) => (
            <PreviewCard
              as="button"
              key={author}
              padding={1}
              radius={0}
              selected={index === 1}
              style={{cursor: 'pointer', textAlign: 'left', width: '100%'}}
              tone={index === 1 ? 'primary' : 'default'}
              type="button"
            >
              <Row status={index === 2 ? 'Draft' : undefined} title={author} />
            </PreviewCard>
          ))}
        </VStack>
      </Box>
    </Flex>
  ),
}
