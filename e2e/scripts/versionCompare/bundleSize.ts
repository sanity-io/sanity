import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {brotliCompressSync, constants, gzipSync} from 'node:zlib'

export interface JsSize {
  brotli: number
  files: number
  gzip: number
  raw: number
}

/** Raw, gzip (level 9) and brotli (quality 11) size of the given file contents. */
export function measureContents(contents: Uint8Array[]): JsSize {
  const size: JsSize = {brotli: 0, files: contents.length, gzip: 0, raw: 0}
  for (const content of contents) {
    size.raw += content.length
    size.gzip += gzipSync(content, {level: 9}).length
    size.brotli += brotliCompressSync(content, {
      params: {
        [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
        [constants.BROTLI_PARAM_QUALITY]: 11,
        [constants.BROTLI_PARAM_SIZE_HINT]: content.length,
      },
    }).length
  }
  return size
}

async function download(url: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`GET ${url} answered ${response.status}`)
  return new Uint8Array(await response.arrayBuffer())
}

/** Size of one file per URL, shared across loads so each file is fetched and compressed once. */
export type JsSizeCache = Map<string, Promise<JsSize>>

/**
 * The JS files behind the given URLs: the studio's own files are read from `distDir`, the ones
 * the module CDN served (the `sanity` package of an auto-updating studio) are downloaded again.
 * The cache key is the URL alone, so use one cache per `distDir`.
 */
export async function measureRequested(options: {
  cache: JsSizeCache
  distDir: string
  studioOrigin: string
  urls: string[]
}): Promise<JsSize> {
  const {cache, distDir, studioOrigin, urls} = options
  const sizes = await Promise.all(
    [...new Set(urls)].map((url) => {
      let size = cache.get(url)
      if (!size) {
        const {origin, pathname} = new URL(url)
        const content =
          origin === studioOrigin
            ? readFile(path.join(distDir, decodeURIComponent(pathname)))
            : download(url)
        size = content.then((bytes) => measureContents([bytes]))
        cache.set(url, size)
      }
      return size
    }),
  )
  const total: JsSize = {brotli: 0, files: sizes.length, gzip: 0, raw: 0}
  for (const size of sizes) {
    total.brotli += size.brotli
    total.gzip += size.gzip
    total.raw += size.raw
  }
  return total
}
