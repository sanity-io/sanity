import {Badge, Box, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'

import {isMocked} from './mocked'

/** Renders a "Mocked" chip when the value was made with `mocked()`, and nothing otherwise. */
export function MockedChip(props: {value: unknown}) {
  const {value} = props
  if (!isMocked(value)) return null
  return (
    <Tooltip
      content={
        <Box padding={2} style={{maxWidth: 260}}>
          <Text size={1}>{value.note}</Text>
        </Box>
      }
      portal
    >
      <Badge tone="caution" fontSize={0} data-testid="mocked-chip">
        Mocked
      </Badge>
    </Tooltip>
  )
}
