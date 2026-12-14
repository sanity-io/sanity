import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'
import {Code, Text, Flex, VStack} from 'ui5'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type DiffComponent} from '../../types'
import {useChangeVerb} from '../hooks/useChangeVerb'
import {DiffCard} from './DiffCard'
import {DiffTooltip} from './DiffTooltip'
import {FromToArrow} from './FromToArrow'

const styles = stylex.create({
  // Horizontal scroll only. Avoid `overflow-x: auto` on `pre`: CSS pairs it with
  // `overflow-y: auto`, which spuriously shows a vertical scrollbar in flex layouts.
  codeWrapper: {
    maxWidth: '100%',
    minWidth: 0,
    overflowX: 'auto',
    overflowY: 'hidden',
  },
})

const cardStyles: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'block',
  whiteSpace: 'break-spaces',
}

function jsonify(value: unknown): string {
  if (typeof value === 'undefined') {
    return 'undefined'
  }
  return JSON.stringify(value, null, 2)
}

/** @internal */
export const JsonFieldDiff: DiffComponent = ({diff}) => {
  const {t} = useTranslation()
  const changeVerb = useChangeVerb(diff)

  const from = diff.fromValue !== undefined && diff.fromValue !== null && (
    <DiffCard as="del" diff={diff} style={cardStyles}>
      <div {...stylex.props(styles.codeWrapper)}>
        <Code language="json" size={1} trim>
          {jsonify(diff.fromValue)}
        </Code>
      </div>
    </DiffCard>
  )

  const to = diff.toValue !== undefined && diff.toValue !== null && (
    <DiffCard as="ins" diff={diff} style={cardStyles}>
      <div {...stylex.props(styles.codeWrapper)}>
        <Code language="json" size={1} trim>
          {jsonify(diff.toValue)}
        </Code>
      </div>
    </DiffCard>
  )

  const content =
    from && to ? (
      <DiffTooltip description={changeVerb} diff={diff}>
        <VStack gap={3}>
          {from}
          <FromToArrow direction="down" align="center" />
          {to}
        </VStack>
      </DiffTooltip>
    ) : from ? (
      <DiffTooltip description={changeVerb} diff={diff}>
        {from}
      </DiffTooltip>
    ) : to ? (
      <DiffTooltip description={changeVerb} diff={diff}>
        {to}
      </DiffTooltip>
    ) : null

  return (
    <Flex gap={4} paddingY={1} flexDirection="column" flexShrink={0}>
      <Card border padding={3} radius={2} tone="caution">
        <Text size={1} as="div" trim={true} tone="caution">
          {t('changes.unknown-schema-field.description')}
        </Text>
      </Card>
      {content}
    </Flex>
  )
}
