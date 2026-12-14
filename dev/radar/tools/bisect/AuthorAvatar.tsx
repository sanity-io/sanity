import {Avatar} from '@sanity/ui'

import {useAuthorAvatarUrl} from './useGravatar'

/** Commit author's avatar (synced GitHub avatarUrl, noreply parse, login, then gravatar), first letter of the name meanwhile. */
export function AuthorAvatar(props: {
  name?: string
  email?: string
  login?: string
  avatarUrl?: string
  size?: 0 | 1
}) {
  const {name, email, login, avatarUrl, size = 0} = props
  const url = useAuthorAvatarUrl({avatarUrl, email, login})
  return <Avatar src={url} name={name ?? '?'} size={size} title={name} />
}
