import * as stylex from '@stylexjs/stylex'
import deburr from 'lodash-es/deburr.js'
import {
  type Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
} from 'react'

import {Text, Box, Flex, VStack} from '../../../../kit'
import {CommandList} from '../../../components/commandList/CommandList'
import {type CommandListHandle} from '../../../components/commandList/types'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {type UserWithPermission} from '../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {MentionsMenuItem} from './MentionsMenuItem'

const EMPTY_ARRAY: UserWithPermission[] = []

const ITEM_HEIGHT = 41

const styles = stylex.create({
  root: {
    maxWidth: 220, // todo: improve
  },
  // ITEM_HEIGHT * 7 items + 4px list padding on both sides + half an item
  flexWrap: {
    maxHeight: 315.5,
  },
})

export interface MentionsMenuHandle {
  setSearchTerm: (term: string) => void
}
interface MentionsMenuProps {
  loading: boolean
  inputElement?: HTMLDivElement | null
  onSelect: (userId: string) => void
  options: UserWithPermission[] | null
}

export function MentionsMenu(props: MentionsMenuProps & RefAttributes<MentionsMenuHandle>) {
  const {t} = useTranslation(commentsLocaleNamespace)
  const {ref, loading, onSelect, options = [], inputElement} = props
  const [searchTerm, setSearchTerm] = useState<string>('')
  const commandListRef = useRef<CommandListHandle>(null)

  useImperativeHandle(ref, () => {
    return {
      setSearchTerm(term: string) {
        setSearchTerm(term)
      },
    }
  }, [])

  const renderItem = useCallback(
    (itemProps: UserWithPermission) => {
      return <MentionsMenuItem user={itemProps} onSelect={onSelect} />
    },
    [onSelect],
  )

  const getItemDisabled = useCallback(
    (index: number) => {
      return !options?.[index]?.granted
    },
    [options],
  )

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options || EMPTY_ARRAY

    // We deburr the search term and the display names so that when searching
    // for e.g "bjorge" we also get results for "bjørge"
    const deburredSearchTerm = deburr(searchTerm).toLocaleLowerCase()

    const deburredOptions = options?.map((option) => ({
      ...option,
      displayName: deburr(option.displayName || '').toLocaleLowerCase(),
    }))

    const filtered = deburredOptions
      ?.filter((option) => {
        return option?.displayName?.includes(deburredSearchTerm)
      })
      // Sort by whether the displayName starts with the search term to get more relevant results first
      ?.sort((a, b) => {
        const matchA = a.displayName?.startsWith(deburredSearchTerm)
        const matchB = b.displayName?.startsWith(deburredSearchTerm)

        if (matchA && !matchB) return -1
        if (!matchA && matchB) return 1

        return 0
      })

    return filtered || EMPTY_ARRAY
  }, [options, searchTerm])

  if (loading) {
    return (
      <VStack xstyle={styles.root}>
        <LoadingBlock showText />
      </VStack>
    )
  }

  // In this case the input element is the actual content editable HTMLDivElement from the PTE.
  // Typecast it to an input element to make the CommandList component happy.
  const _inputElement = inputElement ? (inputElement as HTMLInputElement) : undefined

  return (
    <Flex flexDirection="column" height="100%" data-testid="comments-mentions-menu">
      {filteredOptions.length === 0 && (
        <Box padding={5}>
          <Text align="center" size={1} muted as="div" trim={true}>
            {t('mentions.no-users-found')}
          </Text>
        </Box>
      )}

      {filteredOptions.length > 0 && (
        <Flex
          flexDirection="column"
          flexBasis="0%"
          flexGrow={1}
          overflow="hidden"
          xstyle={styles.flexWrap}
        >
          <CommandList
            activeItemDataAttr="data-hovered"
            ariaLabel={t('mentions.user-list-aria-label')}
            fixedHeight
            getItemDisabled={getItemDisabled}
            inputElement={_inputElement}
            itemHeight={ITEM_HEIGHT}
            items={filteredOptions}
            padding={1}
            ref={commandListRef}
            renderItem={renderItem}
          />
        </Flex>
      )}
    </Flex>
  )
}
