// The health page (rule 5): the data adapter against every fixture and against this workspace's
// live dataset, the seams, and the build stamp. scripts/deploy.mts runs the same adapter checks
// before it deploys. Reads only.

import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {PlugIcon} from '@sanity/icons/Plug'
import {Badge, Box, Card, Container, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {definePlugin, useClient, useWorkspace} from 'sanity'

import {SEAMS} from '../baseline'
import {DEFINITIONS_QUERY, readDefinitions, type AdapterReport} from '../data/conditions'
import broken from '../data/fixtures/broken-shapes.json'
import mixed from '../data/fixtures/mixed-shapes.json'
import {datasetLabel} from '../workspaces'
import {HEALTH_TOOL_NAME, StampDetails} from './BuildStamp'

const FIXTURES = [mixed, broken]

interface CheckResult {
  name: string
  note: string
  ok: boolean
  report: AdapterReport | null
  detail: string
}

function checkFixture(fixture: (typeof FIXTURES)[number]): CheckResult {
  const report = readDefinitions(fixture.documents)
  const ok = report.withProblems.length === fixture.expectProblems
  return {
    name: `Fixture: ${fixture.name}`,
    note: fixture.note,
    ok,
    report,
    detail: `${report.total} definitions, ${report.byShape.list} as a list, ${report.byShape.object} as an object; ${report.withProblems.length} reported, ${fixture.expectProblems} expected`,
  }
}

function useLiveCheck(): CheckResult | null {
  const client = useClient({apiVersion: '2025-08-18'})
  const workspace = useWorkspace()
  const [result, setResult] = useState<CheckResult | null>(null)
  useEffect(() => {
    let cancelled = false
    client
      .fetch(DEFINITIONS_QUERY, {}, {perspective: 'raw'})
      .then((docs: unknown) => {
        if (cancelled) return
        const report = readDefinitions(docs)
        setResult({
          name: `Live: ${datasetLabel(workspace.dataset)}`,
          note: 'Every variant definition in this workspace’s dataset, read through the adapter.',
          ok: report.withProblems.length === 0,
          report,
          detail: `${report.total} definitions, ${report.byShape.list} as a list, ${report.byShape.object} as an object (still to migrate), ${report.withProblems.length} with problems`,
        })
      })
      .catch((error: Error) => {
        if (cancelled) return
        setResult({
          name: `Live: ${datasetLabel(workspace.dataset)}`,
          note: 'The query failed.',
          ok: false,
          report: null,
          detail: error.message,
        })
      })
    return () => {
      cancelled = true
    }
  }, [client, workspace.dataset])
  return result
}

function CheckCard(props: {result: CheckResult}) {
  const {result} = props
  return (
    <Card
      padding={3}
      radius={3}
      border
      tone={result.ok ? 'positive' : 'critical'}
      data-testid="health-check"
    >
      <Stack gap={3}>
        <Flex gap={2} align="center">
          <Text size={2}>{result.ok ? <CheckmarkCircleIcon /> : <ErrorOutlineIcon />}</Text>
          <Box flex={1}>
            <Text size={1} weight="semibold">
              {result.name}
            </Text>
          </Box>
          <Badge tone={result.ok ? 'positive' : 'critical'}>{result.ok ? 'Green' : 'Red'}</Badge>
        </Flex>
        <Text size={1} muted>
          {result.note}
        </Text>
        <Text size={1}>{result.detail}</Text>
        {result.report && result.report.withProblems.length > 0 && (
          <Stack gap={2}>
            {result.report.withProblems.map((d) => (
              <Text key={d._id + d.problems.join()} size={0} muted>
                <code>{d._id}</code>: {d.problems.join('; ')}
              </Text>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  )
}

function HealthPage() {
  const live = useLiveCheck()
  const fixtures = FIXTURES.map(checkFixture)
  const all = live ? [...fixtures, live] : fixtures
  const green = live !== null && all.every((r) => r.ok)
  return (
    <Box padding={4} style={{overflow: 'auto', height: '100%'}} data-testid="health-page">
      <Container width={2}>
        <Stack gap={4}>
          <Flex align="center" gap={3}>
            <Heading size={2}>Design Studio health</Heading>
            {live ? (
              <Badge
                tone={green ? 'positive' : 'critical'}
                fontSize={1}
                data-testid="health-verdict"
              >
                {green ? 'All green' : 'Red: do not deploy'}
              </Badge>
            ) : (
              <Spinner muted />
            )}
          </Flex>
          <Text size={1} muted>
            Every document read goes through one adapter. It turns any stored shape of a variant
            definition’s conditions into main’s list, and reports a shape it does not know instead
            of crashing.
          </Text>
          <StampDetails />
          {all.map((r) => (
            <CheckCard key={r.name} result={r} />
          ))}
          <Stack gap={3}>
            <Heading size={1}>Seams</Heading>
            {SEAMS.map((seam) => (
              <Card key={seam.id} padding={3} radius={3} border>
                <Stack gap={2}>
                  <Flex gap={2} align="center">
                    <Text size={1} weight="semibold">
                      {seam.title}
                    </Text>
                    <Badge tone={seam.status === 'merged' ? 'positive' : 'caution'} fontSize={0}>
                      {seam.status}
                    </Badge>
                    {seam.pr && <Text size={1}>{seam.pr}</Text>}
                  </Flex>
                  <Text size={1} muted>
                    {seam.slot}
                  </Text>
                </Stack>
              </Card>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  )
}

export const healthTool = definePlugin({
  name: 'studio-design/health',
  tools: [{name: HEALTH_TOOL_NAME, title: 'Health', icon: PlugIcon, component: HealthPage}],
})
