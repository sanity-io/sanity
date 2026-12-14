import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {LinkIcon} from '@sanity/icons/Link'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {type ObjectItemProps, type Slug, useFormValue} from 'sanity'

import {useToast} from '../../ui/useToast'

const styles = stylex.create({
  main: {flexBasis: '0%', flexGrow: 1},
})

export function PageBlockAnchor(props: ObjectItemProps) {
  const slug = useFormValue(['slug']) as Slug | undefined
  const toast = useToast()

  const hash = `#${props.value._key}`

  const handleCopy = useCallback(async () => {
    if (!slug?.current) {
      return toast.push({
        status: 'error',
        title: 'Cannot copy anchor to block due to missing slug',
      })
    }

    const host = `${window.location.origin}/`
    const url = host + slug.current + hash

    await navigator.clipboard.writeText(url)

    toast.push({
      status: 'success',
      title: 'Copied direct page block anchor to clipboard!',
      description: url,
    })

    return url
  }, [hash, slug, toast])

  return (
    <HStack gap={3} paddingInlineEnd={2} align="center">
      <div {...stylex.props(styles.main)}>{props.renderDefault(props)}</div>
      <IconButton
        variant="ghost"
        icon={<Icon icon={LinkIcon} />}
        onClick={handleCopy}
        label="Copy anchor link"
      />
    </HStack>
  )
}
