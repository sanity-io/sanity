// The same release from outside the Studio UI: GROQ, HTTP actions, CLI, MCP and the Content Agent (I9: everything
// the UI can do, the API can do). Ported from proto/releases-object (dev/variants-2-0-studio/releases-proposed/surfaces.ts,
// b3d41298c9) to this contract. Every line carries a status, so no surface reads as shipped when it is not.
import {type Release, type Status} from './contract'

export interface SurfaceLine {
  surface: string
  status: Status
  language: 'groq' | 'json' | 'sh' | 'ts' | 'text'
  code: string
}

const rid = (r: Release) => r._id.replace('_.releases.', '')
const conditionsOf = (r: Release) =>
  Object.entries(r.membership.criteria?.dimension ?? {})
    .map(([k, v]) => `${k}:${v}`)
    .join(',')

export function surfacesFor(r: Release): SurfaceLine[] {
  const id = rid(r)
  const cond = conditionsOf(r)
  const m = r.metadata
  const lines: SurfaceLine[] = []

  if (m.behaviour === 'flip') {
    lines.push(
      {
        surface: 'GROQ · preview the campaign',
        status: 'OB',
        language: 'groq',
        code: `*[_type == "book"]{title, blurb}\n// ?perspective=published&variantConditions=${cond}`,
      },
      {
        surface: 'GROQ · the live site while it runs',
        status: 'new · CL',
        language: 'groq',
        code: `*[_type == "book"]{title, blurb}\n// ?perspective=published   (no conditions: the server applies the live release)`,
      },
    )
  } else if (m.behaviour === 'experiment') {
    const arm = m.experiment?.arms[0] ?? ''
    lines.push({
      surface: 'GROQ · a visitor in one arm',
      status: 'OB',
      language: 'groq',
      code: `*[_type == "book"]{title, blurb}\n// ?perspective=published&variantConditions=experiment:${arm.replace(/^exp-/, '')}   (the platform assigns the arm)`,
    })
  } else {
    lines.push({
      surface: 'GROQ · what goes out',
      status: 'new',
      language: 'groq',
      code: `*[_id in *[_id == "_.releases.${id}"][0].membership.frozen[].group]{title}\n// ?perspective=drafts`,
    })
  }

  const create = {
    actionType: 'sanity.action.release.create',
    releaseId: id,
    metadata: {
      title: m.title,
      releaseKind: m.releaseKind,
      ...(m.intendedStartAt ? {intendedStartAt: m.intendedStartAt} : {}),
      ...(m.intendedEndAt ? {intendedEndAt: m.intendedEndAt} : {}),
      ...(m.experiment ? {experiment: m.experiment} : {}),
    },
    ...(r.membership.criteria ? {criteria: r.membership.criteria} : {}),
  }
  lines.push(
    {
      surface: 'HTTP · create (POST /data/actions/<dataset>)',
      status: 'new · CL',
      language: 'json',
      code: JSON.stringify(create, null, 2),
    },
    {
      surface: 'HTTP · schedule',
      status: 'today',
      language: 'json',
      code:
        JSON.stringify({actionType: 'sanity.action.release.schedule', releaseId: id}, null, 2) +
        (m.intendedEndAt ? '\n// new · CL: also arms the end timer (endAt)' : ''),
    },
  )
  if (m.behaviour === 'flip' || m.behaviour === 'experiment')
    lines.push({
      surface: 'HTTP · end now',
      status: 'new · CL',
      language: 'json',
      code: JSON.stringify({actionType: 'sanity.action.release.end', releaseId: id}, null, 2),
    })
  if (m.behaviour === 'experiment')
    lines.push({
      surface: 'HTTP · pick a winner',
      status: 'new · CL',
      language: 'json',
      code: JSON.stringify(
        {
          actionType: 'sanity.action.release.pickWinner',
          releaseId: id,
          arm: m.experiment?.arms[0] ?? 'default',
        },
        null,
        2,
      ),
    })

  lines.push(
    {surface: 'CLI', status: 'new', language: 'sh', code: cliFor(r)},
    {surface: 'MCP', status: 'new', language: 'ts', code: mcpFor(r)},
    {surface: 'Content Agent', status: 'new', language: 'text', code: agentFor(r)},
  )
  return lines
}

function cliFor(r: Release): string {
  const id = rid(r)
  const m = r.metadata
  const window = [
    m.intendedStartAt && `--start ${m.intendedStartAt}`,
    m.intendedEndAt && `--end ${m.intendedEndAt}`,
  ]
    .filter(Boolean)
    .join(' ')
  const criteria = r.membership.criteria?.dimension ? ` --where ${conditionsOf(r)}` : ''
  const lines = [
    `sanity releases create ${id} --kind ${m.releaseKind} --title "${m.title}" ${window}${criteria}`.trim(),
    `sanity releases check ${id}      # gates: what blocks Schedule`,
    `sanity releases schedule ${id}`,
  ]
  if (m.behaviour === 'flip' || m.behaviour === 'experiment')
    lines.push(`sanity releases end ${id}        # there is no pause: end now, then schedule again`)
  if (m.behaviour === 'experiment')
    lines.push(`sanity releases pick-winner ${id} --arm ${m.experiment?.arms[0] ?? 'default'}`)
  return lines.join('\n')
}

function mcpFor(r: Release): string {
  const id = rid(r)
  const m = r.metadata
  const calls = [
    `create_release({id: "${id}", kind: "${m.releaseKind}", title: "${m.title}"${r.membership.criteria?.dimension ? `, where: ${JSON.stringify(r.membership.criteria.dimension)}` : ''}})`,
    `check_release({id: "${id}"})`,
    `schedule_release({id: "${id}"})`,
  ]
  if (m.behaviour === 'flip' || m.behaviour === 'experiment')
    calls.push(`end_release({id: "${id}"})`)
  if (m.behaviour === 'experiment')
    calls.push(`pick_winner({id: "${id}", arm: "${m.experiment?.arms[0] ?? 'default'}"})`)
  return calls.join('\n')
}

function agentFor(r: Release): string {
  const m = r.metadata
  switch (m.behaviour) {
    case 'flip':
      return `"Run ${m.title} on every page that has a ${Object.values(r.membership.criteria?.dimension ?? {}).join(' × ')} version, then go back to Default when it ends."`
    case 'experiment':
      return `"The ${m.title.toLowerCase()} ended. Make the winning arm the Default and archive the rest."`
    case 'merge':
      return `"On launch day, make the prepared versions the new Default. Tell me what blocks it first."`
    case 'publishNow':
      return `"Publish these together as soon as every one passes validation."`
  }
}
