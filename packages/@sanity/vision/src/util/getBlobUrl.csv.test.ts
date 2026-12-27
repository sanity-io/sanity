import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {getCsvBlobUrl} from './getBlobUrl'

describe('getCsvBlobUrl with the real encoder', () => {
  const objectUrl = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
  const revokeUrl = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')
  const blobs: Blob[] = []

  beforeEach(() => {
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn((blob: Blob) => `blob:${blobs.push(blob)}`),
      configurable: true,
    })
    Object.defineProperty(URL, 'revokeObjectURL', {value: vi.fn(), configurable: true})
  })

  afterEach(() => {
    blobs.length = 0
    if (objectUrl) Object.defineProperty(URL, 'createObjectURL', objectUrl)
    else Reflect.deleteProperty(URL, 'createObjectURL')
    if (revokeUrl) Object.defineProperty(URL, 'revokeObjectURL', revokeUrl)
    else Reflect.deleteProperty(URL, 'revokeObjectURL')
  })

  it('writes fields a document lacks as empty cells', async () => {
    getCsvBlobUrl([
      {_type: 'author', name: 'Ada', address: {city: 'Oslo', zip: '0150'}},
      {_type: 'book', title: 'Notes', address: {city: 'Bergen'}, pages: 0, draft: false},
    ])

    const csv = await blobs[0]!.text()
    expect(csv).toBe(
      [
        '_type,name,address.city,address.zip,title,pages,draft',
        'author,Ada,Oslo,0150,,,',
        'book,,Bergen,,Notes,0,false',
      ].join('\n'),
    )
    expect(csv).not.toContain('undefined')
    expect(csv).not.toContain('null')
  })
})
