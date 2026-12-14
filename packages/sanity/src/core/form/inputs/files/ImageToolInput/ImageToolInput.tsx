import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type HotspotPreview, type Image, type ImageSchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'

import {StudioCard} from '../../../../astryx'
import {ChangeIndicator} from '../../../../changeIndicators/ChangeIndicator'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {EMPTY_ARRAY} from '../../../../util/empty'
import {Details} from '../../../components/Details'
import {FormField} from '../../../components/formField/FormField'
import {useDidUpdate} from '../../../hooks/useDidUpdate'
import {set} from '../../../patch/patch'
import {type ObjectInputProps} from '../../../types/inputProps'
import {RatioBox} from '../common/RatioBox'
import {DEFAULT_CROP, DEFAULT_HOTSPOT} from './imagetool/constants'
import {HotspotImage} from './imagetool/HotspotImage'
import {ImageTool} from './imagetool/ImageTool'
import {useLoadImage} from './useLoadImage'

const styles = stylex.create({
  vectorWarning: {
    marginBlock: primitives['--sanity-space-3'],
  },
  loadStatus: {
    overflowWrap: 'break-word',
  },
  previews: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    marginTop: primitives['--sanity-space-2'],
  },
  preview: {
    marginTop: primitives['--sanity-space-2'],
  },
  previewHeading: {
    fontSize: primitives['--sanity-font-heading-0-font-size'],
    lineHeight: primitives['--sanity-font-heading-0-line-height'],
  },
  checkered: {
    backgroundImage:
      'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
    backgroundSize: '16px 16px',
  },
  placeholder: {
    minHeight: '6em',
  },
})

export interface ImageToolInputProps extends Omit<
  ObjectInputProps<Image, ImageSchemaType>,
  'markers' | 'renderDefault'
> {
  imageUrl: string
}

function ImageUrlDocumentationLink({children}: {children?: ReactNode}) {
  return <a href="https://www.sanity.io/docs/image-urls#fm-048ba39d9e88">{children}</a>
}

function ImageUrlPackageDocumentationLink({children}: {children?: ReactNode}) {
  return (
    <a href="https://www.sanity.io/docs/image-urls#fm-048ba39d9e88">
      <code>{children}</code>
    </a>
  )
}

const HOTSPOT_PATH = ['hotspot']

const DEFAULT_PREVIEWS: HotspotPreview[] = [
  {title: '3:4', aspectRatio: 3 / 4},
  {title: 'Square', aspectRatio: 1 / 1},
  {title: '16:9', aspectRatio: 16 / 9},
  {title: 'Panorama', aspectRatio: 4 / 1},
] as const

const DEFAULT_VALUE: Partial<Image> = {
  crop: DEFAULT_CROP,
  hotspot: DEFAULT_HOTSPOT,
}

function LoadStatus(props: {children: ReactNode}) {
  return (
    <HStack align="center" justify="center" padding={5} xstyle={styles.loadStatus}>
      {props.children}
    </HStack>
  )
}

