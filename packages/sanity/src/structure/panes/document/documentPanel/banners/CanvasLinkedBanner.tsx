import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ComposeSparklesIcon} from '@sanity/icons/ComposeSparkles'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useRef, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard, useClickOutsideEvent} from '../../../../../core/astryx'
import {useCanvasCompanionDoc} from '../../../../../core/canvas/actions/useCanvasCompanionDoc'
import {useCanvasNavigate} from '../../../../../core/canvas/useCanvasNavigate'
import {useNavigateToCanvasDoc} from '../../../../../core/canvas/useNavigateToCanvasDoc'
import {getDocumentVariantType} from '../../../../../core/util/getDocumentVariantType'
import {Button} from '../../../../../ui-components/button/Button'
import {Popover} from '../../../../../ui-components/popover/Popover'
import {structureLocaleNamespace} from '../../../../i18n'
import {textStyles} from '../../textStyles'
import {useDocumentPane} from '../../useDocumentPane'
import {Banner} from './Banner'

const styles = stylex.create({
  container: {
    maxWidth: primitives['--sanity-container-0'],
    width: '100%',
  },
  image: {
    display: 'flex',
    height: 180,
    objectFit: 'cover',
    width: '100%',
  },
  heading: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
})

const ICON_STYLE = {margin: '-0.375rem'}

const CANVAS_IMAGE_URL =
  'https://cdn.sanity.io/images/pyrmmpch/production/b47224e2f3a7d1747e43b9da1ac31739250e628b-632x376.png'

const CANVAS_APP_NAME = 'Canvas'

const CanvasPopoverContent = ({
  onClose,
  isLockedByCanvas,
}: {
  onClose: () => void
  isLockedByCanvas: boolean
}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const ref = useRef<HTMLDivElement | null>(null)
  useClickOutsideEvent(onClose, () => [ref.current])

  const popoverHeading = isLockedByCanvas
    ? t('canvas.banner.popover-heading')
    : t('canvas.banner.editable.popover-heading')

  const popoverDescription = isLockedByCanvas
    ? t('canvas.banner.popover-description')
    : t('canvas.banner.editable.popover-description')

  return (
    <StudioCard radius={3} overflow="hidden" ref={ref}>
      <VStack xstyle={styles.container}>
        <img {...stylex.props(styles.image)} src={CANVAS_IMAGE_URL} alt={'Canvas'} />
        <VStack paddingInline={5} paddingBlockEnd={5} paddingBlockStart={3}>
          <HStack paddingBlock={1} gap={2}>
            <Text type="supporting" color="inherit" weight="semibold" as="div" hasCapsize>
              {CANVAS_APP_NAME}
            </Text>
            <Icon
              size="md"
              icon={ComposeSparklesIcon}
              style={ICON_STYLE}
              xstyle={textStyles.muted}
            />
          </HStack>
          <VStack paddingBlockStart={3}>
            <Heading level={2} hasCapsize xstyle={styles.heading}>
              {popoverHeading}
            </Heading>
          </VStack>
          <VStack paddingBlockStart={5}>
            <Text type="supporting" color="inherit" as="div" hasCapsize>
              {popoverDescription}
            </Text>
          </VStack>
        </VStack>
        <HStack gap={3} justify="end" paddingInline={5} paddingBlockEnd={5}>
          <Button
            mode="bleed"
            text={t('canvas.banner.popover-button-text')}
            autoFocus
            tone="primary"
            href="https://snty.link/canvas-docs"
            target="_blank"
            rel="noopener noreferrer"
            as="a"
            iconRight={LaunchIcon}
          />
        </HStack>
      </VStack>
    </StudioCard>
  )
}
const CanvasLinkedBannerContent = ({documentId}: {documentId: string}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const [open, setOpen] = useState(false)
  const documentVariantType = getDocumentVariantType(documentId)
  const {isLockedByCanvas} = useCanvasCompanionDoc(documentId)

  const variantText = useMemo(() => {
    if (!isLockedByCanvas) {
      return t('canvas.banner.editable.linked-text')
    }

    if (documentVariantType === 'published') {
      return t('canvas.banner.linked-text.published')
    }

    if (documentVariantType === 'draft') {
      return t('canvas.banner.linked-text.draft')
    }

    return t('canvas.banner.linked-text.version')
  }, [documentVariantType, isLockedByCanvas, t])

  const togglePopover = useCallback(() => setOpen((prev) => !prev), [])
  const onClose = useCallback(() => setOpen(false), [])
  return (
    <HStack align="center" gap={2}>
      <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
        {variantText}
      </Text>
      <Popover
        open={open}
        size={0}
        tone="default"
        portal
        placement="bottom-start"
        content={<CanvasPopoverContent onClose={onClose} isLockedByCanvas={isLockedByCanvas} />}
      >
        <Button
          tooltipProps={null}
          mode="bleed"
          tone="default"
          icon={InfoOutlineIcon}
          onClick={togglePopover}
        />
      </Popover>
    </HStack>
  )
}

export function CanvasLinkedBanner() {
  const {documentId, displayed} = useDocumentPane()
  const {t} = useTranslation(structureLocaleNamespace)
  const id = displayed?._id || documentId
  const {companionDoc} = useCanvasCompanionDoc(id)
  const navigateToCanvas = useNavigateToCanvasDoc(companionDoc?.canvasDocumentId, 'banner')
  const {isAvailable} = useCanvasNavigate()

  if (!companionDoc) return null

  return (
    <Banner
      tone="neutral"
      data-test-id="canvas-linked-banner"
      paddingY={0}
      content={<CanvasLinkedBannerContent documentId={id} />}
      action={
        isAvailable
          ? {
              mode: 'ghost',
              text: t('canvas.banner.edit-in-canvas-action'),
              onClick: navigateToCanvas,
            }
          : undefined
      }
    />
  )
}
