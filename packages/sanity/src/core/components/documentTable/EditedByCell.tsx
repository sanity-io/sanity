import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'

import {useDocumentLastEditedBy} from '../../store/translog/useDocumentLastEditedBy'
import {useUser} from '../../store/user/hooks'
import {AvatarSkeleton, UserAvatar} from '../userAvatar/UserAvatar'

// container-query wrapper: show the editor's name when the cell has room, collapse to just the
// avatar when the column is squeezed narrow. The avatar always carries the name in its tooltip, so
// nothing is lost when the label is hidden. `width: 100%` is required: `container-type: inline-size`
// imposes size containment, so without a definite width the element collapses to ~0 (a shrink-to-fit
// flex item derives no intrinsic width once contained) and the query would report "narrow" always.
const styles = stylex.create({
  cell: {
    containerType: 'inline-size',
    minWidth: 0,
    width: '100%',
  },
  name: {
    display: {
      'default': null,
      '@container (max-width: 108px)': 'none',
    },
    minWidth: 0,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

/**
 * Presentation for an "Edited by" cell: the avatar + display name of a resolved editor id. A
 * person-named column (not just an avatar) is what distinguishes authorship from live presence — the
 * two used to read as the same round avatar. Collapses to avatar-only when the column is too narrow
 * to fit the name. Shared by the Releases and Variant document tables, each of which resolves the
 * editor id through its own history source.
 *
 * @internal
 */
export function EditedByAvatar({
  userId,
  loading,
}: {
  userId: string | undefined
  loading: boolean
}): React.JSX.Element | null {
  const [user] = useUser(userId ?? '')

  if (loading) {
    return <AvatarSkeleton $size={0} animated />
  }

  if (!userId) {
    return null
  }

  return (
    <HStack align="center" gap={2} xstyle={styles.cell}>
      <UserAvatar size={0} user={userId} withTooltip />
      {user?.displayName && (
        <Text
          as="div"
          color="inherit"
          hasCapsize
          hasTruncateTooltip={false}
          maxLines={1}
          type="supporting"
          xstyle={[styles.name, styles.muted]}
        >
          {user.displayName}
        </Text>
      )}
    </HStack>
  )
}

/**
 * "Edited by" cell for the variant document table: resolves the last editor from the document's
 * transaction log, then renders {@link EditedByAvatar}.
 *
 * @internal
 */
export function EditedByCell({
  documentId,
  revision,
}: {
  documentId: string | undefined
  revision?: string
}): React.JSX.Element | null {
  const {lastEditedBy, loading} = useDocumentLastEditedBy(documentId, revision)

  return <EditedByAvatar loading={loading} userId={lastEditedBy} />
}
