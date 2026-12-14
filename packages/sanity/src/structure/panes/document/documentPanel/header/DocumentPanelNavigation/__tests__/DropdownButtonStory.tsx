import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../../../core/astryx'
import {VariantMark} from '../../../../../../../core/variants/components/VariantMark'
import {textStyles} from '../../../../textStyles'
import {DropdownButton} from '../DropdownButton'

const styles = stylex.create({
  card: {
    maxWidth: 480,
  },
})

/** The selected chip only needs the control mounted; the story does not change selection. */
function handleClear() {
  return undefined
}

function Labelled(props: {label: string; testId: string; children: ReactNode}) {
  return (
    <VStack align="start" gap={2}>
      <Text
        as="div"
        type="supporting"
        color="inherit"
        hasCapsize
        weight="medium"
        xstyle={textStyles.muted}
      >
        {props.label}
      </Text>
      <div data-testid={props.testId}>{props.children}</div>
    </VStack>
  )
}

/**
 * The document panel navigation pill in its states: the default option (the trigger alone), a
 * selection in the suggest tone with the remove control beside it, and a long label. `TestWrapper`
 * supplies studio i18n, so the remove control is labelled "Clear selection".
 */
export function DropdownButtonStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack align="start" gap={8}>
          <Labelled label="No selection" testId="dropdown-button-idle">
            <DropdownButton icon={<VariantMark />} text="Variants" />
          </Labelled>
          <Labelled label="Selected" testId="dropdown-button-selected">
            <DropdownButton
              icon={<VariantMark size="row" />}
              onClear={handleClear}
              tone="suggest"
              text="First-time visitors"
            />
          </Labelled>
          <Labelled label="Long label" testId="dropdown-button-long">
            <DropdownButton
              icon={<VariantMark size="row" />}
              onClear={handleClear}
              tone="suggest"
              text="Returning customers from the Nordic region"
            />
          </Labelled>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
