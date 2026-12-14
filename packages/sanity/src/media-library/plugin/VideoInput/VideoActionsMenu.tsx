import {Box} from '@sanity/ui'
import {lazy, type ReactNode, type RefObject, Suspense} from 'react'

import {MenuActionsWrapper} from '../../../core/form/inputs/files/common/MenuActionsWrapper'
import {OptionsMenuPopover} from '../../../core/form/inputs/files/common/OptionsMenuPopover'
import {SelectableCard} from '../../../ui-components/selectableCard/SelectableCard'
import {RatioBox} from './RatioBox'
import {type VideoPlaybackTokens} from './types'
import {VideoSkeleton} from './VideoSkeleton'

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

function Wrapper(props: {children: ReactNode; interactive: boolean; onClick?: () => void}) {
  const {children, interactive, onClick} = props

  if (interactive) {
    return (
      <SelectableCard tone="inherit" onClick={onClick} flex={1}>
        {children}
      </SelectableCard>
    )
  }

  return (
    <Box onClick={onClick} flexGrow={1} flexShrink={1} flexBasis="0%">
      {children}
    </Box>
  )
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
    <Box>
      <Wrapper interactive={!muted && !disabled} onClick={onClick}>
        <RatioBox
          tone="transparent"
          $isPortrait={aspectRatio !== undefined && aspectRatio < 0.75}
          style={{
            '--aspect-ratio': aspectRatio,
          }}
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
      </Wrapper>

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
    </Box>
  )
}
