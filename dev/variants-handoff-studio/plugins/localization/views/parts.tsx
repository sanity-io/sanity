// Localization-only parts on top of the shared shell parts (shell/ui.tsx). Loading and error states keep the page
// title, so a page does not jump when its data arrives. LocaleTiles is the L-T1 locale row drawn in Figma JtIyOV 41:2
// (locale, count, coverage bar). If Personalization needs a coverage bar too, lift it into shell/.
import {Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {type ReactNode} from 'react'

import {ToolPage} from '../../shell/ui'

/** The page frame while data loads or after a read fails. */
export function LoadState(props: {title: string; note: string; error: string | null}) {
  return (
    <ToolPage title={props.title} note={props.note}>
      {props.error ? (
        <Card padding={4} tone="critical" radius={3} border>
          <Text size={1}>Could not read the data: {props.error}</Text>
        </Card>
      ) : (
        <Flex padding={5} justify="center">
          <Spinner muted />
        </Flex>
      )}
    </ToolPage>
  )
}

export interface LocaleTile {
  locale: string
  published: number
  drafts: number
  /** Unpublished versions inside a release. Counted as covered (L5 counts any state). */
  inRelease?: number
  /** The denominator: documents in scope for locales. */
  documents: number
  /** "falls back to de-DE". */
  fallback?: string
}

/** One tile per locale: how many documents it covers, and a bar (published solid, drafts in caution). */
export function LocaleTiles(props: {tiles: LocaleTile[]}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12,
      }}
    >
      {props.tiles.map((tile) => (
        <Card key={tile.locale} radius={3} border padding={4}>
          <Stack gap={3}>
            <Text size={1} weight="medium">
              {tile.locale}
            </Text>
            <Heading as="p" size={2}>
              {covered(tile)} of {tile.documents}
              {tile.documents > 0
                ? ` · ${Math.round((100 * covered(tile)) / tile.documents)}%`
                : ''}
            </Heading>
            <CoverageBar {...tile} />
            <Text muted size={1}>
              {[
                `${tile.published} published`,
                tile.drafts > 0 ? `${tile.drafts} ${tile.drafts === 1 ? 'draft' : 'drafts'}` : '',
                tile.inRelease ? `${tile.inRelease} in a release` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
            {tile.fallback && (
              <Text muted size={1}>
                {tile.fallback}
              </Text>
            )}
          </Stack>
        </Card>
      ))}
    </div>
  )
}

const covered = (t: LocaleTile) => t.published + t.drafts + (t.inRelease ?? 0)

function CoverageBar({published, drafts, inRelease = 0, documents}: LocaleTile) {
  const share = (n: number) => (documents === 0 ? 0 : (n / documents) * 100)
  return (
    <div
      // The line under the bar says the same numbers in words.
      aria-hidden
      style={{
        display: 'flex',
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
        background: 'var(--card-border-color)',
      }}
    >
      <Segment width={share(published)} color="var(--card-badge-positive-fg-color)" />
      <Segment width={share(drafts)} color="var(--card-badge-caution-fg-color)" />
      <Segment width={share(inRelease)} color="var(--card-badge-primary-fg-color)" />
    </div>
  )
}

function Segment(props: {width: number; color: string}): ReactNode {
  if (props.width <= 0) return null
  return <div style={{width: `${props.width}%`, background: props.color}} />
}
