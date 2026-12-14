/* oxlint-disable i18next/no-literal-string */
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import startCase from 'lodash-es/startCase.js'
import {useEffect} from 'react'

import {StudioCard} from '../../astryx'

const styles = stylex.create({
  message: {whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'},
  stack: {marginTop: primitives['--sanity-space-4'], overflow: 'auto'},
})

/**
 * @internal
 */
export interface ErrorMessageProps {
  message: string
  stack?: string
  error: unknown
  path: Array<{name: string; type: string}>
}

/**
 * @internal
 */
export function ErrorMessage({error, message, path, stack}: ErrorMessageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const last = path[path.length - 1]

  return (
    <VStack gap={5} padding={5}>
      <VStack gap={2}>
        <Text weight="medium" type="large" as="div" hasCapsize>
          {startCase(last.type)} Error
        </Text>
      </VStack>

      <StudioCard tone="critical" overflow="auto" padding={4}>
        <Text type="code" size="xsm" as="div" color="inherit" xstyle={styles.message} hasCapsize>
          {message}
        </Text>
      </StudioCard>

      <VStack as="ul" gap={2}>
        {path.map(({name, type}, index) => (
          // oxlint-disable-next-line no-array-index-key
          <HStack key={index} as="li" gap={2} align="center">
            <div>
              <Text type="code" size="xsm" as="div" hasCapsize>
                {name}
              </Text>
            </div>
            <div>
              <Text type="supporting" color="secondary" as="div" hasCapsize>
                {type}
              </Text>
            </div>
          </HStack>
        ))}
      </VStack>

      {stack && (
        <details>
          <summary>
            <Text as="span" hasCapsize>
              Stack Trace
            </Text>
          </summary>

          <div {...stylex.props(styles.stack)}>
            <CodeBlock
              code={stack}
              hasCopyButton={false}
              hasLanguageLabel={false}
              container="section"
              width="100%"
            />
          </div>
        </details>
      )}
    </VStack>
  )
}
