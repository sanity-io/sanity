import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {ArrowUpIcon} from '@sanity/icons/ArrowUp'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'
import {type CSSProperties, useMemo} from 'react'

import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useTableContext} from './TableProvider'
import {type HeaderProps, type TableHeaderProps} from './types'

const layout = stylex.create({
  padding8: {padding: 8},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  sortButton: {fontWeight: 600},
  headerRow: {paddingInline: 'var(--tableInlinePadding)'},
})

const MotionIcon = motion.create(ArrowUpIcon)

// Column headers are semibold so the header row reads clearly as a header, distinct from the row
// content below — especially on sparse, single-column tables. For sortable headers (rendered as a
// button, whose label weight isn't a prop) the same weight is forced onto the inner Text.

const BasicHeader = ({text}: {text: string}) => (
  <div {...stylex.props(layout.padding8)}>
    <Text as="div" hasCapsize type="supporting" weight="semibold" color="secondary">
      {text}
    </Text>
  </div>
)

const SortHeaderButton = ({
  header,
  text,
  paddingLeft,
}: Omit<ButtonProps, 'text'> &
  HeaderProps & {
    text: string
  }) => {
  const {sort, setSortColumn} = useTableContext()
  const sortIcon = useMemo(
    () => (
      <MotionIcon
        initial={false}
        animate={{rotate: sort?.direction === 'asc' ? 0 : 180}}
        transition={{duration: 0.25, ease: 'easeInOut'}}
      />
    ),
    [sort?.direction],
  )

  return (
    <Button
      className={stylex.props(layout.sortButton).className}
      iconRight={header.sorting && sort?.column === header.id ? sortIcon : undefined}
      onClick={() => setSortColumn(String(header.id))}
      mode="bleed"
      size="default"
      // Optional left-inset override so a header label can line up with content that is inset less
      // than the default button padding (e.g. an 8px cell). Defaults to the button's own padding.
      paddingLeft={paddingLeft}
      text={text}
    />
  )
}

const TableHeaderSearch = ({
  headerProps,
  searchDisabled,
  placeholder,
}: HeaderProps & {placeholder?: string}) => {
  const {t} = useTranslation()
  const {setSearchTerm, searchTerm} = useTableContext()

  return (
    <VStack
      paddingBlock={2}
      paddingInlineEnd={3}
      {...headerProps}
      xstyle={layout.flexBasis0FlexGrow1}
    >
      <TextInput
        hasClear={!!searchTerm}
        isDisabled={searchDisabled}
        isLabelHidden
        label={placeholder || t('search.placeholder')}
        onChange={setSearchTerm}
        placeholder={placeholder || t('search.placeholder')}
        size="sm"
        startIcon={SearchIcon}
        value={searchTerm || ''}
      />
    </VStack>
  )
}

const STICKY_HEADER_STYLE: CSSProperties = {position: 'sticky', top: 0, zIndex: 1}

/**
 *
 * @internal
 */
export const TableHeader = ({headers, searchDisabled}: TableHeaderProps) => {
  return (
    <StudioCard borderBottom as="thead" style={STICKY_HEADER_STYLE}>
      <HStack as="tr" xstyle={layout.headerRow}>
        {headers.map(
          ({header: Header, style, width, id, sorting}) =>
            !!Header && (
              <Header
                key={String(id)}
                headerProps={{
                  as: 'th',
                  id: String(id),
                  style: {...style, width: width || undefined},
                }}
                header={{id, sorting}}
                searchDisabled={searchDisabled}
              />
            ),
        )}
      </HStack>
    </StudioCard>
  )
}

export const Headers = {
  SortHeaderButton,
  TableHeaderSearch,
  BasicHeader,
}
