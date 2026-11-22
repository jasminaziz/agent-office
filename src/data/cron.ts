// Next run of a 5-field cron (minute hour day-of-month month day-of-week),
// optionally prefixed "CRON_TZ=<IANA zone> ", which is how the task registry
// stores a schedule. Lists, ranges and steps are supported; names are not
// (the registry stores numbers). Returns null when nothing matches within
// 400 days or the expression is malformed.

type Field = Set<number>
export type Cron = { tz: string | null; minute: Field; hour: Field; dom: Field; month: Field; dow: Field }

function parseField(spec: string, min: number, max: number): Field | null {
  const out = new Set<number>()
  for (const part of spec.split(',')) {
    const [range, stepStr] = part.split('/')
    const step = stepStr ? Number(stepStr) : 1
    if (!Number.isInteger(step) || step < 1) return null
    let lo = min
    let hi = max
    if (range !== '*') {
      const [a, b] = range.split('-').map(Number)
      if (!Number.isInteger(a)) return null
      lo = a
      hi = b === undefined ? a : b
      if (!Number.isInteger(hi) || lo < min || hi > max || lo > hi) return null
    }
    // Day-of-week accepts 7 for Sunday; store it as 0.
    for (let v = lo; v <= hi; v += step) out.add(v === 7 && max === 7 ? 0 : v)
  }
  return out
}

export function parseCron(expr: string): Cron | null {
  let tz: string | null = null
  let body = expr.trim()
  const m = body.match(/^CRON_TZ=(\S+)\s+(.*)$/)
  if (m) {
    tz = m[1]
    body = m[2]
  }
  const f = body.split(/\s+/)
  if (f.length !== 5) return null
  const minute = parseField(f[0], 0, 59)
  const hour = parseField(f[1], 0, 23)
  const dom = parseField(f[2], 1, 31)
  const month = parseField(f[3], 1, 12)
  const dow = parseField(f[4], 0, 7)
  if (!minute || !hour || !dom || !month || !dow) return null
  return { tz, minute, hour, dom, month, dow }
}

type Wall = { y: number; mo: number; d: number; h: number; mi: number; dow: number }

// The wall-clock reading of an instant in a zone (UTC when tz is null).
function wall(date: Date, tz: string | null): Wall {
  if (!tz) {
    return {
      y: date.getUTCFullYear(), mo: date.getUTCMonth() + 1, d: date.getUTCDate(),
      h: date.getUTCHours(), mi: date.getUTCMinutes(), dow: date.getUTCDay(),
    }
  }
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', weekday: 'short',
  }).formatToParts(date)
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return { y: +get('year'), mo: +get('month'), d: +get('day'), h: +get('hour'), mi: +get('minute'), dow: dows.indexOf(get('weekday')) }
}

// Wall-clock in a zone to a UTC instant. Two passes settle the offset either
// side of a daylight-saving change.
function fromWall(w: { y: number; mo: number; d: number; h: number; mi: number }, tz: string | null): Date {
  const guess = Date.UTC(w.y, w.mo - 1, w.d, w.h, w.mi)
  if (!tz) return new Date(guess)
  let t = guess
  for (let i = 0; i < 2; i++) {
    const seen = wall(new Date(t), tz)
    const asUtc = Date.UTC(seen.y, seen.mo - 1, seen.d, seen.h, seen.mi)
    t += guess - asUtc
  }
  return new Date(t)
}

export function nextRun(expr: string, from: Date): Date | null {
  const c = parseCron(expr)
  if (!c) return null
  // Strictly after `from`, to the minute.
  const start = new Date(Math.ceil((from.getTime() + 1) / 60000) * 60000)
  const w0 = wall(start, c.tz)
  const day = new Date(Date.UTC(w0.y, w0.mo - 1, w0.d))
  const hours = [...c.hour].sort((a, b) => a - b)
  const minutes = [...c.minute].sort((a, b) => a - b)
  for (let i = 0; i < 400; i++) {
    const y = day.getUTCFullYear()
    const mo = day.getUTCMonth() + 1
    const d = day.getUTCDate()
    const dow = day.getUTCDay()
    if (c.month.has(mo) && c.dom.has(d) && c.dow.has(dow)) {
      for (const h of hours) {
        for (const mi of minutes) {
          const t = fromWall({ y, mo, d, h, mi }, c.tz)
          if (t.getTime() >= start.getTime()) return t
        }
      }
    }
    day.setUTCDate(day.getUTCDate() + 1)
  }
  return null
}

