import * as stylex from '@stylexjs/stylex'

import {Card, Text, Flex, Icon} from '../../../../kit'
import {CircleSmallIcon} from '../../../components/temporary-icons/CircleSmall'
import {RingIcon} from '../../../components/temporary-icons/Ring'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'

export type CommentOrigin = 'draft' | 'published'

const styles = stylex.create({
  // Centers draft/published status glyphs beside the origin label, in the badge dot colours of
  // `DocumentVersionsStatusIndicator`.
  iconSlot: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    height: 11,
    justifyContent: 'center',
    width: 11,
  },
  published: {
    '--card-icon-color': 'var(--card-badge-positive-dot-color)',
    'color': 'var(--card-badge-positive-dot-color)',
  },
  draft: {
    '--card-icon-color': 'var(--card-badge-caution-dot-color)',
    'color': 'var(--card-badge-caution-dot-color)',
  },
})

function getOriginI18nKey(origin: CommentOrigin) {
  switch (origin) {
    case 'draft':
      return 'list-item.origin.draft'
    case 'published':
      return 'list-item.origin.published'
    default:
      origin satisfies never
      return origin
  }
}

export function CommentOriginBadge({origin}: {origin: CommentOrigin}) {
  const {t} = useTranslation(commentsLocaleNamespace)

  return (
    <Flex marginBottom={2}>
      <Card border padding={1} radius={3}>
        <Flex alignItems="center" gap={1} paddingRight={1}>
          <div data-status={origin} {...stylex.props(styles.iconSlot, styles[origin])}>
            <Icon
              icon={origin === 'draft' ? RingIcon : CircleSmallIcon}
              size={2}
              xstyle={styles[origin]}
            />
          </div>

          <Text size={0} muted weight="medium" as="div" trim={true}>
            {t(getOriginI18nKey(origin))}
          </Text>
        </Flex>
      </Card>
    </Flex>
  )
}
