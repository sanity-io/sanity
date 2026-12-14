import {spawn} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import {HEAVY_LOCK} from './config'
import {redact} from './redact'
import {log} from './util'

export interface CommandResult {
  command: string
  code: number | null
  /** Wall time of the command itself, excluding the wait for the heavy lock. */
  durationMs: number
  lockWaitMs: number
  /** Peak resident memory of the whole process tree (sum over live processes), in MiB. */
  peakTreeRssMb: number
  /** Peak resident memory of the single largest process, in MiB. */
  peakProcessRssMb: number
  /** Last lines of output, redacted. */
  tail: string[]
}

export interface CommandOptions {
  cwd: string
  /** Take the shared heavy-command lock first. */
  heavy?: boolean
  /** Append the redacted output here. */
  logFile?: string
  env?: Record<string, string | undefined>
  /** Print the command instead of running it. */
  dryRun?: boolean
}

function readProcessTable(): Map<number, {ppid: number; rssKb: number}> {
  const table = new Map<number, {ppid: number; rssKb: number}>()
  for (const entry of fs.readdirSync('/proc')) {
    if (!/^\d+$/.test(entry)) continue
    try {
      const status = fs.readFileSync(`/proc/${entry}/status`, 'utf8')
      const ppid = Number(/^PPid:\s+(\d+)/m.exec(status)?.[1] ?? 0)
      const rssKb = Number(/^VmRSS:\s+(\d+)/m.exec(status)?.[1] ?? 0)
      table.set(Number(entry), {ppid, rssKb})
    } catch {
      // The process exited while reading
    }
  }
  return table
}

function treeRss(root: number): {total: number; max: number} {
  const table = readProcessTable()
  const children = new Map<number, number[]>()
  for (const [pid, {ppid}] of table) children.set(ppid, [...(children.get(ppid) ?? []), pid])
  let total = 0
  let max = 0
  const stack = [root]
  while (stack.length > 0) {
    const pid = stack.pop()!
    const rss = table.get(pid)?.rssKb ?? 0
    total += rss
    max = Math.max(max, rss)
    stack.push(...(children.get(pid) ?? []))
  }
  return {total, max}
}

export function shellQuote(args: string[]): string {
  return args
    .map((arg) => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, `'\\''`)}'`))
    .join(' ')
}

/** Runs a command, streaming redacted output to a log file and sampling its memory. */
export function runCommand(args: string[], options: CommandOptions): Promise<CommandResult> {
  const full = options.heavy ? ['flock', '--verbose', HEAVY_LOCK, ...args] : args
  const command = shellQuote(full)
  if (options.dryRun) {
    log(`[dry-run] (cd ${options.cwd} && ${command})`)
    return Promise.resolve({
      command,
      code: 0,
      durationMs: 0,
      lockWaitMs: 0,
      peakTreeRssMb: 0,
      peakProcessRssMb: 0,
      tail: [],
    })
  }
  log(`$ ${command}`)
  if (options.logFile) {
    fs.mkdirSync(path.dirname(options.logFile), {recursive: true})
    fs.appendFileSync(options.logFile, `\n$ ${command}\n`)
  }
  const started = performance.now()
  return new Promise((resolve, reject) => {
    const child = spawn(full[0], full.slice(1), {
      cwd: options.cwd,
      env: {...process.env, ...options.env, FORCE_COLOR: '0', CI: process.env.CI ?? ''},
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const tail: string[] = []
    let pending = ''
    let lockWaitMs = 0
    const onData = (chunk: Buffer) => {
      pending += chunk.toString('utf8')
      const lines = pending.split('\n')
      pending = lines.pop() ?? ''
      for (const line of lines) {
        const wait = /^flock: getting lock took ([\d.]+) seconds/.exec(line)
        if (wait) lockWaitMs = Math.round(Number(wait[1]) * 1000)
      }
      const clean = lines.map((line) => redact(line))
      if (options.logFile && clean.length)
        fs.appendFileSync(options.logFile, `${clean.join('\n')}\n`)
      tail.push(...clean)
      if (tail.length > 40) tail.splice(0, tail.length - 40)
    }
    child.stdout.on('data', onData)
    child.stderr.on('data', onData)
    let peakTree = 0
    let peakProcess = 0
    const sampler = setInterval(() => {
      if (!child.pid) return
      const {total, max} = treeRss(child.pid)
      peakTree = Math.max(peakTree, total)
      peakProcess = Math.max(peakProcess, max)
    }, 250)
    child.on('error', (error) => {
      clearInterval(sampler)
      reject(error)
    })
    child.on('close', (code) => {
      clearInterval(sampler)
      if (pending) onData(Buffer.from('\n'))
      resolve({
        command,
        code,
        durationMs: Math.round(performance.now() - started) - lockWaitMs,
        lockWaitMs,
        peakTreeRssMb: Math.round(peakTree / 1024),
        peakProcessRssMb: Math.round(peakProcess / 1024),
        tail,
      })
    })
  })
}
