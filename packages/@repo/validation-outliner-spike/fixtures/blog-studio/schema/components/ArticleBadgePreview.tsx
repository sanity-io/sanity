import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {Box, Text} from '@sanity/ui'
import {styled} from 'styled-components'

const PillBox = styled(Box)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`

export function ArticleBadgePreview({status}: {status: string}) {
  return (
    <PillBox padding={1}>
      <CheckmarkCircleIcon />
      <Text size={1}>{status}</Text>
    </PillBox>
  )
}
