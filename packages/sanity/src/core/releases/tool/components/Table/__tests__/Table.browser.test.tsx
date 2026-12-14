import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Table} from '../Table'
import {Headers} from '../TableHeader'
import {type Column} from '../types'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
})

interface Datum {
  id: string
  title: string
}

interface TableHarnessProps {
  containerWidth?: number
  showRowActions?: boolean
}

const data: Datum[] = Array.from({length: 4}, (_, index) => ({
  id: `doc-${index}`,
  title: `Document ${index}`,
}))

function createColumns(showRowActions: boolean): Column<Datum>[] {
  const titleColumn: Column<Datum> = {
    id: 'title',
    width: null,
    style: showRowActions ? {minWidth: 200} : undefined,
    header: (props) => (
      <HStack paddingBlock={3} {...props.headerProps} xstyle={layout.flexBasis0FlexGrow1}>
        <Headers.BasicHeader text="Title" />
      </HStack>
    ),
    cell: ({cellProps, datum}) => (
      <HStack align="center" paddingInline={2} {...cellProps} xstyle={layout.flexBasis0FlexGrow1}>
        <Text as="div" hasCapsize type="supporting">
          {datum.title}
        </Text>
      </HStack>
    ),
  }

  if (!showRowActions) {
    return [titleColumn]
  }

  return [
    titleColumn,
    {
      id: 'when',
      width: 280,
      header: (props) => (
        <HStack paddingBlock={3} {...props.headerProps}>
          <Headers.BasicHeader text="When" />
        </HStack>
      ),
      cell: ({cellProps}) => (
        <HStack align="center" paddingInline={2} {...cellProps}>
          <Text as="div" hasCapsize type="supporting">
            As soon as possible
          </Text>
        </HStack>
      ),
    },
    {
      id: 'edited',
      width: 150,
      header: (props) => (
        <HStack paddingBlock={3} {...props.headerProps}>
          <Headers.BasicHeader text="Edited" />
        </HStack>
      ),
      cell: ({cellProps}) => (
        <HStack align="center" paddingInline={2} {...cellProps}>
          <Text as="div" hasCapsize type="supporting">
            5 days ago
          </Text>
        </HStack>
      ),
    },
    {
      id: 'error',
      width: 40,
      header: ({headerProps}) => <HStack paddingBlock={3} {...headerProps} />,
      cell: ({cellProps}) => <HStack paddingInline={2} paddingBlock={3} {...cellProps} />,
    },
    {
      id: 'documents',
      width: 120,
      header: (props) => (
        <HStack paddingBlock={3} {...props.headerProps}>
          <Headers.BasicHeader text="Documents" />
        </HStack>
      ),
      cell: ({cellProps}) => (
        <HStack align="center" paddingInline={2} {...cellProps}>
          <Text as="div" hasCapsize type="supporting">
            12
          </Text>
        </HStack>
      ),
    },
  ]
}

const renderRowActions = () => (
  <button
    type="button"
    data-testid="release-menu-button"
    style={{width: 25, height: 25, padding: 0, border: 0, boxSizing: 'border-box'}}
  >
    ...
  </button>
)

function TableHarness({containerWidth, showRowActions = false}: TableHarnessProps = {}) {
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null)
  const columns = createColumns(showRowActions)

  return (
    <TestWrapper schemaTypes={[]}>
      <div
        ref={setScrollContainer}
        data-testid="table-scroll-container"
        style={{height: '400px', width: containerWidth, overflow: 'auto'}}
      >
        <Table<Datum>
          data={data}
          emptyState="No documents"
          rowId="id"
          columnDefs={columns}
          scrollContainerRef={scrollContainer}
          hideTableInlinePadding={showRowActions}
          rowActions={showRowActions ? renderRowActions : undefined}
        />
      </div>
    </TestWrapper>
  )
}

describe('Table (virtualized)', () => {
  // Regression test for SAPP-3955: WebKit doesn't support `position: relative`
  // on internal table boxes (https://bugs.webkit.org/show_bug.cgi?id=240961),
  // so without `display: block` on the tbody the absolutely positioned rows
  // resolve their containing block above the table, shifting every row up by
  // one header height and hiding the first row behind the sticky header.
  it('positions all rows below the sticky header', async () => {
    void render(<TableHarness />)

    await expect.poll(() => document.querySelectorAll('[data-testid="table-row"]').length).toBe(4)

    const thead = document.querySelector('thead')!
    const rows = [...document.querySelectorAll('[data-testid="table-row"]')]

    const theadBottom = thead.getBoundingClientRect().bottom
    for (const row of rows) {
      expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(theadBottom - 1)
    }

    // The first row must actually be hit-testable, not painted under the header
    const firstRow = rows.find((row) => row.textContent?.includes('Document 0'))!
    const rect = firstRow.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    expect(firstRow.contains(hit)).toBe(true)
  })

  it('keeps the row-action button fully visible at a constrained desktop width', async () => {
    void render(<TableHarness containerWidth={1100} showRowActions />)

    await expect.poll(() => document.querySelectorAll('[data-testid="table-row"]').length).toBe(4)

    const container = document.querySelector('[data-testid="table-scroll-container"]')
    const button = document.querySelector('[data-testid="release-menu-button"]')
    expect(container).toBeTruthy()
    expect(button).toBeTruthy()

    const containerRect = container!.getBoundingClientRect()
    const buttonRect = button!.getBoundingClientRect()

    expect(buttonRect.right).toBeLessThanOrEqual(containerRect.right + 1)
    expect(buttonRect.left).toBeGreaterThanOrEqual(containerRect.left - 1)
    expect(container!.scrollWidth).toBeLessThanOrEqual(container!.clientWidth + 1)
  })
})
