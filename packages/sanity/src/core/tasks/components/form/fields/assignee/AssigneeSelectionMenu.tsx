import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {UserIcon} from '@sanity/icons/User'
import * as stylex from '@stylexjs/stylex'
import deburr from 'lodash-es/deburr.js'
import {type ChangeEvent, type KeyboardEvent, useCallback, useMemo, useRef, useState} from 'react'

import {Menu} from '../../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../../ui-components/menuItem/MenuItem'
import {StudioInput} from '../../../../../components/inputs/StudioInput'
import {LoadingBlock} from '../../../../../components/loadingBlock/LoadingBlock'
import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {type UserWithPermission} from '../../../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksUserAvatar} from '../../../TasksUserAvatar'

const styles = stylex.create({
  menu: {
    borderRadius: 3,
    width: 308,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  name: {
    minWidth: 0,
  },
  list: {
    maxHeight: 320,
    overflowY: 'scroll',
    paddingTop: primitives['--sanity-space-2'],
  },
  loading: {
    maxWidth: primitives['--sanity-container-0'],
    width: '100%',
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
    <MenuItem
      onClick={handleSelect}
      padding={1}
      disabled={!user.granted}
      pressed={pressed}
      renderMenuItem={() => (
        <HStack align="center" gap={3}>
          <HStack align="center" gap={2} xstyle={styles.grow}>
            <TasksUserAvatar user={user.id ? user : undefined} size={1} />
            <div {...stylex.props(styles.name)} title={user.displayName}>
              <Text
                as="div"
                color="inherit"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="supporting"
              >
                {user.displayName}
              </Text>
            </div>
          </HStack>

          {!user.granted && <Badge label={t('form.input.assignee.unauthorized.text')} />}
        </HStack>
      )}
    />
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
      <div {...stylex.props(styles.loading)}>
        <LoadingBlock showText />
      </div>
    )
  }

  return (
    <div onKeyDown={handleKeyDown}>
      <StudioInput
        placeholder={t('form.input.assignee.search.placeholder')}
        autoFocus
        onChange={handleSearchChange}
        value={searchTerm}
        fontSize={1}
        prefix={<Icon color="secondary" icon={UserIcon} size="sm" />}
        ref={inputRef}
        name="assigneeSearch"
        autoComplete="off"
      />

      <div {...stylex.props(styles.list)}>
        {filteredOptions.length === 0 ? (
          <VStack padding={3}>
            <TextWithTone tone="neutral" muted size={1} align="center">
              {t('form.input.assignee.search.no-users.text')}
            </TextWithTone>
          </VStack>
        ) : (
          filteredOptions.map(renderItem)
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
        <Menu {...stylex.props(styles.menu)}>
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
