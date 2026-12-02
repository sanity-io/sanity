import {css, styled} from 'styled-components'
import {Box} from 'ui5'

// Without variants: the centre of the release avatar. The variants beta's menu sets
// `--releases-indicator-left` to 16px, the centre of its 21px leading column less half the line's
// width (`releasesMenuVariantsLayout`).
const INDICATOR_LEFT_OFFSET = 20
const INDICATOR_WIDTH = 1
const INDICATOR_COLOR_VAR_NAME = '--card-border-color'
const INDICATOR_BOTTOM_OFFSET = 4

export const ReleasesMenuItemIndicator = styled.div<{
  $inRange: boolean
  $last: boolean
  $first: boolean
  $isDefaultPerspective: boolean
}>(
  ({$inRange, $last, $first, $isDefaultPerspective}) => css`
    position: relative;

    --indicator-left: var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET}px);
    --indicator-width: ${INDICATOR_WIDTH}px;
    --indicator-color: var(${INDICATOR_COLOR_VAR_NAME});
    --indicator-bottom: ${INDICATOR_BOTTOM_OFFSET}px;

    --indicator-in-range-height: 16.5px;

    ${
      $inRange &&
      !$last &&
      css`
        &:after {
          content: '';
          display: block;
          position: absolute;
          left: var(--indicator-left);
          bottom: -var(--indicator-bottom);
          width: var(--indicator-width);
          height: ${
            $isDefaultPerspective
              ? 'calc(var(--indicator-bottom) + 12px)'
              : 'var(--indicator-bottom)'
          };
          background-color: var(--card-border-color);
        }
      `
    }

    ${
      $inRange &&
      css`
        > [data-ui='MenuItem'] {
          position: relative;

          &:before,
          &:after {
            content: '';
            display: block;
            position: absolute;
            left: var(--indicator-left);
            width: var(--indicator-width);
            background-color: var(--card-border-color);
          }

          &:before {
            top: 0;
            height: var(--indicator-in-range-height);
          }

          &:after {
            top: var(--indicator-in-range-height);
            bottom: 0;
          }
        }
      `
    }

    ${
      $first &&
      css`
        > [data-ui='MenuItem']:after {
          margin-top: -3px;
          border-top-left-radius: ${INDICATOR_WIDTH}px;
          border-top-right-radius: ${INDICATOR_WIDTH}px;
        }
        > [data-ui='MenuItem']:before {
          display: none;
        }
      `
    }

    ${
      $last &&
      css`
        > [data-ui='MenuItem']:before {
          // dot diameter (5px) - 1.6px stroke divided by 2
          padding-bottom: 1.7px;
          border-bottom-left-radius: ${INDICATOR_WIDTH}px;
          border-bottom-right-radius: ${INDICATOR_WIDTH}px;
        }
        > [data-ui='MenuItem']:after {
          display: none;
        }
      `
    }
  `,
)

export const ReleasesMenuLabelIndicator = styled(Box)<{$withinRange: boolean}>(
  ({$withinRange}) => css`
    position: relative;
    // 4px padding + 33px release indicator width + 4px gap. The variants beta's menu starts the
    // label where its release titles start, 33px (releasesMenuVariantsLayout).
    padding-left: var(--releases-label-indent, 41px);

    ${
      $withinRange &&
      css`
        &:before {
          content: '';
          display: block;
          position: absolute;
          left: var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET}px);
          top: -8px;
          bottom: -${INDICATOR_BOTTOM_OFFSET}px;
          width: ${INDICATOR_WIDTH}px;
          background-color: var(${INDICATOR_COLOR_VAR_NAME});
        }
      `
    }
  `,
)
