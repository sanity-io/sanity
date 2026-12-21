import {ComposeSparklesIcon} from '@sanity/icons/ComposeSparkles'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {LaunchIcon} from '@sanity/icons/Launch'
import {Card, Container, useClickOutsideEvent} from '@sanity/ui'
import {useCallback, useMemo, useRef, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Heading, Text, Flex, Box, Icon} from 'ui5'

import {useCanvasCompanionDoc} from '../../../../../core/canvas/actions/useCanvasCompanionDoc'
import {useCanvasNavigate} from '../../../../../core/canvas/useCanvasNavigate'
import {useNavigateToCanvasDoc} from '../../../../../core/canvas/useNavigateToCanvasDoc'
import {getDocumentVariantType} from '../../../../../core/util/getDocumentVariantType'
import {BannerAction} from '../../../../../document-editor/banners/Banner'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {Button} from '../../../../../ui-components/button/Button'
import {Popover} from '../../../../../ui-components/popover/Popover'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'
import {image} from './CanvasLinkedBanner.css'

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
        <img className={image} src={CANVAS_IMAGE_URL} alt={'Canvas'} />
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
const CanvasLinkedBannerContent = ({
  documentId,
  isLockedByCanvas,
}: {
  documentId: string
  isLockedByCanvas: boolean
}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const [open, setOpen] = useState(false)
  const documentVariantType = getDocumentVariantType(documentId)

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

/** The displayed document is linked to a Canvas document. */
export function useCanvasLinkedBanner(): DocumentBannerDescription | null {
  const {documentId, displayed} = useDocumentPane()
  const allowed = useFormBannersAllowed()
  const id = displayed?._id || documentId
  const {companionDoc, isLockedByCanvas} = useCanvasCompanionDoc(id)

  if (!allowed || !companionDoc) return null

  return {
    tone: 'neutral',
    testId: 'canvas-linked-banner',
    paddingY: 0,
    content: <CanvasLinkedBannerContent documentId={id} isLockedByCanvas={isLockedByCanvas} />,
    action: <EditInCanvasAction canvasDocumentId={companionDoc.canvasDocumentId} />,
  }
}

function EditInCanvasAction({canvasDocumentId}: {canvasDocumentId: string}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const navigateToCanvas = useNavigateToCanvasDoc(canvasDocumentId, 'banner')
  const {isAvailable} = useCanvasNavigate()

  if (!isAvailable) return null

  return (
    <BannerAction
      mode="ghost"
      text={t('canvas.banner.edit-in-canvas-action')}
      onClick={navigateToCanvas}
    />
  )
}
