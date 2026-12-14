import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {UnknownIcon} from '@sanity/icons/Unknown'
import {Code, Text, Box, Flex, VStack, type TextProps, Icon, Inline} from '@sanity/ui'
import {resolveTypeName} from '@sanity/util/content'
import {type FocusEvent, useCallback, useRef, useState} from 'react'

import {useClickOutsideEvent} from '../../../../../../ui-components/hooks/useClickOutsideEvent'
import {Popover} from '../../../../../../ui-components/popover/Popover'
import {SelectableCard} from '../../../../../../ui-components/selectableCard/SelectableCard'
import {toneProps} from '../../../../../../ui-components/tones/tones'
import {InlineCode} from '../../../../../i18n/components/InlineCode'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'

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
        <Box
          margin={1}
          maxWidth="640px"
          onKeyDown={handleKeyDown}
          overflow="auto"
          padding={3}
          tabIndex={0}
          {...toneProps('default')}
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
              <Box padding={2} overflow="auto" border {...toneProps('default')}>
                <Code size={1} language="json" trim>
                  {JSON.stringify(value, null, 2)}
                </Code>
              </Box>
            </VStack>
          </VStack>
        </Box>
      }
    >
      <SelectableCard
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
      </SelectableCard>
    </Popover>
  )
}
