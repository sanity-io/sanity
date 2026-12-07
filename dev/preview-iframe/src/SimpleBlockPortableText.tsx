import {PortableText, type PortableTextComponents} from '@portabletext/react'
import {stegaClean} from '@sanity/client/stega'
import {type PortableTextBlock} from '@sanity/types'
import {createDataAttribute} from '@sanity/visual-editing/create-data-attribute'
import {createContext, useContext, useMemo} from 'react'
import {Spinner, Flex} from 'ui5'

import {imageBuilder, useQuery} from './loader'

// The document a `table` block belongs to. Read through context so the table component below
// keeps a stable module-scope identity; creating it per document during render would remount
// every table on each re-render.
const TableDocumentContext = createContext<{id: string; type: string} | null>(null)

// Renders `table` blocks so the Presentation preview exercises overlays
// at container depth. Cell text binds overlays via its stega-encoded
// content; the `data-sanity` attribute on each `<td>` additionally binds
// the element itself, so empty cells stay clickable (stega needs
// rendered text, and an empty cell has none).
function TableComponent({value}: {value: any}) {
  const document = useContext(TableDocumentContext)
  if (!document) {
    throw new Error('TableComponent must be rendered inside TableDocumentContext')
  }
  const dataAttribute = createDataAttribute(document)
  return (
    <table style={{borderCollapse: 'collapse', margin: '8px 0'}}>
      <tbody>
        {(value.rows ?? []).map((row: any) => (
          <tr key={row._key}>
            {(row.cells ?? []).map((cell: any) => (
              <td
                key={cell._key}
                // Bind the element to the first span's `.text` when the
                // cell has content (the studio resolves text paths into
                // containers; a bare array path selects in the preview but
                // focuses nothing in the form).
                data-sanity={dataAttribute
                  .scope(
                    cell.value?.[0]?.children?.[0]
                      ? `body[_key=="${value._key}"].rows[_key=="${row._key}"].cells[_key=="${cell._key}"].value[_key=="${cell.value[0]._key}"].children[_key=="${cell.value[0].children[0]._key}"].text`
                      : `body[_key=="${value._key}"].rows[_key=="${row._key}"].cells[_key=="${cell._key}"].value`,
                  )
                  .toString()}
                style={{border: '1px solid #ccc', padding: 8}}
              >
                <PortableText components={components} value={cell.value ?? []} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const components: PortableTextComponents = {
  types: {
    image: ({value}) => {
      if (!value?.asset?._ref) {
        return null
      }
      return (
        <img
          alt={value.alt || ''}
          src={imageBuilder.image(value).width(150).height(150).fit('crop').url()}
        />
      )
    },
  },
}

const bodyComponents: PortableTextComponents = {
  ...components,
  types: {...components.types, table: TableComponent},
}

function DocumentBody(props: {
  body: PortableTextBlock[]
  documentId: string
  documentType: string
}) {
  const {body, documentId, documentType} = props
  const tableDocument = useMemo(
    () => ({id: documentId, type: documentType}),
    [documentId, documentType],
  )

  return (
    <TableDocumentContext.Provider value={tableDocument}>
      <PortableText components={bodyComponents} value={body} />
    </TableDocumentContext.Provider>
  )
}

export function SimpleBlockPortableText(): React.JSX.Element {
  const {data, loading, error} = useQuery<
    {
      _id: string
      _type: string
      slug: {current?: string | null} | null
      title: string | null
      bodyString: string
      body: PortableTextBlock[]
      notes: {_key: string; title?: string; minutes?: number; notes?: PortableTextBlock[]}[]
      slugs: {_key: string; current?: string | null}[]
      categories: string[] | null
    }[]
  >(
    /* groq */ `*[_type == "simpleBlock"] | order(_updatedAt desc)[0..10]{_id,_type,slug,title,slugs,categories,"bodyString":pt::text(body),body,notes}`,
  )

  if (error) {
    throw error
  }

  if (loading) {
    return (
      <Flex
        alignItems="center"
        flexDirection="column"
        height="100%"
        justifyContent="center"
        style={{width: '100%'}}
      >
        <Spinner />
      </Flex>
    )
  }

  return (
    <>
      {data?.map((item) => {
        const dataAttribute = createDataAttribute({id: item._id, type: item._type})
        return (
          <article
            key={item._id}
            data-sanity={dataAttribute.scope('slug').toString()}
            style={{
              margin: '10px 20px',
              background: 'ghostwhite',
              borderRadius: '8px',
              border: '1px solid lightgray',
              padding: '10px 20px',
            }}
          >
            <h1>{item.title || 'Untitled'}</h1>
            {item.slug?.current && (
              <p data-sanity={dataAttribute.scope('slug.current').toString()}>
                slug: {stegaClean(item.slug.current)}
              </p>
            )}
            {/* Bound to the field rather than its items, and rendered without stega, so a click
                focuses the checkbox list as a whole; an empty list stays clickable too. */}
            <p data-sanity={dataAttribute.scope('categories').toString()}>
              categories:{' '}
              {item.categories?.length ? stegaClean(item.categories).join(', ') : 'none selected'}
            </p>
            <h2>Slugs</h2>
            {item.slugs?.map((slugItem, index) => (
              <div
                key={slugItem._key}
                data-sanity={dataAttribute.scope(`slugs[${index}]`).toString()}
                style={{
                  padding: '8px',
                  margin: '4px 0',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  backgroundColor: '#f9f9f9',
                  position: 'relative',
                }}
                onClick={(e) => {
                  // Prevent default to avoid any interference
                  e.preventDefault()
                  e.stopPropagation()
                }}
              >
                <p data-sanity={dataAttribute.scope(`slugs[${index}].current`).toString()}>
                  slug: {slugItem.current}
                </p>
              </div>
            ))}
            <p>{item.bodyString}</p>
            <DocumentBody body={item.body} documentId={item._id} documentType={item._type} />
            {item.notes?.map((note) => (
              <div key={note._key}>
                <h2>{note.title}</h2>
                <p>{note.minutes} minutes</p>
                <PortableText components={components} value={note.notes || []} />
              </div>
            ))}
          </article>
        )
      })}
    </>
  )
}
