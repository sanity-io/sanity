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

import {Popover} from '../../../../../../ui-components/popover/Popover'
import {StudioCard, useClickOutsideEvent} from '../../../../../astryx'
import {InlineCode} from '../../../../../i18n/components/InlineCode'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'
import {
  iconSizeStyles,
  iconToneStyles,
  textToneStyles,
  type TextTone,
} from '../../common/typography'

const styles = stylex.create({
  popoverCard: {
    margin: primitives['--sanity-space-1'],
    maxWidth: primitives['--sanity-container-1'],
  },
  inlineIcon: {
    display: 'inline',
    margin: '-0.375rem',
  },
  flex1: {
    display: 'block',
    flex: 1,
    minWidth: 0,
    width: '100%',
  },
  fullHeight: {
    height: '100%',
  },
  listIcon: {
    margin: '-0.4375rem',
  },
  listIconBox: {
    marginInlineEnd: primitives['--sanity-space-3'],
  },
  listText: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  gridContent: {
    marginTop: primitives['--sanity-space-2'],
  },
  gridIconBox: {
    margin: primitives['--sanity-space-1'],
  },
  gridIcon: {
    margin: '-0.5625rem',
  },
})

interface Props {
  value: unknown
  onFocus?: (event: FocusEvent) => void
  vertical?: boolean
  tone?: TextTone
}

export function IncompatibleItemType(props: Props) {
  const {value, onFocus, vertical: _vertical, tone = 'default', ...rest} = props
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
            <div>
              <Text display="block" weight="medium">
                {t('inputs.array.error.type-is-incompatible-title')}
              </Text>
            </div>
            <Text display="block" type="supporting">
              <Translate
                t={t}
                i18nKey="inputs.array.error.current-schema-not-declare-description"
                values={{typeName}}
                components={{code: InlineCode}}
              />
            </Text>
            <div>
              <Text display="block" type="supporting">
                <Icon
                  icon={BulbOutlineIcon}
                  size="md"
                  color="secondary"
                  xstyle={[iconSizeStyles.size1, styles.inlineIcon]}
                />{' '}
                {t('inputs.array.error.can-delete-but-no-edit-description')}
              </Text>
            </div>
            <VStack gap={2}>
              <Text display="block" type="supporting" weight="medium">
                {t('inputs.array.error.json-representation-description')}
              </Text>
              <StudioCard padding={2} overflow="auto" border>
                <CodeBlock
                  code={JSON.stringify(value, null, 2)}
                  language="json"
                  hasCopyButton={false}
                  hasLanguageLabel={false}
                  size="sm"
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
        xstyle={styles.flex1}
        {...rest}
      >
        <HStack align="center">
          <div {...stylex.props(styles.listIconBox)}>
            <Icon
              icon={UnknownIcon}
              size="md"
              xstyle={[iconSizeStyles.size1, iconToneStyles[tone], styles.listIcon]}
            />
          </div>

          <div {...stylex.props(styles.listText)}>
            <Text
              display="block"
              type="supporting"
              maxLines={1}
              hasTruncateTooltip={false}
              xstyle={textToneStyles[tone]}
            >
              <Translate
                t={t}
                i18nKey="inputs.array.error.type-is-incompatible-prompt"
                values={{typeName}}
                components={{code: InlineCode}}
              />
            </Text>
          </div>
        </HStack>
      </StudioCard>
    </Popover>
  )
}
