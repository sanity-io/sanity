import {Box, Button, Card, TextArea} from '@sanity/ui'
import {type SyntheticEvent, useCallback, useId, useRef, useState} from 'react'
import {type StudioDiagnostics} from 'sanity'
import {
  DiagnosticsReport,
  parseStudioDiagnostics,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {Heading, Text, Container, Flex, VStack} from 'ui5'

/**
 * The in-studio twin of dev/studio-diagnostics-viewer: paste the JSON copied
 * from a studio's diagnostics panel and render the same DiagnosticsReport,
 * without leaving Studio Radar. Pasted data stays in the browser.
 */
export function DiagnosticsTool() {
  const inputId = useId()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [diagnostics, setDiagnostics] = useState<StudioDiagnostics>()
  const [error, setError] = useState<string>()

  const handleSubmit = useCallback((event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      const parsed = parseStudioDiagnostics(inputRef.current?.value ?? '')
      setDiagnostics(parsed)
      setError(undefined)
      scrollRef.current?.scrollTo({top: 0})
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [])

  const handleReset = useCallback(() => {
    setDiagnostics(undefined)
    setError(undefined)
    scrollRef.current?.scrollTo({top: 0})
  }, [])

  return (
    <Card height="fill" overflow="auto" ref={scrollRef}>
      <Container size={2}>
        <Box padding={[3, 4, 5]}>
          {diagnostics ? (
            <DiagnosticsReport
              diagnostics={diagnostics}
              onRunAgain={handleReset}
              runAgainLabel="Paste another"
            />
          ) : (
            <Card border padding={[4, 5]} radius={3}>
              <form onSubmit={handleSubmit}>
                <VStack gap={4}>
                  <VStack gap={3}>
                    <Heading as="h2" size={2} trim>
                      Paste diagnostics output
                    </Heading>
                    <Text muted size={1} as="div" trim={true}>
                      Copy the JSON from Studio diagnostics and paste it below. The data stays in
                      this browser and is not uploaded anywhere.
                    </Text>
                  </VStack>

                  <VStack gap={3}>
                    <Text as="label" htmlFor={inputId} size={1} weight="medium" trim={true}>
                      Diagnostics JSON
                    </Text>
                    <TextArea
                      autoFocus
                      data-testid="diagnostics-input"
                      fontSize={1}
                      id={inputId}
                      placeholder={'{\n  "diagnosticVersion": 1,\n  ...\n}'}
                      ref={inputRef}
                      rows={18}
                    />
                  </VStack>

                  {error ? (
                    <Card padding={3} radius={2} tone="critical">
                      <Text size={1} as="div" trim={true} tone="critical">
                        {error}
                      </Text>
                    </Card>
                  ) : null}

                  <Flex justifyContent="flex-end">
                    <Button mode="default" text="View diagnostics" tone="primary" type="submit" />
                  </Flex>
                </VStack>
              </form>
            </Card>
          )}
        </Box>
      </Container>
    </Card>
  )
}
