import {media} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, Suspense, use, useEffect} from 'react'
import {type ObservablePromise} from 'react-rx'

import {Box, Card, Flex, type FlexProps} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {type UpsellTelemetryLogs} from '../../hooks/useUpsellData'
import {type UpsellData, type UpsellDataResult} from './types'
import {UpsellDescriptionSerializer} from './upsellDescriptionSerializer/UpsellDescriptionSerializer'

type Layout = 'vertical' | 'horizontal'

// The first two sizes of a card are always vertical, a horizontal one puts the image beside the copy
// from the theme's `media1` (600px) up
const styles = stylex.create({
  image: {
    height: 180,
    objectFit: 'cover',
    width: '100%',
  },
  imageHorizontal: {
    height: {default: 180, [media.media1]: 'auto'},
    width: {default: '100%', [media.media1]: '50%'},
  },
  description: {
    marginBottom: 'auto',
    marginTop: 'auto',
  },
})

/** What the panel needs from a feature's upsell context */
interface UpsellPanelSource {
  /** `null` outside the provider, where the panel renders `unavailable` */
  upsellDataPromise: ObservablePromise<UpsellDataResult> | null
  requestUpsellData: () => void
  telemetryLogs: Pick<UpsellTelemetryLogs, 'panelPrimaryClicked' | 'panelSecondaryClicked'>
}

interface UpsellCardProps {
  layout?: Layout
  border?: boolean
  align?: 'center' | 'flex-start'
  /** Leaves out the content's image, for a host that shows an illustration of its own */
  hideImage?: boolean
}

interface UpsellPanelProps extends UpsellCardProps {
  /** The feature's upsell context value, as returned by its `use*Upsell()` hook */
  upsell: UpsellPanelSource
  /** Rendered when the content cannot be loaded. Nothing by default */
  unavailable?: ReactNode
}

/**
 * First 2 viewport sizes are always vertical, 3rd is horizontal
 */
const HORIZONTAL_PADDING_Y: [3, 3, 5] = [3, 3, 5]

/**
 * The inline upsell card for a feature. It starts the content request when it mounts (a no-op
 * when the provider preloaded it), shows a loading state until the content arrives, and renders
 * `unavailable` when it cannot be loaded, so a host only renders it.
 *
 * @internal
 */
export function UpsellPanel(props: UpsellPanelProps) {
  const {upsell, unavailable = null, ...cardProps} = props
  const {requestUpsellData, upsellDataPromise, telemetryLogs} = upsell

  useEffect(() => {
    requestUpsellData()
  }, [requestUpsellData])

  if (!upsellDataPromise) return unavailable
  // The content is read in a child: this component has to commit for its effect to start the request
  return (
    <Suspense fallback={<LoadingBlock />}>
      <UpsellPanelContent
        {...cardProps}
        upsellDataPromise={upsellDataPromise}
        telemetryLogs={telemetryLogs}
        unavailable={unavailable}
      />
    </Suspense>
  )
}

function UpsellPanelContent(
  props: UpsellCardProps & {
    upsellDataPromise: ObservablePromise<UpsellDataResult>
    telemetryLogs: UpsellPanelSource['telemetryLogs']
    unavailable: ReactNode
  },
) {
  const {upsellDataPromise, telemetryLogs, unavailable, ...cardProps} = props
  const {upsellData} = use(upsellDataPromise)

  if (!upsellData) return unavailable
  return (
    <UpsellCard
      {...cardProps}
      data={upsellData}
      onPrimaryClick={telemetryLogs.panelPrimaryClicked}
      onSecondaryClick={telemetryLogs.panelSecondaryClicked}
    />
  )
}

function UpsellCard(
  props: UpsellCardProps & {
    data: UpsellData
    onPrimaryClick: () => void
    onSecondaryClick: () => void
  },
) {
  const {
    data,
    onPrimaryClick,
    onSecondaryClick,
    layout = 'vertical',
    border = true,
    align = 'flex-start',
    hideImage = false,
  } = props
  const direction: FlexProps['flexDirection'] = [
    'column',
    'column',
    layout === 'horizontal' ? 'row' : 'column',
  ]

  return (
    <Card radius={3} overflow={'hidden'} border={border}>
      <Flex flexDirection={direction} gap={2}>
        {!hideImage && data.image && (
          <img
            src={data.image.asset.url}
            alt={data.image.asset.altText ?? ''}
            {...stylex.props(styles.image, layout === 'horizontal' && styles.imageHorizontal)}
          />
        )}
        <Box
          paddingX={3}
          paddingY={layout === 'horizontal' ? HORIZONTAL_PADDING_Y : 3}
          xstyle={styles.description}
        >
          <Flex gap={4} flexDirection={'column'} alignItems={align}>
            <UpsellDescriptionSerializer blocks={data.descriptionText} />
          </Flex>
          <Flex gap={2} justifyContent={align === 'center' ? 'center' : 'flex-end'} marginTop={5}>
            {data.secondaryButton.text && (
              <Button
                mode="bleed"
                text={data.secondaryButton.text}
                tone="default"
                iconRight={LaunchIcon}
                {...(data.secondaryButton.url && {
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  as: 'a',
                  href: data.secondaryButton.url,
                })}
                onClick={onSecondaryClick}
              />
            )}
            <Button
              text={data.ctaButton.text}
              tone="default"
              {...(data.ctaButton.url && {
                target: '_blank',
                rel: 'noopener noreferrer',
                as: 'a',
                href: data.ctaButton.url,
              })}
              onClick={onPrimaryClick}
            />
          </Flex>
        </Box>
      </Flex>
    </Card>
  )
}
