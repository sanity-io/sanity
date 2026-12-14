import {Avatar} from '@astryxdesign/core/Avatar'

import {useAuthorAvatarUrl} from './useGravatar'

/** Commit author's avatar (synced GitHub avatarUrl, noreply parse, login, then gravatar), initials meanwhile. */
export function AuthorAvatar(props: {
  name?: string
  email?: string
  login?: string
  avatarUrl?: string
  size?: 0 | 1
}) {
  const {name, email, login, avatarUrl, size = 0} = props
  const url = useAuthorAvatarUrl({avatarUrl, email, login})
  return <Avatar src={url} name={name ?? '?'} size={size === 0 ? 'xsm' : 'sm'} />
}
