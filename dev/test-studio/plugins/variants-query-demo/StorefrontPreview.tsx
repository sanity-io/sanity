import {Badge, Box, Card, Flex, Grid, Heading, Stack, Text} from '@sanity/ui'
import {AnimatePresence, motion, type Transition} from 'motion/react'
import {type ReactNode} from 'react'
import {type SearchParam, useIntentLink} from 'sanity/router'

import {type DemoProduct, type DemoResult} from './query'

const PRODUCT_TYPE = 'demoCoffeeProduct'
const LANDING_PAGE_TYPE = 'demoCoffeeLandingPage'

// Both shadows keep the same geometry so only the alpha animates; radius 2 on a Card is 3px.
const HIGHLIGHT_ON = '0 0 0 3px rgba(34, 118, 252, 0.95), 0 0 20px 6px rgba(34, 118, 252, 0.45)'
const HIGHLIGHT_OFF = '0 0 0 3px rgba(34, 118, 252, 0), 0 0 20px 6px rgba(34, 118, 252, 0)'
const HIGHLIGHT_TRANSITION: Transition = {
  boxShadow: {duration: 1.6, ease: 'easeOut', delay: 0.1},
}
// No `exit` animation: the outgoing element is removed right away instead of waiting on animation
// frames, which a throttled tab may not deliver, leaving stale content over the new element.
const HIGHLIGHT_MOTION = {
  initial: {boxShadow: HIGHLIGHT_ON},
  animate: {boxShadow: HIGHLIGHT_OFF},
  transition: HIGHLIGHT_TRANSITION,
}

function formatPrice(price: number | null | undefined): string {
  return typeof price === 'number' ? `$${price.toFixed(2)}` : 'No price'
}

function formatDiscount(discount: number | null | undefined): string {
  return discount ? `${discount}% off` : 'No discount'
}

function displayTitle(title: string | null | undefined): string {
  return title || 'Untitled'
}

// Under the drafts perspective, base content comes from `<id>` or `drafts.<id>`; variant content
// comes from a variant version, `versions.<scopeId>.<id>`.
function isVariantContent(product: DemoProduct): boolean {
  return Boolean(product._originalId?.startsWith('versions.'))
}

const WINDOW_DOT_COLORS = ['#ff5f57', '#febc2e', '#28c840']

function WindowDot(props: {color: string}) {
  return (
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: props.color,
        opacity: 0.75,
        display: 'block',
      }}
    />
  )
}

/** A light browser window around the storefront, so it reads as a page preview. */
function BrowserFrame(props: {children: ReactNode}) {
  return (
    <Card radius={3} shadow={1}>
      <Card
        tone="transparent"
        radius={3}
        paddingX={3}
        paddingY={2}
        style={{
          borderBottom: '1px solid var(--card-border-color)',
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
        }}
      >
        <Flex align="center" gap={3}>
          <Flex gap={2} flex="none">
            {WINDOW_DOT_COLORS.map((color) => (
              <WindowDot key={color} color={color} />
            ))}
          </Flex>
          <Card flex={1} radius={5} paddingX={3} paddingY={2} border>
            <Text size={0} muted align="center">
              brewandbean.coffee
            </Text>
          </Card>
          <Box flex="none" style={{width: 46}} />
        </Flex>
      </Card>
      {props.children}
    </Card>
  )
}

function useEditLink(id: string, type: string, editVariant: string | undefined) {
  // `variant` is a sticky param: an empty value opens the base document even when the navbar has
  // a variant selected, and leaving it out keeps whatever the navbar has.
  const searchParams: SearchParam[] | undefined =
    editVariant === undefined ? undefined : [['variant', editVariant]]
  return useIntentLink({intent: 'edit', params: {id, type}, searchParams})
}

