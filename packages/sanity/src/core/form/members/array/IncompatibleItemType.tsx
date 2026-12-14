import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {UnknownIcon} from '@sanity/icons/Unknown'
import {resolveTypeName} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
import {type FocusEvent, useCallback, useRef, useState} from 'react'

import {Popover} from '../../../../ui-components/popover/Popover'
import {StudioCard, useClickOutsideEvent} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'

const styles = stylex.create({
  popoverCard: {
    margin: primitives['--sanity-space-1'],
    maxWidth: primitives['--sanity-container-1'],
  },
  hint: {
    display: 'block',
  },
  hintIcon: {
    display: 'inline',
    margin: '-0.375rem',
  },
  button: {
    flex: 1,
  },
  buttonIcon: {
    margin: '-0.4375rem',
  },
  buttonIconBox: {
    marginRight: primitives['--sanity-space-3'],
  },
  buttonText: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

interface Props {
  value: unknown
  onFocus?: (event: FocusEvent) => void
  vertical?: boolean
}

export function IncompatibleItemType(props: Props) {
  const {value, onFocus, vertical, ...rest} = props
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
        <StudioCard
          padding={3}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          overflow="auto"
          xstyle={styles.popoverCard}
        >
          <VStack gap={5}>
            <Text type="body" weight="medium" display="block" hasCapsize>
              <Translate
                t={t}
                i18nKey="inputs.array.error.type-is-incompatible-prompt"
                values={{typeName}}
              />
            </Text>
            <Text type="label" display="block" hasCapsize>
              {t('inputs.array.error.type-is-incompatible-title')}
            </Text>
            <Text type="supporting" color="primary" display="block" hasCapsize>
              <Translate
                t={t}
                i18nKey="inputs.array.error.current-schema-not-declare-description"
                values={{typeName}}
              />
            </Text>
            <div>
              <Text type="supporting" color="primary" display="block" hasCapsize>
                <Icon icon={BulbOutlineIcon} size="md" xstyle={styles.hintIcon} />{' '}
                {t('inputs.array.error.can-delete-but-no-edit-description')}
              </Text>
            </div>
            <VStack gap={2}>
              <Text type="label" display="block" hasCapsize>
                {t('inputs.array.error.json-representation-description')}
              </Text>
              <StudioCard padding={2} overflow="auto" border>
                <CodeBlock
                  code={JSON.stringify(value, null, 2)}
                  language="json"
                  size="sm"
                  container="section"
                  hasCopyButton={false}
                  hasLanguageLabel={false}
                  width="100%"
                />
              </StudioCard>
            </VStack>
          </VStack>
        </StudioCard>
      }
    >
      <StudioCard
        as="button"
        type="button"
        radius={2}
        tone="inherit"
        paddingX={2}
        paddingY={3}
        onFocus={onFocus}
        onClick={handleShowDetails}
        onKeyDown={handleKeyDown}
        focusRing
        xstyle={styles.button}
        {...rest}
      >
        <HStack align="center">
          <div {...stylex.props(styles.buttonIconBox)}>
            <Icon icon={UnknownIcon} size="lg" xstyle={styles.buttonIcon} />
          </div>

          <div {...stylex.props(styles.buttonText)}>
            <Text
              type="supporting"
              color="primary"
              maxLines={1}
              hasTruncateTooltip={false}
              hasCapsize
            >
              <Translate
                t={t}
                i18nKey="inputs.array.error.type-is-incompatible-prompt"
                values={{typeName: typeName}}
              />
            </Text>
          </div>
        </HStack>
      </StudioCard>
    </Popover>
  )
}