export function ImageToolInput(props: ImageToolInputProps) {
  const {
    imageUrl,
    value,
    changed,
    level,
    path,
    focusPath = EMPTY_ARRAY,
    presence,
    onChange,
    schemaType,
    onPathFocus,
    readOnly,
    elementProps: {ref: forwardRef},
  } = props
  const ref = useRef<HTMLDivElement | null>(null)
  useImperativeHandle(forwardRef, () => ref.current)

  const [localValue, setLocalValue] = useState(value || DEFAULT_VALUE)

  const {image, isLoading: isImageLoading, error: imageLoadError} = useLoadImage(imageUrl)

  const handleFocus = useCallback(() => {
    onPathFocus(HOTSPOT_PATH)
  }, [onPathFocus])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setLocalValue(value || DEFAULT_VALUE)
  }, [value])

  const hasFocus = focusPath[0] === 'hotspot'

  const hotspotPreviews =
    (typeof schemaType.options?.hotspot === 'object' && schemaType.options.hotspot.previews) ||
    DEFAULT_PREVIEWS

  useDidUpdate(hasFocus, (hadFocus) => {
    if (!hadFocus && hasFocus) {
      ref.current?.focus()
    }
  })

  const handleChangeEnd = useCallback(
    (finalValue: any) => {
      if (readOnly) {
        return
      }
      // For backwards compatibility, where hotspot/crop might not have a named type yet
      const cropField = schemaType.fields.find(
        (field) => field.name === 'crop' && field.type.name !== 'object',
      )

      const hotspotField = schemaType.fields.find(
        (field) => field.type.name !== 'object' && field.name === 'hotspot',
      )

      // Note: when either hotspot or crop change we fill in the default if the other is missing
      // (we can't have one without the other)
      const crop = cropField
        ? {_type: cropField.type.name, ...(finalValue.crop || DEFAULT_CROP)}
        : finalValue.crop

      const hotspot = hotspotField
        ? {_type: hotspotField.type.name, ...(finalValue.hotspot || DEFAULT_HOTSPOT)}
        : finalValue.hotspot

      onChange([set(crop, ['crop']), set(hotspot, ['hotspot'])])
    },
    [onChange, readOnly, schemaType.fields],
  )

  const isSvg = useMemo(() => value?.asset?._ref?.split('-').at(-1) === 'svg', [value?.asset?._ref])

  const {t} = useTranslation()
  return (
    <FormField
      title={t('inputs.imagetool.title')}
      level={level}
      description={t('inputs.imagetool.description')}
      deprecated={schemaType.deprecated}
      path={path}
      __unstable_presence={presence}
    >
      {isSvg ? (
        <>
          <StudioCard padding={3} tone="caution" radius={2} xstyle={styles.vectorWarning}>
            <VStack gap={5}>
              <Text as="div" color="inherit" hasCapsize type="supporting">
                {t('inputs.imagetool.vector-warning.title')}
              </Text>
              <Details
                title={t('inputs.imagetool.vector-warning.expand-developer-info')}
                tone="caution"
              >
                <Text as="div" color="inherit" hasCapsize type="supporting">
                  <Translate
                    t={t}
                    i18nKey="inputs.imagetool.vector-warning.developer-info"
                    components={{ImageUrlDocumentationLink, ImageUrlPackageDocumentationLink}}
                  />
                </Text>
              </Details>
            </VStack>
          </StudioCard>
        </>
      ) : null}

      <div>
        <StudioCard
          focusRing
          tabIndex={0}
          ref={ref}
          onFocus={handleFocus}
          border
          xstyle={styles.checkered}
        >
          <ChangeIndicator
            path={path.concat(HOTSPOT_PATH)}
            hasFocus={focusPath[0] === 'hotspot'}
            isChanged={changed}
          >
            <RatioBox ratio={3 / 2}>
              {(isImageLoading || imageLoadError) && (
                <LoadStatus>
                  {imageLoadError ? (
                    <StudioCard padding={4} radius={2} tone="critical" border>
                      <Text as="div" color="inherit" hasCapsize type="body">
                        {t('inputs.imagetool.load-error', {
                          errorMessage: imageLoadError.message,
                        })}
                      </Text>
                    </StudioCard>
                  ) : (
                    <LoadingBlock showText />
                  )}
                </LoadStatus>
              )}
              {!isImageLoading && image && (
                <div>
                  <ImageTool
                    value={localValue}
                    src={image.src}
                    readOnly={Boolean(readOnly)}
                    onChangeEnd={handleChangeEnd}
                    onChange={setLocalValue}
                  />
                </div>
              )}
            </RatioBox>
          </ChangeIndicator>
        </StudioCard>

        {hotspotPreviews.length > 0 ? (
          <div {...stylex.props(styles.previews)}>
            {hotspotPreviews.map(({title, aspectRatio}) => (
              <div key={title} {...stylex.props(styles.preview)}>
                <Heading hasCapsize level={4} xstyle={styles.previewHeading}>
                  {title}
                </Heading>
                <div {...stylex.props(styles.preview)}>
                  <RatioBox ratio={aspectRatio}>
                    <StudioCard border xstyle={styles.checkered}>
                      {!isImageLoading && image ? (
                        <HotspotImage
                          aspectRatio={aspectRatio}
                          src={image.src}
                          srcAspectRatio={image.width / image.height}
                          hotspot={localValue.hotspot || DEFAULT_HOTSPOT}
                          crop={localValue.crop || DEFAULT_CROP}
                        />
                      ) : (
                        <div {...stylex.props(styles.placeholder)} />
                      )}
                    </StudioCard>
                  </RatioBox>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </FormField>
  )
}
