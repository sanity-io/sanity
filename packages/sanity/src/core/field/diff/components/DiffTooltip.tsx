import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Tooltip, type TooltipProps} from '../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../astryx'
import {LegacyLayerProvider} from '../../../components/transitional/LegacyLayerProvider'
import {UserAvatar} from '../../../components/userAvatar/UserAvatar'
import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {useRelativeTime} from '../../../hooks/useRelativeTime'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useUser} from '../../../store/user/hooks'
import {type AnnotationDetails, type Diff} from '../../types'
import {getAnnotationAtPath} from '../annotations/helpers'
import {useAnnotationColor} from '../annotations/hooks'
import {Event} from '../components/Event'

const styles = stylex.create({
  content: {
    flexShrink: 0,
    minWidth: 240,
  },
  divider: {
    marginBottom: primitives['--sanity-space-2'],
  },
  author: (backgroundColor: string, color: string) => ({
    backgroundColor,
    borderRadius: 'calc(23px / 2)',
    color,
  }),
  authorName: {
    paddingLeft: primitives['--sanity-space-2'],
  },
})

/** @internal */
export interface DiffTooltipProps extends TooltipProps {
  children: React.JSX.Element
  description?: ReactNode
  diff: Diff
  path?: Path | string
}

/** @internal */
export interface DiffTooltipWithAnnotationsProps extends TooltipProps {
  annotations: AnnotationDetails[]
  children: React.JSX.Element
  description?: ReactNode
}

/** @internal */
export function DiffTooltip(props: DiffTooltipProps | DiffTooltipWithAnnotationsProps) {
  if (!('diff' in props)) {
    return <DiffTooltipWithAnnotation {...props} />
  }

  const {diff, path = [], ...restProps} = props
  const annotation = getAnnotationAtPath(diff, path)

  return <DiffTooltipWithAnnotation {...restProps} annotations={annotation ? [annotation] : []} />
}

function DiffTooltipWithAnnotation(props: DiffTooltipWithAnnotationsProps) {
  const {annotations, children, description, ...restProps} = props
  const {t} = useTranslation()

  if (!annotations) {
    return children
  }

  const content = (
    <VStack gap={2} paddingBlockStart={1} xstyle={styles.content}>
      <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
        {description || t('changes.changed-label')}
      </Text>
      <VStack gap={2}>
        {annotations.map((annotation, idx) => (
          // oxlint-disable-next-line no-array-index-key
          <AnnotationItem key={idx} annotation={annotation} />
        ))}
      </VStack>
    </VStack>
  )

  return (
    <LegacyLayerProvider zOffset="paneFooter">
      <Tooltip content={content} portal {...restProps}>
        {children}
      </Tooltip>
    </LegacyLayerProvider>
  )
}

function AnnotationItem({annotation}: {annotation: AnnotationDetails}) {
  const {author, timestamp} = annotation
  const [user] = useUser(author)
  const color = useAnnotationColor(annotation)
  const timeAgo = useRelativeTime(timestamp, {minimal: true})
  const {t} = useTranslation()

  return (
    <>
      {annotation.event ? (
        <>
          <StudioCard borderBottom xstyle={styles.divider} />
          <Event event={annotation.event} showChangesBy="inline" />
        </>
      ) : (
        <HStack align="center" gap={2} wrap="wrap">
          <HStack
            align="center"
            paddingInlineEnd={3}
            xstyle={styles.author(color.background, color.text)}
          >
            {author && (
              <>
                <UserAvatar user={author} />
                <div {...stylex.props(styles.authorName)}>
                  <Text as="div" color="inherit" hasCapsize type="supporting">
                    {user ? user.displayName : t('changes.loading-author')}
                  </Text>
                </div>
              </>
            )}
          </HStack>
          <time dateTime={timestamp}>
            <Text as="span" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
              {timeAgo}
            </Text>
          </time>
        </HStack>
      )}
    </>
  )
}
