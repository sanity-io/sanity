import {execFileSync} from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import {redact} from './redact'

export function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), {recursive: true})
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)
}

export function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as T
}

export function sha1(value: string | Buffer): string {
  return crypto.createHash('sha1').update(value).digest('hex')
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function round(value: number | null, digits = 4): number | null {
  if (value === null || !Number.isFinite(value)) return value
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function gitInfo(cwd: string): {sha: string | null; branch: string | null; dirty: boolean} {
  const run = (args: string[]) => {
    try {
      return execFileSync('git', args, {cwd, encoding: 'utf8'}).trim()
    } catch {
      return null
    }
  }
  return {
    sha: run(['rev-parse', 'HEAD']),
    branch: run(['rev-parse', '--abbrev-ref', 'HEAD']),
    dirty: Boolean(run(['status', '--porcelain', '--untracked-files=no'])),
  }
}

export function log(message: string): void {
  process.stderr.write(`${redact(message)}\n`)
}

export function errorMessage(error: unknown): string {
  return redact(error instanceof Error ? error.message : String(error))
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`
  return `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MiB`
}
