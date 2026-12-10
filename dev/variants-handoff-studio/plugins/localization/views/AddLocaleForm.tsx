// "Add a locale" inside the Localization tool, so Free and Growth never need the Variants tool (12 Nov: no Variants
// item for them). Creates a locale-only variant definition with the real action
// (`sanity.action.variant.definition.create`, see packages/sanity/src/core/variants/ACTIONS.md), id `loc-<locale>`.
// The plan limit is checked before this form shows. Content Lake's own count-limit check is the real guardrail.
import {Box, Button, Card, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {useState} from 'react'
import {useClient} from 'sanity'

import {fallbackChain} from '../plan'

/** Language, optionally with a region: `de`, `de-DE`, `pt-BR`. */
const LOCALE_PATTERN = /^[a-z]{2,3}(-[A-Z]{2})?$/

function normalise(input: string): string {
  const [language = '', region] = input.trim().replace('_', '-').split('-')
  return region ? `${language.toLowerCase()}-${region.toUpperCase()}` : language.toLowerCase()
}

function displayName(locale: string): string | undefined {
  try {
    return new Intl.DisplayNames(['en'], {type: 'language'}).of(locale)
  } catch {
    return undefined
  }
}

export function AddLocaleForm(props: {existing: string[]; onCreated: () => void}) {
  const {existing, onCreated} = props
  const client = useClient({apiVersion: '2025-02-19'})
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const locale = normalise(value)
  const valid = LOCALE_PATTERN.test(locale)
  const duplicate = existing.includes(locale)
  const name = valid ? displayName(locale) : undefined

  function create() {
    setBusy(true)
    setError(null)
    client
      .action({
        actionType: 'sanity.action.variant.definition.create',
        variantId: `loc-${locale.toLowerCase()}`,
        conditions: [{_type: 'condition', name: 'locale', value: locale}],
        priority: 0,
        metadata: {title: name ? `${name} (${locale})` : locale, type: 'variant'},
      })
      .then(() => {
        setBusy(false)
        setValue('')
        onCreated()
      })
      .catch((err: unknown) => {
        setBusy(false)
        setError(err instanceof Error ? err.message : String(err))
      })
  }

  return (
    <Card padding={4} radius={3} border data-testid="localization-add-locale">
      <Stack gap={3}>
        <Text size={1} weight="semibold">
          Add a locale
        </Text>
        <Flex gap={2} align="center">
          <Box flex={1} style={{maxWidth: 240}}>
            <TextInput
              value={value}
              placeholder="de-AT"
              onChange={(event) => setValue(event.currentTarget.value)}
              fontSize={1}
            />
          </Box>
          <Button
            text="Add"
            tone="primary"
            disabled={!valid || duplicate || busy}
            loading={busy}
            onClick={create}
          />
        </Flex>
        <Text size={1} muted>
          {value === ''
            ? 'A language, with a region if it matters: de, de-AT, pt-BR.'
            : duplicate
              ? `${locale} is already a locale.`
              : valid
                ? `${name ?? locale}. Until it has its own translations, readers see ${fallbackChain(locale, existing).join(', then ')}.`
                : 'Use a language code, with a region if it matters: de, de-AT, pt-BR.'}
        </Text>
        {error && (
          <Card padding={2} radius={2} tone="critical">
            <Text size={1}>{error}</Text>
          </Card>
        )}
      </Stack>
    </Card>
  )
}
