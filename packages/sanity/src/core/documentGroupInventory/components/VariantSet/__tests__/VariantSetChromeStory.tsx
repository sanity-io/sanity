import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {Header} from '../../Header'
import {LeadingGlyph} from '../LeadingGlyph'
import {VariantCheckbox} from '../VariantCheckbox'
import {VariantSet, VariantSetRows} from '../VariantSet'
import {VariantSetEntry} from '../VariantSetEntry'
import {VariantSetHeader} from '../VariantSetHeader'

const NOOP = () => undefined

function Field({label, children}: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {label}
      </Text>
      {children}
    </VStack>
  )
}

function RowTitle({title, secondary}: {title: string; secondary: string}) {
  return (
    <div className="row-content">
      <div className="version-body">
        <div className="version-lines">
          <div className="version-title">
            <Text size={1} weight="medium" trim={true} data-testid="version-title">
              {title}
            </Text>
          </div>
          <div className="version-secondary">
            <Text muted size={1} as="div" trim={true} data-testid="version-secondary-line">
              {secondary}
            </Text>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Chromatic sentinel for inventory set chrome after the Panda CSS migration:
 * `Header` padding from Sanity UI theme space, `VariantSet` subgrid tracks,
 * `VariantSetHeader` muted sticky band, and `VariantSetEntry` selection
 * tokens (rest, open-version blue, blocked lock). Fixture titles only — no
 * relative dates. Closed tooltips. Play hovers the open row so its hidden
 * checkbox is in the snapshot.
 */
export function VariantSetChromeStory() {
  return (
    <Card padding={4} style={{maxWidth: 400}}>
      <VStack gap={5}>
        <Field label="panel header">
          <Header data-testid="inventory-header">
            <Text size={1} weight="medium" as="div" trim={true}>
              Versions
            </Text>
          </Header>
        </Field>
        <Field label="picker (no checkbox column)">
          <VariantSet data-selectable="false" data-variant-set="Published">
            <VariantSetHeader as="header">
              <LeadingGlyph className="variant-set-icon" mark="published" />
              <div className="variant-set-text">
                <div className="version-title">
                  <Text size={1} weight="medium" as="div" trim={true}>
                    Published
                  </Text>
                </div>
              </div>
            </VariantSetHeader>
            <VariantSetRows>
              <VariantSetEntry>
                <span className="version-presence" />
                <LeadingGlyph className="variant-mark" />
                <RowTitle secondary="Live on the site" title="Published" />
              </VariantSetEntry>
            </VariantSetRows>
          </VariantSet>
        </Field>
        <Field label="selectable (rest, open, blocked)">
          <VariantSet data-selectable data-variant-set="Article">
            <VariantSetHeader as="header">
              <button
                aria-expanded
                className="group-toggle"
                type="button"
                aria-label="Toggle Article"
              />
              <div className="atom">
                <VariantCheckbox
                  label="Select Article"
                  checked={false}
                  indeterminate
                  onChange={NOOP}
                />
              </div>
              <LeadingGlyph className="variant-set-icon" mark="draft" />
              <div className="variant-set-text">
                <div className="version-title">
                  <Text size={1} weight="medium" as="div" trim={true}>
                    Article
                  </Text>
                </div>
              </div>
            </VariantSetHeader>
            <VariantSetRows>
              <VariantSetEntry>
                <div className="atom">
                  <VariantCheckbox label="Select Published" checked={false} onChange={NOOP} />
                </div>
                <span className="version-presence" />
                <LeadingGlyph className="variant-mark" />
                <RowTitle secondary="Live on the site" title="Published" />
                <button className="primary-action" type="button" onClick={NOOP}>
                  Published
                </button>
              </VariantSetEntry>
              <VariantSetEntry data-current data-testid="current-row">
                <div className="atom">
                  <VariantCheckbox label="Select Draft" checked onChange={NOOP} />
                </div>
                <span className="version-presence" />
                <LeadingGlyph className="variant-mark" mark="variant" selected />
                <RowTitle secondary="Edited just now" title="Draft" />
                <button aria-current="true" className="primary-action" type="button" onClick={NOOP}>
                  Draft
                </button>
              </VariantSetEntry>
              <VariantSetEntry>
                <div className="atom">
                  <VariantCheckbox
                    blockedReason="Pause the release to select this version."
                    label="Select Summer"
                    checked={false}
                    onChange={NOOP}
                  />
                </div>
                <span className="version-presence" />
                <LeadingGlyph className="variant-mark" mark="scheduled" />
                <RowTitle secondary="Scheduled, not a date" title="Summer" />
                <button className="primary-action" type="button" onClick={NOOP}>
                  Summer
                </button>
              </VariantSetEntry>
            </VariantSetRows>
          </VariantSet>
        </Field>
        <Field label="ghost set (pending draft)">
          <VariantSet data-ghost-set="" data-selectable data-variant-set="Draft">
            <VariantSetHeader as="header" data-pending="">
              <div className="atom" />
              <LeadingGlyph className="variant-set-icon" mark="draft" />
              <div className="variant-set-text">
                <div className="version-title">
                  <Text size={1} weight="medium" as="div" trim={true}>
                    Draft
                  </Text>
                </div>
              </div>
            </VariantSetHeader>
            <VariantSetRows>
              <VariantSetEntry data-current data-pending="">
                <div className="atom" />
                <span className="version-presence" />
                <LeadingGlyph className="variant-mark" />
                <RowTitle secondary="Not created yet" title="Draft" />
              </VariantSetEntry>
            </VariantSetRows>
          </VariantSet>
        </Field>
      </VStack>
    </Card>
  )
}
