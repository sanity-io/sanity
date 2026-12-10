// C1 Perspective bar and Navbar layout C, through the perspectiveMenu seam (PerspectiveNavExtension).
// The seam hands over the stock parts (the shipped Variants chip and state chip), so every option here
// draws today's real controls, rearranged: nothing is a copy of them.
//
//   Today  the parts as #15831 ships them (no extension).
//   A      only the state chip in the bar, with the chosen variants after it. Its menu gains "View as…",
//          which opens the address row under the navbar; the Variants chip is drawn in that row.
//   D, E   both chips in one grey section led by an outline cube, the base in the state's colour. E adds
//          a Releases tool link before the state chip.
//   NV C   the whole global perspective moves left of search (with A, the row's chips come into the bar).

import {Box, Button, Card, Flex, Text} from '@sanity/ui'
import {MenuItem} from '@sanity/ui/menu'
import {type MouseEvent, type ReactNode} from 'react'
// Typed by projects/personalization/inventory/react-dom.d.ts (no @types/react-dom in this package).
import {createPortal} from 'react-dom'
import {
  type GlobalPerspectiveNavParts,
  type NavbarProps,
  type PerspectiveNavExtension,
  usePerspective,
} from 'sanity'
import {ReleaseAvatarIcon} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {ReleasesNav} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useStateLink} from 'sanity/router'

import {useNavLayout, useRowMaxWidth} from '../../shell-nav/choices'
import {type C1Mode, useC1} from './choices'
import {CubeIcon} from './Cube'
import {setAddressRowTarget, showAddressRow, useAddressRow} from './rowStore'
import {stateToneOf} from './stateTone'

/** What the layout provides to the seam; `undefined` while every row it serves is on Today. */
export function usePerspectiveNavValue(): PerspectiveNavExtension | undefined {
  const c1 = useC1()
  const layout = useNavLayout()
  const row = useAddressRow()
  if (c1 === 'today' && layout !== 'c') return undefined
  const inBar = layout === 'c'

  return {
    render: (parts) => {
      // The mobile nav drawer keeps the stock stack: these are navbar designs.
      if (parts.placement === 'drawer') return parts.stock
      const body = drawC1(c1, parts, {inBar, rowTarget: row.shown ? row.target : null})
      if (!inBar) return body
      // Navbar layout C: before search. The layout's flattened navbar orders search at 10.
      return (
        <div
          data-testid="global-perspective-in-bar"
          style={{alignItems: 'center', display: 'flex', gap: 4, order: 9}}
        >
          {body}
        </div>
      )
    },
    releasesMenuFooter:
      c1 === 'a' && !inBar ? (
        <MenuItem
          data-testid="c1-view-as"
          fontSize={1}
          onClick={() => showAddressRow(true)}
          padding={3}
          text="View as…"
        />
      ) : undefined,
  }
}

function drawC1(
  c1: C1Mode,
  parts: GlobalPerspectiveNavParts,
  where: {inBar: boolean; rowTarget: HTMLElement | null},
): ReactNode {
  if (c1 === 'a') {
    return (
      <>
        <Flex align="center" data-testid="c1-one-control" gap={2}>
          {parts.releases}
          <ChosenSuffix />
        </Flex>
        {where.inBar
          ? parts.variants
          : where.rowTarget
            ? createPortal(parts.variants, where.rowTarget)
            : null}
      </>
    )
  }
  if (c1 === 'd' || c1 === 'e') return <Section parts={parts} split={c1 === 'e'} />
  return parts.stock
}

/** C1 A: the chosen variants after the state chip, "Students" or "2 variants" when they would not fit. */
function ChosenSuffix() {
  const {selectedVariants} = usePerspective()
  const titles = selectedVariants
    .filter((v) => v !== undefined)
    .map((v) => v.metadata?.title || v.name || v._id.replace(/^_\.variants\./, ''))
  if (!titles.length) return null
  const joined = titles.join(', ')
  return (
    <Text data-testid="c1-chosen" size={1} style={{whiteSpace: 'nowrap'}} weight="medium">
      {joined.length <= 26 ? joined : `${titles.length} variants`}
    </Text>
  )
}

/** C1 D and E: one grey section that is the global perspective. */
function Section({parts, split}: {parts: GlobalPerspectiveNavParts; split: boolean}) {
  const {selectedPerspective, selectedPerspectiveName} = usePerspective()
  const tone = stateToneOf(selectedPerspectiveName)
  const scheduling = useStateLink({state: {tool: 'releases'}})
  return (
    <div
      data-testid={split ? 'c1-section-split' : 'c1-section'}
      style={{
        alignItems: 'center',
        background: tone.bg,
        borderRadius: 999,
        display: 'flex',
        flex: 'none',
        gap: 8,
        padding: '4px 4px 4px 12px',
      }}
    >
      <span
        data-testid="global-perspective-cube"
        style={{alignItems: 'center', display: 'inline-flex', flex: 'none'}}
        title="Global perspective"
      >
        <CubeIcon tone={tone} />
      </span>
      {parts.variants}
      {split ? (
        <Button
          aria-label="View scheduling"
          as="a"
          data-testid="c1-scheduling-link"
          href={scheduling.href}
          icon={<ReleaseAvatarIcon release={selectedPerspective} />}
          mode="bleed"
          onClick={(event: MouseEvent<HTMLElement>) => scheduling.onClick(event)}
          padding={2}
          radius="full"
          title="View scheduling"
        />
      ) : null}
      {parts.releases}
    </div>
  )
}

/** C1 A: the address row under the navbar. The Variants chip is portalled into its slot by the seam. */
function AddressRow() {
  const row = useAddressRow()
  const c1 = useC1()
  const layout = useNavLayout()
  const maxWidth = useRowMaxWidth()
  if (c1 !== 'a' || layout === 'c' || !row.shown) return null
  return (
    <Card borderBottom data-testid="address-row" paddingX={3} paddingY={2}>
      <Flex
        align="center"
        data-testid="address-row-layout"
        gap={2}
        style={{marginInline: 'auto', maxWidth}}
        wrap="wrap"
      >
        <Text muted size={1}>
          Showing
        </Text>
        <ReleasesNav />
        <div
          data-testid="address-row-variants"
          ref={setAddressRowTarget}
          style={{alignItems: 'center', display: 'flex', gap: 4}}
        />
        <Box flex={1} />
        <Button
          data-testid="address-row-hide"
          fontSize={1}
          mode="bleed"
          onClick={() => showAddressRow(false)}
          padding={2}
          text="Hide"
        />
      </Flex>
    </Card>
  )
}

/** The navbar, then C1 A's address row under it. */
export function NavbarWithAddressRow(props: NavbarProps) {
  return (
    <>
      {props.renderDefault(props)}
      <AddressRow />
    </>
  )
}
