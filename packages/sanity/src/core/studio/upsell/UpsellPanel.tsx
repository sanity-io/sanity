import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, Suspense, use, useEffect} from 'react'
import {type ObservablePromise} from 'react-rx'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {LoadingBlock} from '../../components/loadingBlock/LoadingBlock'
import {type UpsellTelemetryLogs} from '../../hooks/useUpsellData'
import {type UpsellData, type UpsellDataResult} from './types'
import {UpsellDescriptionSerializer} from './upsellDescriptionSerializer/UpsellDescriptionSerializer'

type Layout = 'vertical' | 'horizontal'

// The first 2 viewport sizes are always vertical, the 3rd (from `media1`) is horizontal
const styles = stylex.create({
  columns: {flexDirection: 'column'},
  responsiveRow: {
    flexDirection: {default: 'column', [media.media1]: 'row'},
  },
  image: {objectFit: 'cover', width: '100%', height: 180},
  imageHorizontal: {
    width: {default: '100%', [media.media1]: '50%'},
    height: {default: 180, [media.media1]: 'auto'},
  },
  description: {
    marginBlock: 'auto',
    marginInline: 0,
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-3'],
  },
  descriptionHorizontal: {
    paddingBlock: {
      default: primitives['--sanity-space-3'],
      [media.media1]: primitives['--sanity-space-5'],
    },
  },
  buttons: {marginTop: primitives['--sanity-space-5']},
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
  const horizontal = layout === 'horizontal'

  return (
    <StudioCard radius={3} overflow="hidden" border={border}>
      <HStack gap={2} xstyle={horizontal ? styles.responsiveRow : styles.columns}>
        {!hideImage && data.image && (
          <img
            src={data.image.asset.url}
            alt={data.image.asset.altText ?? ''}
            {...stylex.props(styles.image, horizontal && styles.imageHorizontal)}
          />
        )}
        <div {...stylex.props(styles.description, horizontal && styles.descriptionHorizontal)}>
          <VStack gap={5} align={align === 'center' ? 'center' : 'start'}>
            <UpsellDescriptionSerializer blocks={data.descriptionText} />
          </VStack>
          <HStack
            gap={2}
            justify={align === 'center' ? 'center' : 'end'}
            xstyle={styles.buttons}
          >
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
          </HStack>
        </div>
      </HStack>
    </StudioCard>
  )
}
