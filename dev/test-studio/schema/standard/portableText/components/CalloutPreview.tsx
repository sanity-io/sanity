import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode} from 'react'
import {type PreviewProps} from 'sanity'

type CardVariant = NonNullable<ComponentProps<typeof Card>['variant']>

const VARIANT_BY_TONE: Record<string, CardVariant> = {
  default: 'default',
  transparent: 'transparent',
  primary: 'blue',
  positive: 'green',
  caution: 'yellow',
  critical: 'red',
  suggest: 'purple',
}

const styles = stylex.create({
  body: {flexBasis: '0%', flexGrow: 1},
})

type CalloutPreviewProps = PreviewProps & {
  tone?: string
}

export function CalloutPreview(props: CalloutPreviewProps) {
  const tone = props.tone || 'default'

  return (
    <Card variant={VARIANT_BY_TONE[tone] ?? 'default'} padding={0}>
      <HStack align="start">
        <VStack padding={3} xstyle={styles.body}>
          <Text type="supporting" weight="semibold" as="div">
            {(props.title as ReactNode) || <>Untitled</>} ({tone})
          </Text>
          {props.subtitle ? (
            <Text type="supporting" color="secondary" as="div">
              {props.subtitle as ReactNode}
            </Text>
          ) : null}
        </VStack>
        <div>{props.actions as ReactNode}</div>
      </HStack>
    </Card>
  )
}
