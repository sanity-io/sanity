import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'
import {Box, Card, Container, Flex, Grid, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {Code} from '@sanity/ui/code'
import {type ReactNode, useState} from 'react'
import {definePlugin} from 'sanity'

import {type Conditions, DEMO_QUERY_DISPLAY, type DemoResult, type VariantDefinition} from './query'
import {StorefrontPreview} from './StorefrontPreview'
import {type DemoState, useDemoResults, useVariantDefinitions} from './useDemoData'
import {VariantFetchCode} from './VariantFetchCode'

interface CodeLine {
  text: string
  highlight?: boolean
}

function CodeBlock(props: {lines: CodeLine[]; size?: number}) {
  const {lines, size = 1} = props
  return (
    <Card padding={3} radius={2} border tone="transparent">
      <Stack gap={2}>
        {lines.map((line) =>
          line.highlight ? (
            <Card key={line.text} tone="positive" padding={1} radius={1} style={{margin: -4}}>
              <Code size={size}>{line.text}</Code>
            </Card>
          ) : (
            <Code key={line.text} size={size}>
              {line.text}
            </Code>
          ),
        )}
      </Stack>
    </Card>
  )
}

/** The condition keys the demo offers; definitions using any other key are left out. */
const DEMO_CONDITION_KEYS = ['audience', 'treatment']

function hasConditions(conditions: Conditions | null | undefined): conditions is Conditions {
  return Boolean(conditions && Object.keys(conditions).length > 0)
}

function isDemoDefinition(definition: VariantDefinition): boolean {
  return (
    hasConditions(definition.conditions) &&
    Object.keys(definition.conditions).every((key) => DEMO_CONDITION_KEYS.includes(key))
  )
}

function isSameConditions(a: Conditions | null | undefined, b: Conditions): boolean {
  const aEntries = Object.entries(a ?? {})
  return (
    aEntries.length === Object.keys(b).length && aEntries.every(([key, value]) => b[key] === value)
  )
}

/**
 * Every demo condition key with its values, keys in `DEMO_CONDITION_KEYS` order and values in the
 * order the definitions were created.
 */
function getConditionOptions(definitions: VariantDefinition[]): [string, string[]][] {
  const options = new Map<string, string[]>()
  for (const definition of definitions) {
    for (const [key, value] of Object.entries(definition.conditions ?? {})) {
      const values = options.get(key) ?? []
      if (!values.includes(value)) values.push(value)
      options.set(key, values)
    }
  }
  return Array.from(options).toSorted(
    ([a], [b]) => DEMO_CONDITION_KEYS.indexOf(a) - DEMO_CONDITION_KEYS.indexOf(b),
  )
}

function ColumnResult(props: {state: DemoState; render: (base: DemoResult) => ReactNode}) {
  const {state, render} = props
  if (state.status === 'loading') {
    return (
      <Flex justify="center" padding={5}>
        <Spinner muted />
      </Flex>
    )
  }
  if (state.status === 'error') {
    return (
      <Card padding={3} radius={2} tone="critical">
        <Text size={1}>{state.error}</Text>
      </Card>
    )
  }
  return render(state.base)
}

/**
 * Spans two rows of the parent grid (snippet, result) through a subgrid, so the rows of both
 * columns share their heights and the two previews start on the same line.
 */
function Column(props: {code: ReactNode; children: ReactNode}) {
  return (
    <div style={{display: 'grid', gridTemplateRows: 'subgrid', gridRow: 'span 2'}}>
      {props.code}
      <div>{props.children}</div>
    </div>
  )
}

const QUERY_SECTION_LINES: CodeLine[] = [{text: DEMO_QUERY_DISPLAY}]

function QueryingVariantsTool() {
  const definitions = useVariantDefinitions()
  const definitionsWithConditions = definitions?.filter(isDemoDefinition)
  const [conditions, setConditions] = useState<Conditions>({})
  const requestConditions = hasConditions(conditions) ? conditions : undefined
  const state = useDemoResults(requestConditions)
  const editVariant = requestConditions
    ? definitionsWithConditions?.find((definition) =>
        isSameConditions(definition.conditions, requestConditions),
      )?.variantId
    : ''

  return (
    <Box height="fill" overflow="auto">
      <Container width={5} padding={5}>
        <Stack gap={5}>
          <Stack gap={3}>
            <Heading size={2}>Querying variants</Heading>
            <Text muted size={1}>
              The same query, sent without and with variant conditions. Documents with matching
              variant content return it; every other document returns its base content.
            </Text>
          </Stack>

          <CodeBlock lines={QUERY_SECTION_LINES} size={0} />

          <Grid gridTemplateColumns={[1, 1, 2]} gapX={5} gapY={4}>
            <Column code={<CodeBlock lines={[{text: 'const data = await client.fetch(query)'}]} />}>
              <ColumnResult
                state={state}
                render={(base) => <StorefrontPreview result={base} editVariant="" />}
              />
            </Column>

            <Column
              code={
                <VariantFetchCode
                  options={getConditionOptions(definitionsWithConditions ?? [])}
                  conditions={conditions}
                  onChange={setConditions}
                />
              }
            >
              {definitions !== undefined && !definitionsWithConditions?.length ? (
                <Card padding={3} radius={2} tone="caution">
                  <Text size={1}>
                    No variant definitions with conditions. Run
                    dev/test-studio/scripts/seed-coffee-shop-variants.ts to create them.
                  </Text>
                </Card>
              ) : (
                <ColumnResult
                  state={state}
                  render={(base) => (
                    // Without conditions the variant column sends the plain query, so it shows
                    // the base result and nothing is marked as changed.
                    <StorefrontPreview
                      result={(state.status === 'ready' && state.variant) || base}
                      baseResult={base}
                      editVariant={editVariant}
                    />
                  )}
                />
              )}
            </Column>
          </Grid>
        </Stack>
      </Container>
    </Box>
  )
}

export const variantsQueryDemoTool = definePlugin({
  name: 'variants-query-demo',
  tools: [
    {
      name: 'querying-variants',
      title: 'Querying variants',
      icon: SplitVerticalIcon,
      component: QueryingVariantsTool,
    },
  ],
})
