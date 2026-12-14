import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type Ref, type RefObject, useCallback, useMemo} from 'react'

import {Popover, type PopoverProps} from '../../../../ui-components/popover/Popover'
import {useElementSize} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useReferenceAutocompletePopoverBoundary} from '../../hooks/useReferenceAutocompletePopoverBoundary'
import {mutedStyles} from '../arrays/common/typography'
import {
  ReferenceCombobox,
  type ReferenceComboboxOption,
  type ReferenceComboboxPopoverProps,
  type ReferenceComboboxProps,
} from '../ReferenceInput/ReferenceCombobox'

const styles = stylex.create({
  noResults: {
    padding: primitives['--sanity-space-4'],
  },
  fill: {
    height: '100%',
  },
})

const FALLBACK_PLACEMENTS: PopoverProps['fallbackPlacements'] = ['top-start', 'bottom-start']

/**
 * @internal
 */
export function ReferenceAutocomplete(
  props: Omit<ReferenceComboboxProps<ReferenceComboboxOption>, 'renderPopover'> & {
    referenceElement: HTMLDivElement | null
    searchString?: string
    portalRef?: RefObject<HTMLDivElement | null>
  },
) {
  const {ref, searchString, loading, portalRef, referenceElement, ...restProps} = props

  const {t} = useTranslation()
  const hasResults = props.options && props.options.length > 0
  const popoverBoundary = useReferenceAutocompletePopoverBoundary(referenceElement)
  // The popover is as wide as the field it belongs to, not only no wider than it
  const referenceWidth = useElementSize(referenceElement)?.border.width
  const popoverStyle = useMemo(
    () => (referenceWidth === undefined ? undefined : {width: referenceWidth}),
    [referenceWidth],
  )
  const renderPopover = useCallback(
    (
      {content, hidden, inputElement, onMouseEnter, onMouseLeave}: ReferenceComboboxPopoverProps,
      contentRef: Ref<HTMLDivElement>,
    ) => (
      <Popover
        data-testid="autocomplete-popover"
        placement="bottom-start"
        fallbackPlacements={FALLBACK_PLACEMENTS}
        arrow={false}
        constrainSize
        floatingBoundary={popoverBoundary}
        referenceBoundary={popoverBoundary}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        overflow="auto"
        content={
          <div ref={contentRef}>
            {hasResults ? (
              content
            ) : (
              <div {...stylex.props(styles.noResults)}>
                <HStack align="center" justify="center" xstyle={styles.fill}>
                  <Text
                    display="block"
                    justify="center"
                    wordBreak="break-word"
                    hasCapsize
                    xstyle={mutedStyles.text}
                  >
                    <Translate
                      t={t}
                      i18nKey="inputs.reference.no-results-for-query"
                      values={{searchTerm: searchString || ''}}
                    />
                  </Text>
                </HStack>
              </div>
            )}
          </div>
        }
        open={!loading && !hidden}
        ref={portalRef}
        portal
        referenceElement={referenceElement || inputElement}
        matchReferenceWidth
        style={popoverStyle}
      />
    ),
    [
      hasResults,
      t,
      searchString,
      loading,
      portalRef,
      referenceElement,
      popoverBoundary,
      popoverStyle,
    ],
  )
  return <ReferenceCombobox {...restProps} ref={ref} renderPopover={renderPopover} />
}
