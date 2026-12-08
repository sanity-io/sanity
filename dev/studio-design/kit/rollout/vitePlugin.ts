// The dev server's side of the picker's Rescope panel: one endpoint that changes one option's
// rollout or one milestone in kit/rollout/plan.json and writes the file back. Only `sanity dev`
// runs it; a deployed studio has no such endpoint, so its panel is read only.
//
//   GET  /__studio-design/rollout   {ok: true}: the panel can write
//   POST /__studio-design/rollout   {option: key, entry: PlanEntry | null}
//                                   {milestone: id, value: Milestone | null}
//
// A change the rules refuse is not written: the answer is 400 with the problems. Rules that need
// the registry (a key names a real option, GA needs Shipped) stay with scripts/check.mts.

import {readFileSync, writeFileSync} from 'node:fs'
import {type IncomingMessage} from 'node:http'
import {fileURLToPath} from 'node:url'

import {type Plugin} from 'vite'

import {type Milestone, type Plan, type PlanEntry, serializePlan, validatePlan} from './plan'

export const ROLLOUT_ENDPOINT = '/__studio-design/rollout'

const PLAN_FILE = fileURLToPath(new URL('./plan.json', import.meta.url))

type Change =
  | {option: string; entry: PlanEntry | null}
  | {milestone: string; value: Milestone | null}

function body(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

export function applyChange(plan: Plan, change: Change): Plan | string {
  const next: Plan = {milestones: {...plan.milestones}, options: {...plan.options}}
  if ('option' in change) {
    if (change.entry) next.options[change.option] = change.entry
    else delete next.options[change.option]
    return next
  }
  if (change.value) {
    next.milestones[change.milestone] = change.value
    return next
  }
  const users = Object.entries(plan.options).filter(
    ([, e]) => e.target && 'milestone' in e.target && e.target.milestone === change.milestone,
  )
  if (users.length)
    return `milestone ${change.milestone} is the target of ${users.map(([k]) => k).join(', ')}`
  delete next.milestones[change.milestone]
  return next
}

export function rolloutPlanPlugin(): Plugin {
  return {
    name: 'studio-design-rollout-plan',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(ROLLOUT_ENDPOINT, (req, res) => {
        const reply = (status: number, value: unknown) => {
          res.statusCode = status
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify(value))
        }
        if (req.method === 'GET') return reply(200, {ok: true})
        if (req.method !== 'POST') return reply(405, {problems: ['GET or POST only']})
        body(req)
          .then((text) => {
            const plan = JSON.parse(readFileSync(PLAN_FILE, 'utf8')) as Plan
            const next = applyChange(plan, JSON.parse(text) as Change)
            if (typeof next === 'string') return reply(400, {problems: [next]})
            const problems = validatePlan(next)
            if (problems.length) return reply(400, {problems})
            writeFileSync(PLAN_FILE, serializePlan(next))
            return reply(200, {ok: true})
          })
          .catch((error: unknown) => reply(400, {problems: [String(error)]}))
      })
    },
  }
}
