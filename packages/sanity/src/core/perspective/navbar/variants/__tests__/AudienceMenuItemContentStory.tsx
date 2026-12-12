import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Icon, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {ToneIcon} from '../../../../../ui-components/toneIcon/ToneIcon'
import {VariantMark} from '../../../../variants/components/VariantMark'
import {renderWithDetailLinkSpace} from '../../PerspectiveDetailLink'
import {AudienceMenuItemContent} from '../AudienceMenuItemContent'

const LONG_TITLE = 'Regional Marketing Launch: plymouth / New / brand-z / rich-customers'
const SHORT_TITLE = 'Norwegian market'

const MISMATCH_ICON = (
  <Icon
    data-testid="mismatch-icon"
    icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />}
    size={1}
  />
)

function Row({title, trailing}: {title: string; trailing?: ReactNode}) {
  return (
    <div style={{width: 300}}>
      {renderWithDetailLinkSpace(
        <AudienceMenuItemContent
          mark={<VariantMark size="row" style={{marginInline: '-0.375rem'}} />}
          title={title}
          trailing={trailing}
        />,
      )}
    </div>
  )
}

function Field({label, children}: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {label}
      </Text>
      <Card radius={2} shadow={1}>
        {children}
      </Card>
    </VStack>
  )
}

/**
 * Chromatic sentinel for an audience row of the variants menu: the leading
 * mark column, a one-line truncated title, and the trailing mismatch icon in a
 * column of its own so it never sits under the title or the detail-link space.
 */
export function AudienceMenuItemContentStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4}>
        <VStack gap={5}>
          <Field label="short title">
            <Row title={SHORT_TITLE} />
          </Field>
          <Field label="truncated title">
            <Row title={LONG_TITLE} />
          </Field>
          <Field label="truncated title with mismatch">
            <Row title={LONG_TITLE} trailing={MISMATCH_ICON} />
          </Field>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
