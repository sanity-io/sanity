import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {UnknownIcon} from '@sanity/icons/Unknown'
import {resolveTypeName} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
import {type FocusEvent, useCallback, useRef, useState} from 'react'

import {
  Box,
  Card,
  Code,
  Flex,
  Icon,
  Inline,
  Text,
  type TextProps,
  useClickOutsideEvent,
  VStack,
} from '../../../../../../kit'
import {Popover} from '../../../../../../ui-components/popover/Popover'
import {InlineCode} from '../../../../../i18n/components/InlineCode'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'

const styles = stylex.create({
  popoverCard: {
    maxWidth: primitives['--sanity-container-1'],
  },
})

interface Props {
  value: unknown
  onFocus?: (event: FocusEvent) => void
  vertical?: boolean
  tone?: TextProps['tone']
}

export function IncompatibleItemType(props: Props) {
  const {value, onFocus, vertical, tone, ...rest} = props
  const [showDetails, setShowDetails] = useState(false)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const {t} = useTranslation()

  useClickOutsideEvent(
    () => setShowDetails(false),
    () => [popoverRef.current],
  )

  const handleKeyDown = useCallback((e: any) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      setShowDetails(false)
    }
  }, [])

  const handleShowDetails = useCallback(() => {
    setShowDetails((v) => !v)
  }, [])

  const typeName = resolveTypeName(value)
  return (
    <Popover
      open={showDetails}
      ref={popoverRef}
      onKeyDown={handleKeyDown}
      portal
      constrainSize
      tone="default"
      content={
        <Card
          margin={1}
          padding={3}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          overflow="auto"
          xstyle={styles.popoverCard}
        >
          <VStack gap={4}>
            <Box>
              <Text weight="medium" as="div" trim={true}>
                {t('inputs.array.error.type-is-incompatible-title')}
              </Text>
            </Box>
            <Text size={1} as="div" trim={true}>
              <Translate
                t={t}
                i18nKey="inputs.array.error.current-schema-not-declare-description"
                values={{typeName}}
                components={{code: InlineCode}}
              />
            </Text>
            <Box>
              <Text size={1} as="div" trim={true}>
                <Icon
                  size={1}
                  muted
                  icon={BulbOutlineIcon}
                  style={{margin: '-0.375rem', display: 'inline'}}
                />{' '}
                {t('inputs.array.error.can-delete-but-no-edit-description')}
              </Text>
            </Box>
            <VStack gap={2}>
              <Text size={1} weight="medium" as="div" trim={true}>
                {t('inputs.array.error.json-representation-description')}
              </Text>
              <Card padding={2} overflow="auto" border>
                <Code size={1} language="json" trim>
                  {JSON.stringify(value, null, 2)}
                </Code>
              </Card>
            </VStack>
          </VStack>
        </Card>
      }
    >
      <Card
        as="button"
        type="button"
        radius={2}
        tone="inherit"
        paddingX={2}
        paddingY={3}
        flex={1}
        onFocus={onFocus}
        onClick={handleShowDetails}
        onKeyDown={handleKeyDown}
        __unstable_focusRing
        {...rest}
      >
        <Flex alignItems="center">
          <Box marginRight={3}>
            <Icon icon={UnknownIcon} tone={tone} style={{margin: '-0.4375rem'}} />
          </Box>

          <Box flexBasis="0%" flexGrow={1}>
            <Text size={1} truncate={1} as="div" trim={true} tone={tone}>
              <Translate
                t={t}
                i18nKey="inputs.array.error.type-is-incompatible-prompt"
                values={{typeName}}
                components={{code: InlineCode}}
              />
            </Text>
          </Box>
        </Flex>
      </Card>
    </Popover>
  )
}
