import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import * as stylex from '@stylexjs/stylex'
import {expect, waitFor} from 'storybook/test'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioCard} from '../../astryx'
import {ChangeFieldWrapper} from '../ChangeFieldWrapper'
import {ChangeIndicator} from '../ChangeIndicator'
import {ChangeConnectorRoot} from '../overlay/ChangeConnectorRoot'

const NOOP = () => undefined

const styles = stylex.create({
  row: {gap: primitives['--sanity-space-6']},
  column: {flex: 1},
})
const TITLE_PATH = ['title']

/**
 * Chromatic sentinel for the form-side change indicator (`ChangeIndicator`,
 * which reports the field to the connector tracker and paints the change bar)
 * and the review-changes-side `ChangeFieldWrapper`, whose only visible output
 * is the connector the overlay draws between the two while review changes is
 * open. Rendered inside `TestWrapper` for layers, i18n and the outer review
 * changes context.
 */
const meta = {
  title: 'Change Indicators/Change Indicator',
  component: ChangeIndicator,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
} satisfies Meta<typeof ChangeIndicator>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  args: {path: TITLE_PATH, hasFocus: false, isChanged: true},
  render: () => (
    <StudioCard padding={4}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            changed
          </Text>
          <ChangeIndicator path={TITLE_PATH} hasFocus={false} isChanged>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Changed field"
              onChange={NOOP}
              value="Changed field"
            />
          </ChangeIndicator>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            changed + focus
          </Text>
          <ChangeIndicator path={TITLE_PATH} hasFocus isChanged>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Changed field with focus"
              onChange={NOOP}
              value="Changed field with focus"
            />
          </ChangeIndicator>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            changed + hover effect
          </Text>
          <ChangeIndicator path={TITLE_PATH} hasFocus={false} isChanged withHoverEffect>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Changed field with hover effect"
              onChange={NOOP}
              value="Changed field with hover effect"
            />
          </ChangeIndicator>
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" type="supporting" hasCapsize>
            unchanged
          </Text>
          <ChangeIndicator path={TITLE_PATH} hasFocus={false} isChanged={false}>
            <TextInput
              isLabelHidden
              isReadOnly
              label="Unchanged field"
              onChange={NOOP}
              value="Unchanged field"
            />
          </ChangeIndicator>
        </VStack>
      </VStack>
    </StudioCard>
  ),
}

/**
 * A focused, changed field on the form side and its diff on the review changes
 * side inside their own open `ChangeConnectorRoot`, so the overlay draws the
 * connector between them. The positioned wrapper is what the overlay measures
 * offsets against.
 */
export const Connector: Story = {
  args: {path: TITLE_PATH, hasFocus: true, isChanged: true},
  render: () => (
    <div style={{position: 'relative'}}>
      <ChangeConnectorRoot isReviewChangesOpen onOpenReviewChanges={NOOP} onSetFocus={NOOP}>
        <HStack padding={5} xstyle={styles.row}>
          <VStack gap={2} xstyle={styles.column}>
            <Text as="div" color="secondary" type="supporting" hasCapsize>
              form field
            </Text>
            <ChangeIndicator path={TITLE_PATH} hasFocus isChanged>
              <TextInput
                isLabelHidden
                isReadOnly
                label="A brave new title"
                onChange={NOOP}
                value="A brave new title"
              />
            </ChangeIndicator>
          </VStack>
          <VStack gap={2} xstyle={styles.column}>
            <Text as="div" color="secondary" type="supporting" hasCapsize>
              review changes
            </Text>
            <ChangeFieldWrapper path={TITLE_PATH} hasRevertHover={false}>
              <StudioCard border padding={3} radius={2}>
                <Text as="div" type="supporting" hasCapsize>
                  <del>An old title</del> A brave new title
                </Text>
              </StudioCard>
            </ChangeFieldWrapper>
          </VStack>
        </HStack>
      </ChangeConnectorRoot>
    </div>
  ),
  play: async () => {
    // The overlay measures after a frame; wait for the connector path before
    // archiving so the snapshot always includes it.
    await waitFor(
      () =>
        expect(
          document.querySelector('[data-testid="change-connectors-overlay"] path'),
        ).not.toBeNull(),
      {timeout: 5000},
    )
  },
}
