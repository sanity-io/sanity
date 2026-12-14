import * as stylex from '@stylexjs/stylex'
import {lazy, type ReactNode, type RefObject, Suspense} from 'react'

import {StudioCard} from '../../../core/astryx'
import {MenuActionsWrapper} from '../../../core/form/inputs/files/common/MenuActionsWrapper.styled'
import {OptionsMenuPopover} from '../../../core/form/inputs/files/common/OptionsMenuPopover'
import {RatioBox} from './styles'
import {type VideoPlaybackTokens} from './types'
import {VideoSkeleton} from './VideoSkeleton'

const styles = stylex.create({
  card: {
    flex: 1,
  },
})

const VideoPlayer = lazy(() => import('./VideoPlayer'))

type Props = {
  customDomain: string
  children: ReactNode
  aspectRatio?: number
  playbackId?: string
  tokens?: VideoPlaybackTokens
  onClick?: () => void
  muted?: boolean
  disabled?: boolean
  isMenuOpen: boolean
  onMenuOpen: (flag: boolean) => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
}

export function VideoActionsMenu(props: Props) {
  const {
    customDomain,
    playbackId,
    tokens,
    children,
    aspectRatio,
    muted,
    disabled,
    onClick,
    isMenuOpen,
    onMenuOpen,
    menuButtonRef,
  } = props

  return (
    <div>
      <StudioCard
        as={muted || disabled ? undefined : 'button'}
        tone="inherit"
        onClick={onClick}
        xstyle={styles.card}
      >
        <RatioBox
          aspectRatio={aspectRatio}
          isPortrait={aspectRatio !== undefined && aspectRatio < 0.75}
          tone="transparent"
        >
          {playbackId && (
            <Suspense fallback={<VideoSkeleton aspectRatio={aspectRatio} />}>
              <VideoPlayer
                customDomain={customDomain}
                playbackId={playbackId}
                tokens={tokens}
                aspectRatio={aspectRatio}
              />
            </Suspense>
          )}
        </RatioBox>
      </StudioCard>

      <MenuActionsWrapper padding={2}>
        <OptionsMenuPopover
          // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- it's a translation key, not an attribute string literal
          ariaLabelKey="inputs.file.actions-menu.video-options.aria-label"
          id="video-actions-menu"
          isMenuOpen={isMenuOpen}
          menuButtonRef={menuButtonRef}
          onMenuOpen={onMenuOpen}
        >
          {children}
        </OptionsMenuPopover>
      </MenuActionsWrapper>
    </div>
  )
}
