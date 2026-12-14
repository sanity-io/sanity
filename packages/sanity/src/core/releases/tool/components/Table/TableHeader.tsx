import {ArrowUpIcon} from '@sanity/icons/ArrowUp'
import {SearchIcon} from '@sanity/icons/Search'
import {Box, Flex, Text} from '@sanity/ui'
import {motion} from 'motion/react'
import {useMemo} from 'react'

import {Button, type ButtonProps} from '../../../../../ui-components/button/Button'
import {TextInput} from '../../../../../ui-components/textInput/TextInput'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {sortHeaderButton, stickyHeader} from './TableHeader.css'
import {useTableContext} from './TableProvider'
import {type HeaderProps, type TableHeaderProps} from './types'

const MotionIcon = motion.create(ArrowUpIcon)

const BasicHeader = ({text}: {text: string}) => (
  <Box padding={2}>
    <Text muted size={1} weight="semibold" as="div" trim={true}>
      {text}
    </Text>
  </Box>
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
      className={sortHeaderButton}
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
    <Flex
      {...headerProps}
      flexBasis="0%"
      flexGrow={1}
      paddingY={2}
      paddingRight={3}
      flexDirection="column"
    >
      <TextInput
        border={false}
        icon={SearchIcon}
        placeholder={placeholder || t('search.placeholder')}
        value={searchTerm || ''}
        disabled={searchDisabled}
        onChange={(event) => setSearchTerm(event.currentTarget.value)}
        onClear={() => setSearchTerm('')}
        clearButton={!!searchTerm}
      />
    </Flex>
  )
}

/**
 *
 * @internal
 */
export const TableHeader = ({headers, searchDisabled}: TableHeaderProps) => {
  return (
    <Box tone="default" as="thead" borderBottom className={stickyHeader}>
      <Flex
        as="tr"
        style={{
          paddingInline: 'var(--tableInlinePadding)',
        }}
      >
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
      </Flex>
    </Box>
  )
}

export const Headers = {
  SortHeaderButton,
  TableHeaderSearch,
  BasicHeader,
}
