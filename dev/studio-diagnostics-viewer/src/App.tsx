import {Banner} from '@astryxdesign/core/Banner'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {VStack} from '@astryxdesign/core/VStack'
import {lazy, Suspense, type SyntheticEvent, useCallback, useState} from 'react'
import {type StudioDiagnostics} from 'sanity'

// Loaded on demand so the initial paste screen doesn't carry the sanity
// package; the report and the parser share the same lazy chunk. Module-scope
// because React Compiler cannot lower import() inside a component body.
const loadSanityModule = () =>
  import('sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy')

const DiagnosticsReport = lazy(() =>
  loadSanityModule().then((module) => ({default: module.DiagnosticsReport})),
)

export function App() {
  const [input, setInput] = useState('')
  const [diagnostics, setDiagnostics] = useState<StudioDiagnostics>()
  const [error, setError] = useState<string>()
  const [parsing, setParsing] = useState(false)

  const handleSubmit = useCallback(
    async (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()

      setParsing(true)
      try {
        const {parseStudioDiagnostics} = await loadSanityModule()
        const parsed = parseStudioDiagnostics(input)
        setDiagnostics(parsed)
        setError(undefined)
        window.scrollTo({top: 0})
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause))
      }
      setParsing(false)
    },
    [input],
  )

  const handleReset = useCallback(() => {
    setInput('')
    setDiagnostics(undefined)
    setError(undefined)
    window.scrollTo({top: 0})
  }, [])

  if (diagnostics) {
    return (
      <main className="viewer-page viewer-page-report">
        <VStack padding={5}>
          <VStack gap={8}>
            <ViewerHeader />
            <Suspense fallback={<ReportLoadingState />}>
              <DiagnosticsReport
                diagnostics={diagnostics}
                onRunAgain={handleReset}
                runAgainLabel="Paste another"
              />
            </Suspense>
          </VStack>
        </VStack>
      </main>
    )
  }

  return (
    <main className="viewer-page">
      <VStack padding={5}>
        <VStack gap={8}>
          <ViewerHeader />

          <Card padding={8} elevation="low">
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
                  <Button
                    isLoading={parsing}
                    label="View diagnostics"
                    variant="primary"
                    type="submit"
                  />
                </HStack>
              </VStack>
            </form>
          </Card>
        </VStack>
      </VStack>
    </main>
  )
}

function ReportLoadingState() {
  return (
    <Card padding={5}>
      <Text type="supporting" color="secondary" as="div">
        Loading report…
      </Text>
    </Card>
  )
}

function ViewerHeader() {
  return (
    <VStack gap={2}>
      <Heading level={1}>Studio diagnostics viewer</Heading>
      <Text type="supporting" color="secondary" as="div">
        Inspect diagnostics gathered from a Sanity Studio session.
      </Text>
    </VStack>
  )
}
