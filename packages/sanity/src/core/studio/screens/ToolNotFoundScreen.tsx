/* oxlint-disable i18next/no-literal-string */
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Container, Flex, Icon, Text} from '@sanity/ui'

export function ToolNotFoundScreen(props: {toolName: string}) {
  const {toolName} = props

  return (
    <Box tone="default" height="100%">
      <Flex alignItems="center" height="100%" justifyContent="center" padding={4}>
        <Container size={0}>
          <Box padding={4} radius={2} shadow={1} tone="caution">
            <Flex>
              <Icon
                muted
                size={1}
                icon={WarningOutlineIcon}
                tone="caution"
                style={{margin: '-0.375rem'}}
              />
              <Flex flexBasis="0%" flexGrow={1} marginLeft={3} gap={3} flexDirection="column">
                <Text as="h1" size={1} weight="medium" trim={true} tone="caution">
                  Tool not found:{' '}
                  <code
                    style={{
                      color: 'var(--card-code-fg-color)',
                      background: 'var(--card-code-bg-color)',
                    }}
                  >
                    {toolName}
                  </code>
                </Text>
              </Flex>
            </Flex>
          </Box>
        </Container>
      </Flex>
    </Box>
  )
}
