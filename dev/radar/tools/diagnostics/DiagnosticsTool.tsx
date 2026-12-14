import {Banner} from '@astryxdesign/core/Banner'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type SyntheticEvent, useCallback, useRef, useState} from 'react'
import {type StudioDiagnostics} from 'sanity'
import {
  DiagnosticsReport,
  parseStudioDiagnostics,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

const styles = stylex.create({
  page: {boxSizing: 'border-box', height: '100%', overflow: 'auto'},
  container: {marginInline: 'auto', maxWidth: 'var(--sanity-container-2)', width: '100%'},
})

/**
 * The in-studio twin of dev/studio-diagnostics-viewer: paste the JSON copied
 * from a studio's diagnostics panel and render the same DiagnosticsReport,
 * without leaving Studio Radar. Pasted data stays in the browser.
 */
export function DiagnosticsTool() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [diagnostics, setDiagnostics] = useState<StudioDiagnostics>()
  const [error, setError] = useState<string>()

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()

      try {
        const parsed = parseStudioDiagnostics(input)
        setDiagnostics(parsed)
        setError(undefined)
        scrollRef.current?.scrollTo({top: 0})
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause))
      }
    },
    [input],
  )

  const handleReset = useCallback(() => {
    setInput('')
    setDiagnostics(undefined)
    setError(undefined)
    scrollRef.current?.scrollTo({top: 0})
  }, [])

  return (
    <VStack ref={scrollRef} xstyle={styles.page}>
      <VStack padding={8} xstyle={styles.container}>
        {diagnostics ? (
          <DiagnosticsReport
            diagnostics={diagnostics}
            onRunAgain={handleReset}
            runAgainLabel="Paste another"
          />
        ) : (
          <Card padding={8}>
            <form onSubmit={handleSubmit}>
              <VStack gap={5}>
                <VStack gap={3}>
                  <Heading level={2}>Paste diagnostics output</Heading>
                  <Text type="supporting" color="secondary" as="div">
                    Copy the JSON from Studio diagnostics and paste it below. The data stays in this
                    browser and is not uploaded anywhere.
                  </Text>
                </VStack>

                <TextArea
                  hasAutoFocus
                  data-testid="diagnostics-input"
                  label="Diagnostics JSON"
                  placeholder={'{\n  "diagnosticVersion": 1,\n  ...\n}'}
                  rows={18}
                  value={input}
                  onChange={setInput}
                />

                {error ? <Banner status="error" title={error} /> : null}

                <HStack justify="end">
                  <Button label="View diagnostics" variant="primary" type="submit" />
                </HStack>
              </VStack>
            </form>
          </Card>
        )}
      </VStack>
    </VStack>
  )
}
