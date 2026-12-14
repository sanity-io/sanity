import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type DiffComponent} from '../../types'
import {useChangeVerb} from '../hooks/useChangeVerb'
import {DiffCard} from './DiffCard'
import {DiffTooltip} from './DiffTooltip'
import {FromToArrow} from './FromToArrow'

const styles = stylex.create({
  // Horizontal scroll only. Avoid `overflow-x: auto` alone on a `pre`: CSS pairs it with
  // `overflow-y: auto`, which spuriously shows a vertical scrollbar in flex layouts.
  codeWrapper: {
    maxWidth: '100%',
    minWidth: 0,
    overflowX: 'auto',
    overflowY: 'hidden',
  },
  content: {
    flexShrink: 0,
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

function JsonCode({code}: {code: string}) {
  return (
    <div {...stylex.props(styles.codeWrapper)}>
      <CodeBlock
        code={code}
        container="section"
        hasCopyButton={false}
        hasLanguageLabel={false}
        language="json"
        size="sm"
        width="100%"
      />
    </div>
  )
}

/** @internal */
export const JsonFieldDiff: DiffComponent = ({diff}) => {
  const {t} = useTranslation()
  const changeVerb = useChangeVerb(diff)

  const from = diff.fromValue !== undefined && diff.fromValue !== null && (
    <DiffCard as="del" diff={diff} style={cardStyles}>
      <JsonCode code={jsonify(diff.fromValue)} />
    </DiffCard>
  )

  const to = diff.toValue !== undefined && diff.toValue !== null && (
    <DiffCard as="ins" diff={diff} style={cardStyles}>
      <JsonCode code={jsonify(diff.toValue)} />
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
    <VStack gap={5} paddingBlock={1} xstyle={styles.content}>
      <StudioCard border padding={3} radius={2} tone="caution">
        <Text as="div" color="inherit" hasCapsize type="supporting">
          {t('changes.unknown-schema-field.description')}
        </Text>
      </StudioCard>
      {content}
    </VStack>
  )
}
