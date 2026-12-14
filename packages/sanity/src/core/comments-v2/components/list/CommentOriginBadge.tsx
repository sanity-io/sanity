import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../astryx'
import {CircleSmallIcon} from '../../../components/temporary-icons/CircleSmall'
import {RingIcon} from '../../../components/temporary-icons/Ring'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {textStyles} from '../textStyles'

export type CommentOrigin = 'draft' | 'published'

// Centers draft/published status glyphs beside the origin label. Draft and published slots take the
// dot colour of the matching badge tone, same tokens as `DocumentVersionsStatusIndicator`.
const styles = stylex.create({
  root: {
    marginBottom: 8,
  },
  label: {
    paddingInlineEnd: 4,
  },
  iconSlot: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    height: '11px',
    justifyContent: 'center',
    width: '11px',
  },
  icon: {
    flexShrink: 0,
  },
  published: {
    color: semantic['--sanity-color-badge-positive-dot'],
  },
  draft: {
    color: semantic['--sanity-color-badge-caution-dot'],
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
    <HStack xstyle={styles.root}>
      <StudioCard border padding={1} radius={3}>
        <HStack align="center" gap={1} xstyle={styles.label}>
          <div
            {...stylex.props(styles.iconSlot, origin === 'draft' ? styles.draft : styles.published)}
            data-status={origin}
          >
            <Icon
              color="inherit"
              icon={origin === 'draft' ? RingIcon : CircleSmallIcon}
              size="md"
              xstyle={styles.icon}
            />
          </div>

          <Text
            as="div"
            color="inherit"
            hasCapsize
            size="xsm"
            weight="medium"
            xstyle={textStyles.muted}
          >
            {t(getOriginI18nKey(origin))}
          </Text>
        </HStack>
      </StudioCard>
    </HStack>
  )
}
