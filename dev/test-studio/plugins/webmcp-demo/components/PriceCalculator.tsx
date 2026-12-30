import {Card, Stack, Text, TextInput} from '@sanity/ui'
import {type ChangeEvent, useState} from 'react'
import {type AgentTool, CapabilityError, useAgentTool} from 'sanity'

const VAT_RATE = 0.2
const formatter = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP'})

const setPreviewPrice: Omit<AgentTool, 'execute'> = {
  name: 'set_preview_price',
  title: 'Set preview price',
  description: 'Changes the price in the open price calculator. Saves nothing.',
  inputSchema: {
    type: 'object',
    properties: {price: {type: 'number', minimum: 0, description: 'In pounds, without VAT'}},
    required: ['price'],
    additionalProperties: false,
  },
  effect: 'none',
}

/** A view with state of its own, which an agent can change while the view is open. */
export const PriceCalculator = () => {
  const [price, setPrice] = useState(100)
  const total = price * (1 + VAT_RATE)

  useAgentTool({
    ...setPreviewPrice,
    execute: ({price: nextPrice}) => {
      if (typeof nextPrice !== 'number' || !Number.isFinite(nextPrice) || nextPrice < 0) {
        throw new CapabilityError('INVALID_INPUT', '"price" must be a number of at least 0')
      }
      setPrice(nextPrice)
      return {price: nextPrice, total: nextPrice * (1 + VAT_RATE)}
    },
  })

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const {valueAsNumber} = event.currentTarget
    setPrice(Number.isFinite(valueAsNumber) ? Math.max(0, valueAsNumber) : 0)
  }

  return (
    <Card padding={5} sizing="border">
      <Stack gap={4}>
        <Text as="label" htmlFor="webmcp-demo-price" size={1} weight="medium">
          Price without VAT
        </Text>
        <TextInput
          id="webmcp-demo-price"
          min={0}
          onChange={handleChange}
          type="number"
          value={String(price)}
        />
        <Text data-testid="webmcp-demo-total">With VAT: {formatter.format(total)}</Text>
      </Stack>
    </Card>
  )
}
