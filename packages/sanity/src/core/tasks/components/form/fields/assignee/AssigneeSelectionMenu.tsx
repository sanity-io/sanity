import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {UserIcon} from '@sanity/icons/User'
import {Badge, TextInput, VirtualList} from '@sanity/ui'
import {
  // oxlint-disable-next-line no-restricted-imports
  MenuItem,
} from '@sanity/ui/menu'
import * as stylex from '@stylexjs/stylex'
import deburr from 'lodash-es/deburr.js'
import {type ChangeEvent, type KeyboardEvent, useCallback, useMemo, useRef, useState} from 'react'
import {Text, Container, Flex, Box} from 'ui5'

import {Menu} from '../../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../../ui-components/menuButton/MenuButton'
import {LoadingBlock} from '../../../../../components/loadingBlock/LoadingBlock'
import {type UserWithPermission} from '../../../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksUserAvatar} from '../../../TasksUserAvatar'

const styles = stylex.create({
  styledMenu: {
    width: 308,
    borderRadius: 3,
  },
  mentionUserMenuItemText: {
    '--sui-text-color': {
      'default': null,
      ':is([data-ui="MenuItem"]:not([data-disabled])[data-selected] *)': `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
    },
  },
})

type SelectItemHandler = (id: string) => void

function MentionUserMenuItem(props: {
  user: UserWithPermission
  onSelect: SelectItemHandler
  pressed: boolean
}) {
  const {user, onSelect, pressed} = props
  const {t} = useTranslation(tasksLocaleNamespace)
  const handleSelect = useCallback(() => onSelect(user.id), [user, onSelect])
  return (
    <MenuItem onClick={handleSelect} padding={1} disabled={!user.granted} pressed={pressed}>
      <Flex alignItems="center" gap={3}>
        <Flex alignItems="center" gap={2} flexBasis="0%" flexGrow={1}>
          <TasksUserAvatar user={user.id ? user : undefined} size={1} />
          <Text
            className={stylex.props(styles.mentionUserMenuItemText).className}
            size={1}
            truncate={1}
            title={user.displayName}
            as="div"
            trim={true}
          >
            {user.displayName}
          </Text>
        </Flex>

        {!user.granted && <Badge fontSize={1}>{t('form.input.assignee.unauthorized.text')}</Badge>}
      </Flex>
    </MenuItem>
  )
}

const IGNORED_KEYS = [
  'Control',
  'Shift',
  'Alt',
  'Enter',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Meta',
  'Tab',
  'CapsLock',
]

function MentionsMenu({onSelect, value = ''}: {onSelect: SelectItemHandler; value?: string}) {
  const [searchTerm, setSearchTerm] = useState<string>('')
  const {mentionOptions} = useMentionUser()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const {t} = useTranslation(tasksLocaleNamespace)
  const noAssigneeOption: UserWithPermission = {
    id: '',
    displayName: t('form.input.assignee.no-assignee.text'),
    granted: true,
  }
  const options = [noAssigneeOption].concat(mentionOptions.data || [])
  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.currentTarget.value)
  }, [])

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options || []

    // We deburr the search term and the display names so that when searching
    // for e.g "bjorge" we also get results for "bjørge"
    const deburredSearchTerm = deburr(searchTerm).toLocaleLowerCase()

    const deburredOptions = options?.map((option) => ({
      ...option,
      searchName: deburr(option.displayName || '').toLocaleLowerCase(),
    }))

    const filtered = deburredOptions
      ?.filter((option) => {
        return option?.searchName.includes(deburredSearchTerm)
      })
      // Sort by whether the displayName starts with the search term to get more relevant results first
      ?.sort((a, b) => {
        const matchA = a.searchName.startsWith(deburredSearchTerm)
        const matchB = b.searchName.startsWith(deburredSearchTerm)

        if (matchA && !matchB) return -1
        if (!matchA && matchB) return 1

        return 0
      })

    return filtered || []
  }, [options, searchTerm])

  const renderItem = useCallback(
    (user: UserWithPermission) => {
      return (
        <MentionUserMenuItem
          key={user.id}
          user={user}
          onSelect={onSelect}
          pressed={user.id === value}
        />
      )
    },
    [onSelect, value],
  )
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    // If target is input don't do anything
    if (event.target === inputRef.current) {
      return
    }

    if (!IGNORED_KEYS.includes(event.key)) {
      inputRef.current?.focus()
    }
  }, [])

  if (mentionOptions.loading) {
    return (
      <Container size={0}>
        <LoadingBlock showText />
      </Container>
    )
  }

  return (
    <div onKeyDown={handleKeyDown}>
      <TextInput
        placeholder={t('form.input.assignee.search.placeholder')}
        autoFocus
        border={false}
        onChange={handleSearchChange}
        value={searchTerm}
        fontSize={1}
        icon={UserIcon}
        ref={inputRef}
        name="assigneeSearch"
        autoComplete="off"
      />

      <div style={{maxHeight: '320px', overflowY: 'scroll', paddingTop: '8px'}}>
        {filteredOptions.length === 0 ? (
          <Box padding={3}>
            <Text align="center" size={1} muted as="div" trim={true}>
              {t('form.input.assignee.search.no-users.text')}
            </Text>
          </Box>
        ) : (
          <VirtualList items={filteredOptions} renderItem={renderItem} />
        )}
      </div>
    </div>
  )
}

export function AssigneeSelectionMenu(props: {
  onSelect: (userId: string) => void
  menuButton: React.JSX.Element
  value?: string
}) {
  const {onSelect, menuButton, value} = props

  return (
    <MenuButton
      button={menuButton}
      id="assign-user-menu"
      menu={
        <Menu className={stylex.props(styles.styledMenu).className}>
          <MentionsMenu onSelect={onSelect} value={value} />
        </Menu>
      }
      popover={{
        placement: 'bottom',
        fallbackPlacements: ['bottom'],
        portal: true,
        constrainSize: true,
      }}
    />
  )
}
