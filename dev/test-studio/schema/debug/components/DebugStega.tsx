import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Code} from '@astryxdesign/core/Code'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ContentSourceMap, type ContentSourceMapDocuments, studioPath} from '@sanity/client/csm'
import {stegaEncodeSourceMap} from '@sanity/client/stega'
import * as stylex from '@stylexjs/stylex'
import {vercelStegaDecodeAll} from '@vercel/stega'
import {useMemo} from 'react'
import {type InputProps, isDocumentSchemaType} from 'sanity'
import {useDocumentPane} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'
import {usePaneRouter} from 'sanity/structure'

export function StegaDebugger(props: InputProps) {
  if (isDocumentSchemaType(props.schemaType)) {
    return (
      <VStack gap={2}>
        <DocumentDebugger />
        {props.renderDefault(props)}
      </VStack>
    )
  }
  return (
    <VStack gap={2}>
      {props.renderDefault(props)}
      <InputDebugger {...props} />
    </VStack>
  )
}

const styles = stylex.create({
  hoverCard: {
    opacity: {
      'default': 1,
      ':hover': 0.1,
    },
    pointerEvents: {
      'default': null,
      ':active': 'none',
    },
    transition: 'opacity 100ms ease',
    position: 'sticky',
    top: 2,
    zIndex: 9999999,
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
  },
  scroll: {overflow: 'auto'},
})

function DocumentDebugger() {
  const {focusPath} = useDocumentPane()
  // if (!focusPath || focusPath.length < 1) return null
  return (
    <div {...stylex.props(styles.hoverCard)}>
      <Card padding={2} elevation="med">
        <VStack gap={2}>
          <Text size="xsm" color="secondary" weight="semibold" as="div">
            current focus path
          </Text>
          <VStack padding={1} xstyle={styles.scroll}>
            <Code>{studioPath.toString(focusPath) || 'undefined'}</Code>
          </VStack>
        </VStack>
      </Card>
    </div>
  )
}

function InputDebugger(props: InputProps) {
  const value = props.value as any
  const paneRouter = usePaneRouter()
  const {
    documentId,
    documentType,
    // onFocus,
  } = useDocumentPane()
  const sourcePath = 'field'
  const resultSourceMap = useMemo(() => {
    const documents = [
      {_id: documentId, _type: documentType} satisfies ContentSourceMapDocuments[number],
    ]
    const paths = [
      `${props.path
        .map((segment) =>
          typeof segment === 'string'
            ? `['${segment}']`
            : typeof segment === 'object' &&
                !Array.isArray(segment) &&
                typeof segment?._key === 'string'
              ? `[?(@._key=='${segment._key}')]`
              : undefined,
        )
        .filter(Boolean)
        .join('')}`,
    ]
    const key = `$['${sourcePath}']`
    const mappings = {
      [key]: {
        source: {
          document: 0,
          path: 0,
          type: 'documentValue' as const,
        },
        type: 'value' as const,
      },
    }

    return {documents, paths, mappings} satisfies ContentSourceMap
  }, [documentId, documentType, props.path])
  const stegaResult = useMemo(
    () =>
      stegaEncodeSourceMap({[sourcePath]: value}, resultSourceMap, {
        enabled: true,
        studioUrl: '/stega',
      }),
    [resultSourceMap, value],
  )
  const stegaEditLinks = useMemo(
    () => vercelStegaDecodeAll(JSON.stringify(stegaResult)),
    [stegaResult],
  )
  if (!stegaEditLinks || stegaEditLinks.length < 1) return null

  return (
    <Card padding={2}>
      <VStack gap={5}>
        <Text size="xsm" color="secondary" weight="semibold" as="div">
          edit links that updates focus path
        </Text>
        <VStack padding={1} xstyle={styles.scroll}>
          <VStack gap={2}>
            {stegaEditLinks?.map(({href}: any) => {
              const [, relativePath] = href.split('/intent/edit/')
              const [pathname] = relativePath.split('?')
              const prettyPath = new URLSearchParams(pathname.split(';').join('&')).get('path')

              return (
                <Button
                  key={href}
                  href={href}
                  variant="primary"
                  size="sm"
                  label={prettyPath || href}
                  onClick={(event) => {
                    if (prettyPath) {
                      event.preventDefault()
                      paneRouter.setParams({...paneRouter.params, path: prettyPath})
                      // onFocus(studioPath.fromString(prettyPath))
                    }
                  }}
                />
              )
            })}
          </VStack>
        </VStack>
      </VStack>
    </Card>
  )
}
