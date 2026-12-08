import {getTheme_v2 as getThemeV2} from '@sanity/ui/theme'
import {css, styled} from 'styled-components'

export const Header = styled.div(({theme}) => {
  const {space} = getThemeV2(theme)

  return css`
    flex: none;
    min-inline-size: 0;
    padding-inline: ${space[4]}px;
    padding-block-start: ${space[4]}px;
    padding-block-end: calc(${space[5]}px * 0.5);

    &,
    .atom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: ${space[2]}px;
    }

    /*
     * Both toolbar modes (create version / selection) are the same height, so the list below does
     * not shift when selection mode toggles. The end of the row stacks its actions on a hidden
     * sizer that holds one of each kind of button the modes use, so the row is as tall as the
     * taller of them in either mode.
     */
    .toolbar-end {
      display: grid;
      justify-items: end;
      align-items: center;
    }

    .toolbar-end > * {
      grid-area: 1 / 1;
    }

    .toolbar-sizer {
      display: flex;
      inline-size: 0;
      overflow: hidden;
      visibility: hidden;
    }
  `
})
