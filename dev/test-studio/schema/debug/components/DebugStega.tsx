import {type ContentSourceMap, type ContentSourceMapDocuments, studioPath} from '@sanity/client/csm'
import {stegaEncodeSourceMap} from '@sanity/client/stega'
import {Button, Card} from '@sanity/ui'
import {vercelStegaDecodeAll} from '@vercel/stega'
import {useMemo} from 'react'
import {type InputProps, isDocumentSchemaType} from 'sanity'
import {useDocumentPane} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'
import {usePaneRouter} from 'sanity/structure'
import {styled} from 'styled-components'
import {Code, Box, VStack, Eyebrow} from 'ui5'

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

const HoverCard = styled(Card)`
  transition: opacity 100ms ease;
  &:hover {
    opacity: 0.1;
  }
  &:active {
    pointer-events: none;
  }
`
function DocumentDebugger() {
  const {focusPath} = useDocumentPane()
  // if (!focusPath || focusPath.length < 1) return null
  return (
    <HoverCard
      radius={2}
      shadow={2}
      padding={2}
      tone="default"
      style={{
        position: 'sticky',
        // right: 4,
        // top: 54,
        top: 2,
        zIndex: 9999999,
        background: 'white',
      }}
    >
      <VStack gap={2}>
        <Eyebrow size={0} as="div" trim>
          current focus path
        </Eyebrow>
        <Box overflow="auto" padding={1}>
          <Code size={0} trim>
            {studioPath.toString(focusPath) || 'undefined'}
          </Code>
        </Box>
      </VStack>
    </HoverCard>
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
    <Card padding={2} tone="default" border>
      <VStack gap={4}>
        <Eyebrow size={0} as="div" trim>
          edit links that updates focus path
        </Eyebrow>
        <Box overflow="auto" padding={1}>
          <VStack gap={2}>
            {stegaEditLinks?.map(({href}: any) => {
              const [, relativePath] = href.split('/intent/edit/')
              const [pathname] = relativePath.split('?')
              const prettyPath = new URLSearchParams(pathname.split(';').join('&')).get('path')

              return (
                <Button
                  key={href}
                  as="a"
                  href={href}
                  tone="primary"
                  // @ts-expect-error -- pre-existing, fix later
                  size={0}
                  fontSize={0}
                  padding={2}
                  onClick={(event) => {
                    if (prettyPath) {
                      event.preventDefault()
                      paneRouter.setParams({...paneRouter.params, path: prettyPath})
                      // onFocus(studioPath.fromString(prettyPath))
                    }
                  }}
                >
                  <Code size={0} trim>
                    {prettyPath || href}
                  </Code>
                </Button>
              )
            })}
          </VStack>
        </Box>
      </VStack>
    </Card>
  )
}