function LandingTitle(props: {
  id: string
  title: string
  changed: boolean
  editVariant: string | undefined
}) {
  const {id, title, changed, editVariant} = props
  const editLink = useEditLink(id, LANDING_PAGE_TYPE, editVariant)
  return (
    <Card
      as="a"
      href={editLink.href}
      onClick={editLink.onClick}
      padding={3}
      radius={2}
      tone={changed ? 'primary' : 'transparent'}
    >
      <Heading size={3}>{title}</Heading>
    </Card>
  )
}

function ProductCard(props: {
  product: DemoProduct
  baseProduct?: DemoProduct
  compare: boolean
  editVariant: string | undefined
}) {
  const {product, baseProduct, compare, editVariant} = props
  const editLink = useEditLink(product._id, PRODUCT_TYPE, editVariant)
  const title = displayTitle(product.title)
  const price = formatPrice(product.price)
  const discount = formatDiscount(product.discount)

  const titleChanged = compare && displayTitle(baseProduct?.title) !== title
  const priceChanged = compare && formatPrice(baseProduct?.price) !== price
  const discountChanged = compare && formatDiscount(baseProduct?.discount) !== discount
  const changed = titleChanged || priceChanged || discountChanged

  return (
    <Card
      as="a"
      href={editLink.href}
      onClick={editLink.onClick}
      flex={1}
      padding={3}
      radius={2}
      border
      tone={changed ? 'primary' : 'default'}
    >
      <Stack gap={3}>
        <Flex>
          {isVariantContent(product) ? (
            <Badge tone="positive">Variant content</Badge>
          ) : (
            <Badge>Base content</Badge>
          )}
        </Flex>
        <Text size={2} weight="semibold">
          {title}
        </Text>
        <Flex align="center" gap={2} wrap="wrap">
          <Badge tone={priceChanged ? 'primary' : 'default'}>{price}</Badge>
          <Badge tone={discountChanged ? 'primary' : 'caution'}>{discount}</Badge>
        </Flex>
      </Stack>
    </Card>
  )
}

/**
 * A tiny storefront for one query result: the landing page title and a card per product. With
 * `baseResult`, whatever differs from it is marked. Product cards open the product in the Studio,
 * with `editVariant` selected (an empty string for base content).
 *
 * Cards are keyed by `_originalId`, the document that supplied the content, so a card whose source
 * changes with a new query remounts and plays the highlight; cards present on the first render
 * don't. The title is keyed by its text, so it highlights the same way when it changes.
 */
export function StorefrontPreview(props: {
  result: DemoResult
  baseResult?: DemoResult
  editVariant?: string
}) {
  const {result, baseResult, editVariant} = props
  const compare = Boolean(baseResult)
  const title = displayTitle(result.title)
  const titleChanged = compare && displayTitle(baseResult?.title) !== title
  const baseProducts = new Map(baseResult?.products.map((product) => [product._id, product]))

  return (
    <BrowserFrame>
      <Stack gap={4} padding={4}>
        {/* popLayout takes the outgoing element out of the layout right away, so the title and
            each grid cell never hold two copies, not even for a frame */}
        <div style={{position: 'relative'}}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={title} {...HIGHLIGHT_MOTION} style={{borderRadius: 3}}>
              {result.landingPageId ? (
                <LandingTitle
                  id={result.landingPageId}
                  title={title}
                  changed={titleChanged}
                  editVariant={editVariant}
                />
              ) : (
                <Card padding={3} radius={2} tone={titleChanged ? 'primary' : 'transparent'}>
                  <Heading size={3}>{title}</Heading>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <Grid gridTemplateColumns={[1, 1, 2]} gap={3} style={{position: 'relative'}}>
          <AnimatePresence initial={false} mode="popLayout">
            {result.products.map((product) => (
              <motion.div
                key={product._originalId ?? product._id}
                {...HIGHLIGHT_MOTION}
                style={{display: 'flex', borderRadius: 3}}
              >
                <ProductCard
                  product={product}
                  baseProduct={baseProducts.get(product._id)}
                  compare={compare}
                  editVariant={editVariant}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </Grid>
      </Stack>
    </BrowserFrame>
  )
}
