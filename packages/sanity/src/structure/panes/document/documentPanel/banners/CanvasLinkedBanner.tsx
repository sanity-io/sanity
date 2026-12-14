import {ComposeSparklesIcon} from '@sanity/icons/ComposeSparkles'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useRef, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useCanvasCompanionDoc} from '../../../../../core/canvas/actions/useCanvasCompanionDoc'
import {useCanvasNavigate} from '../../../../../core/canvas/useCanvasNavigate'
import {useNavigateToCanvasDoc} from '../../../../../core/canvas/useNavigateToCanvasDoc'
import {getDocumentVariantType} from '../../../../../core/util/getDocumentVariantType'
import {
  Card,
  Container,
  useClickOutsideEvent,
  Heading,
  Text,
  Flex,
  Box,
  Icon,
} from '../../../../../kit'
import {Button} from '../../../../../ui-components/button/Button'
import {Popover} from '../../../../../ui-components/popover/Popover'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {Banner} from './Banner'

const styles = stylex.create({
  image: {
    objectFit: 'cover',
    width: '100%',
    height: 180,
    display: 'flex',
  },
})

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
    <Card radius={3} overflow={'hidden'} ref={ref}>
      <Container width={0}>
        <img {...stylex.props(styles.image)} src={CANVAS_IMAGE_URL} alt={'Canvas'} />
        <Flex paddingX={4} paddingBottom={4} paddingTop={3} flexDirection={'column'}>
          <Flex paddingY={1} gap={2}>
            <Text size={1} weight="semibold" as="div" trim={true}>
              {CANVAS_APP_NAME}
            </Text>
            <Icon size={1} muted icon={ComposeSparklesIcon} style={{margin: '-0.375rem'}} />
          </Flex>
          <Box paddingTop={3}>
            <Heading as="h2" size={1} trim>
              {popoverHeading}
            </Heading>
          </Box>
          <Box paddingTop={4}>
            <Text size={1} as="div" trim={true}>
              {popoverDescription}
            </Text>
          </Box>
        </Flex>
        <Flex gap={3} justifyContent="flex-end" paddingX={4} paddingBottom={4}>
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
        </Flex>
      </Container>
    </Card>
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
    <Flex alignItems={'center'} gap={2}>
      <Text size={1} weight="medium" as="div" trim={true}>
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
    </Flex>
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
