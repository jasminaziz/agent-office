import type { Eyes, Extra, Jumper, Look, Prop, RoomColour, Wears } from '../types'

// The characters and the breakout space's furniture, drawn as SVG strings
// (build-plan.md v20, from the signed trial page). Every agent is the round
// head and two eyes of The Office's logo in its team's colour, behind its desk,
// built from the parts named beside its words in src/data/office.ts. Each part
// below is one small drawing; a character is its eyes, what it wears, its
// jumper and the thing on its desk.
//
// Colours are the brand kit's tokens, read from src/index.css by name, so
// there is no colour value in this file. They are written as one style
// attribute per shape, which every browser applies (a CSS variable in a plain
// fill attribute is not safe everywhere).
//
// Every drawing is hidden from screen readers: what it shows is said in the
// desk's or the sitter's own name. The strings are built only from the parts
// below and the agent's id, never from a live row.

const K = 'var(--ink)'
const W = 'var(--white)'
const C = 'var(--cream)'

// One style attribute: a fill, and a stroke with its width. Round ends and
// corners unless `butt` is passed. A shape with no fill given keeps the
// default, as the trial drew it.
function st(fill?: string, stroke?: string, width = 2.4, butt = false): string {
  const parts: string[] = []
  if (fill) parts.push(`fill:${fill}`)
  if (stroke) parts.push(`stroke:${stroke};stroke-width:${width}${butt ? '' : ';stroke-linejoin:round;stroke-linecap:round'}`)
  return `style="${parts.join(';')}"`
}
const ln = st(undefined, K)            // the usual ink outline
const L = (w: number) => st(undefined, K, w)
const no = (w = 2.4) => st('none', K, w)

// A sheet of paper, the shape several props share.
const pg = (x: number, y: number, w: number, h: number, f = W) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" ${st(f, K)}/>`

// ── Eyes, drawn on a head of radius 28 at 0,0, in the colour given ──────────
const EYES: Record<Eyes, (c: string) => string> = {
  dot: () => '<circle cx="-8" r="3.8"/><circle cx="8" r="3.8"/>',
  squint: () => '<rect x="-13" y="-1.6" width="10" height="3.4" rx="1.7"/><rect x="3" y="-1.6" width="10" height="3.4" rx="1.7"/>',
  side: () => '<circle cx="0" r="3.8"/><circle cx="15" r="3.8"/>',
  down: () => '<circle cx="-6" cy="6" r="3.8"/><circle cx="9" cy="6" r="3.8"/>',
  wide: () => '<circle cx="-9" r="5.6"/><circle cx="9" r="5.6"/>',
  wink: () => '<rect x="-13" y="-1.6" width="10" height="3.4" rx="1.7"/><circle cx="9" r="5"/>',
  brows: c => `<circle cx="-8" cy="3" r="3.8"/><circle cx="8" cy="3" r="3.8"/><path d="M-14 -6h11M3 -11l11 3" ${st('none', c, 3)}/>`,
  worried: c => `<circle cx="-7" cy="2" r="3.4"/><circle cx="7" cy="2" r="3.4"/><path d="M-13 -5l9 -4M4 -9l9 4" ${st('none', c, 2.6)}/>`,
  none: () => '',
}

// ── What it wears, drawn round the head; `c` is the team colour ─────────────
const WEARS: Record<Wears, (c: string) => string> = {
  nothing: () => '',
  'hard-hat': c => `<path d="M-28 -9a28 27 0 0 1 56 0z" ${st(W, K)}/><path d="M-6 -34h12v25h-12z" ${st(c, K)}/><path d="M-34 -9h68" ${L(6)}/>`,
  headset: () => `<path d="M-27 -8a28 29 0 0 1 54 0" ${st('none', K, 4, true)}/><rect x="-35" y="-9" width="12" height="20" rx="5" ${st(W, K)}/><path d="M-29 11q2 13 17 11" ${no(3)}/><circle cx="-10" cy="22" r="4.5" ${st(K)}/>`,
  'flat-cap': () => `<path d="M-27 -11q0 -20 26 -20q26 0 31 17l7 6q-34 -8 -64 -3z" ${st(W, K)}/><circle cx="-1" cy="-31" r="3" ${st(K)}/>`,
  'two-glasses': c => WEARS['glasses-up'](c) + WEARS.glasses(c),
  mask: () => `<path d="M-28 -7q28 -8 56 0v15q-14 8 -24 0h-8q-10 8 -24 0z" ${st(W, K)}/><path d="M-17 1q5 6 10 0M7 1q5 6 10 0" ${no(3)}/>`,
  binoculars: () => `<rect x="-19" y="-6" width="16" height="17" rx="4" ${st(K)}/><rect x="3" y="-6" width="16" height="17" rx="4" ${st(K)}/><path d="M-4 0h8" ${L(4)}/><circle cx="-11" cy="4" r="4.6" ${st(C)}/><circle cx="11" cy="4" r="4.6" ${st(C)}/>`,
  tuft: c => `<path d="M-4 -27q-6 -10 2 -15q-1 8 5 9q0 -7 7 -9q-3 9 -5 15z" ${st(c, K, 2)}/>`,
  cap: c => `<path d="M-27 -12a28 26 0 0 1 54 0z" ${st(W, K)}/><path d="M-29 -12h58q5 0 5 5h-46q-17 0 -17 -5z" ${st(K, K)}/><circle cy="-24" r="4" ${st(c, K, 2)}/>`,
  'head-torch': () => `<path d="M-28 -12q28 -9 56 0" ${st('none', K, 6, true)}/><rect x="-9" y="-27" width="18" height="16" rx="5" ${st(W, K)}/><circle cy="-19" r="4" ${st(K)}/>`,
  glasses: () => `<g ${st('none', C, 2.6, true)}><circle cx="-8" cy="6" r="9"/><circle cx="12" cy="6" r="9"/><path d="M1 5h2"/></g>`,
  pencil: () => `<g transform="translate(24 -12) rotate(-62)"><rect x="-18" y="-4" width="30" height="8" ${st(W, K)}/><path d="M12 -4l9 4-9 4z" ${st(K, K, 1.6)}/></g>`,
  'sun-hat': () => `<path d="M-19 -16q1 -22 19 -20q18 -2 19 20z" ${st(W, K)}/><path d="M-19 -20h38" ${st(undefined, K, 5, true)}/><ellipse cy="-14" rx="38" ry="5.5" ${st(W, K)}/>`,
  'bobble-hat': c => `<path d="M-28 -8a28 28 0 0 1 56 0z" ${st(W, K)}/><path d="M-12 -32v18M0 -35v20M12 -32v18" ${L(2)}/><rect x="-31" y="-14" width="62" height="11" rx="5" ${st(c, K)}/><circle cy="-40" r="8" ${st(c, K)}/>`,
  loupe: () => `<path d="M-27 -8q28 -12 54 -2" ${st('none', K, 3, true)}/><circle cx="9" cy="0" r="11" ${st('none', K, 4.5, true)}/>`,
  'head-mirror': () => `<path d="M-28 -10q28 -9 56 0" ${st('none', K, 4, true)}/><circle cx="8" cy="-23" r="11" ${st(W, K)}/><circle cx="8" cy="-23" r="3" ${st(K)}/>`,
  'glasses-up': () => `<g ${no()}><circle cx="-10" cy="-21" r="8" ${st(W)}/><circle cx="10" cy="-21" r="8" ${st(W)}/><path d="M-2 -21h4"/></g>`,
  visor: () => `<path d="M-27 -10q27 -14 54 0l8 6q-35 -10 -70 0z" ${st(W, K)}/>`,
  headphones: () => `<path d="M-28 0a28 30 0 0 1 56 0" ${st('none', K, 4, true)}/><rect x="-35" y="-8" width="11" height="19" rx="5" ${st(W, K)}/><rect x="24" y="-8" width="11" height="19" rx="5" ${st(W, K)}/>`,
}
// Worn over the eyes, so it stays with the agent when its chair is empty.
const ON_THE_FACE: Wears[] = ['glasses', 'mask', 'loupe', 'binoculars', 'two-glasses']

// ── Jumpers, clipped to the body's outline ──────────────────────────────────
const JUMPERS: Record<Jumper, (c: string) => string> = {
  'bow-tie': c => `<path d="M-13 -33l13 6 13 -6v14l-13 -6 -13 6z" ${st(c, K, 2)}/>`,
  check: c => `<path d="M-40 -24h80M-40 -10h80M-22 -45v60M0 -45v60M22 -45v60" ${st(undefined, c, 3, true)}/>`,
  plain: () => '',
  stripes: c => `<path d="M-40 -34h80M-40 -22h80M-40 -10h80M-40 2h80" ${st(undefined, c, 6, true)}/>`,
  spots: c => [[-20, -20], [0, -28], [20, -20], [-10, -10], [10, -10], [-28, -6], [28, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" ${st(c)}/>`).join(''),
  solid: c => `<rect x="-45" y="-50" width="90" height="60" ${st(c)}/>`,
  zip: c => `<path d="M0 -45v50" ${ln}/><path d="M-40 -14h80" ${st(undefined, c, 10, true)}/>`,
  braces: c => `<path d="M-16 -45v50M16 -45v50" ${st(undefined, c, 7, true)}/>`,
  zigzag: c => `<path d="M-40 -16l10 -8 10 8 10 -8 10 8 10 -8 10 8 10 -8 10 8" ${st('none', c, 5, true)}/>`,
  buttons: () => `<path d="M-12 -45L0 -28 12 -45" ${no()}/><circle cy="-18" r="2.6" ${st(K)}/><circle cy="-7" r="2.6" ${st(K)}/>`,
}

// ── The thing on its desk, its foot at 0,0; held up while the agent works ───
const PROPS: Record<Prop, (c: string) => string> = {
  'site-plan': c => pg(-32, -40, 64, 40) + `<path d="M-11 -40v40M11 -40v40" ${L(1.8)}/><path d="M-24 -9q6 -18 16 -9t16 -8t14 -5" ${st('none', c, 3.6)} stroke-dasharray="5 5"/><path d="M22 -31v-22l13 5-13 6" ${st(c, K)}/>`,
  blocks: c => `<g ${ln}><rect x="-27" y="-22" width="25" height="22" ${st(c)}/><rect x="1" y="-22" width="25" height="22" ${st(W)}/><rect x="-14" y="-45" width="25" height="22" ${st(W)}/></g><path d="M-7 -34h11" ${st(undefined, c, 4, true)}/>`,
  quote: c => `<path d="M-28 -50h56a5 5 0 0 1 5 5v26a5 5 0 0 1 -5 5h-34l-12 13v-13h-10a5 5 0 0 1 -5 -5v-26a5 5 0 0 1 5 -5z" ${st(W, K)}/><g ${st(c)}><path d="M-17 -26q-1 -14 11 -16v5q-5 2 -5 5h5v10h-11zM3 -26q-1 -14 11 -16v5q-5 2 -5 5h5v10h-11z"/></g>`,
  telescope: c => `<path d="M0 -24l-15 24M0 -24l15 24M0 -24v24" ${L(3)}/><g transform="translate(0 -30) rotate(-24)"><rect x="-26" y="-7" width="34" height="14" ${st(c, K)}/><rect x="8" y="-10" width="20" height="20" rx="2" ${st(W, K)}/><rect x="-33" y="-4" width="7" height="8" ${st(K)}/></g>`,
  compass: c => `<circle cy="-24" r="23" ${st(W, K)}/><circle cy="-24" r="16" ${no(1.6)}/><path d="M9 -36l-4 16-10 8 4 -16z" ${st(c, K, 2)}/><path d="M-7 -47v-6h14v6" ${no()}/>`,
  database: c => [0, 14, 28].map((y, i) => `<path d="M-22 ${-6 - y}v-9a22 7 0 0 1 44 0v9a22 7 0 0 1 -44 0z" ${st(i % 2 ? W : c, K)}/>`).join('') + `<ellipse cy="-43" rx="22" ry="7" ${st(W, K)}/>`,
  'phone-and-notes': c => `<rect x="-31" y="-46" width="27" height="46" rx="5" ${st(c, K)}/><rect x="-27" y="-40" width="19" height="31" ${st(W)}/>` + pg(1, -46, 31, 46) + `<path d="M7 -36h19M7 -28h19M7 -20h19M7 -12h12" ${L(2)}/><path d="M-24 -31h13M-24 -22h9" ${st(undefined, K, 6, true)}/>`,
  steps: c => `<path d="M-32 0v-10h16v-11h16v-11h16v-11h16v43z" ${st(c, K)}/><path d="M24 -43v-19l13 5-13 6" ${st(W, K)}/>`,
  'bell-jar': c => `<path d="M-22 -5v-22a22 24 0 0 1 44 0v22z" ${st(W, K)}/><rect x="-11" y="-28" width="22" height="23" ${st(c, K, 2)}/><path d="M-6 -21h12M-6 -14h12" ${st(undefined, C, 2.4, true)}/><circle cy="-54" r="4" ${st(W, K)}/><rect x="-28" y="-6" width="56" height="6" rx="2" ${st(K)}/>`,
  flag: c => `<path d="M-20 0v-56" ${L(4)}/><path d="M-18 -55q12 -7 23 0t23 0v26q-12 7 -23 0t-23 0z" ${st(c, K)}/><path d="M-32 0q12 -9 24 0z" ${st(K)}/>`,
  scroll: c => `<path d="M-26 -48h40q8 0 8 8v30h-40v-30q0 -8 -8 -8z" ${st(W, K)}/><path d="M-11 -38h26M-11 -31h26M-11 -24h26M-11 -17h18" ${L(2)}/><path d="M-18 -10h48q0 10 -9 10h-39z" ${st(c, K)}/>`,
  'tabbed-file': c => `<path d="M22 -40h9v9h-9M22 -27h9v9h-9M22 -14h9v9h-9" ${st(c, K, 2)}/>` + pg(-24, -47, 47, 47) + `<path d="M-16 -37h30M-16 -28h30M-16 -19h30M-16 -10h18" ${L(2)}/>`,
  'two-pages': c => pg(-33, -44, 29, 44) + pg(4, -44, 29, 44) + `<path d="M-27 -34h17M-27 -26h17M-27 -10h11M10 -34h17M10 -26h17M10 -10h11" ${L(2)}/><path d="M-27 -18h17M10 -18h17" ${st(undefined, c, 6, true)}/>`,
  popcorn: c => `<g ${st(W, K, 2)}><circle cx="-13" cy="-40" r="8"/><circle cx="12" cy="-40" r="8"/><circle cx="0" cy="-46" r="9"/></g><path d="M-21 -36h42l-6 36h-30z" ${st(W, K)}/><path d="M-9 -36l3 36M9 -36l-3 36" ${st(undefined, c, 7, true)}/><path d="M-21 -36h42l-6 36h-30z" ${no()}/>`,
  notice: c => `<g transform="translate(-10 0)">${pg(-22, -48, 38, 48)}<path d="M-15 -38h24M-15 -20h24M-15 -11h13" ${L(2)}/><path d="M-15 -29h24" ${st(undefined, K, 7, true)}/></g><g transform="translate(22 -13)"><path d="M4 -12a13 13 0 1 0 9 9q-6 1 -6 -4q-5 0 -3 -5z" ${st(c, K)}/><g ${st(C)}><circle cx="-4" cy="-3" r="2"/><circle cx="2" cy="4" r="2"/><circle cx="-5" cy="5" r="1.6"/></g></g>`,
  clipboard: c => pg(-16, -44, 32, 44) + `<rect x="-8" y="-49" width="16" height="9" rx="2" ${st(c, K)}/><path d="M-9 -31h18M-9 -22h18M-9 -13h10" ${no()}/>`,
  'keys-and-lens': c => `<g transform="translate(18 -20) rotate(-62)"><circle cx="16" r="9" ${st(W, K, 3.6)}/><path d="M7 0h-22M-15 0v8M-8 0v7" ${no(3.8)}/></g><path d="M-34 0v-11h62v11z" ${st(c, K)}/><path d="M-26 -11v-5M-18 -11v-5M-10 -11v-5M-2 -11v-5M6 -11v-5" ${ln}/><path d="M-26 -5h44" ${st(undefined, C, 2.4, true)}/>`,
  redacted: () => pg(-18, -46, 36, 46) + `<path d="M-11 -37h22M-11 -28h9M4 -28h7M-11 -19h22M-11 -10h12" ${no(2)}/><path d="M-11 -28h15M-3 -19h14" ${st(undefined, K, 7, true)}/>`,
  typewriter: c => pg(-16, -46, 32, 22) + `<path d="M-10 -38h20M-10 -32h12" ${L(2)}/><path d="M-27 0l5 -24h44l5 24z" ${st(c, K)}/><rect x="-31" y="-29" width="62" height="7" rx="3.5" ${st(K)}/><g ${st(C)}><circle cx="-14" cy="-14" r="2.6"/><circle cx="-5" cy="-14" r="2.6"/><circle cx="4" cy="-14" r="2.6"/><circle cx="13" cy="-14" r="2.6"/><rect x="-13" y="-8" width="26" height="3.6" rx="1.8"/></g>`,
  suitcase: c => `<rect x="-24" y="-33" width="48" height="33" rx="5" ${st(c, K)}/><path d="M-9 -33v-7h18v7" ${no(3)}/><path d="M-13 -33v33M13 -33v33" ${st(undefined, C, 3, true)}/><g transform="translate(24 -26) rotate(14)">${pg(0, 0, 13, 18)}</g>`,
  'bug-and-lens': c => `<g transform="translate(-20 -9)"><path d="M-12 -4l-5 -4M-12 1h-6M12 -4l5 -4M12 1h6M-5 -10l-3 -6M5 -10l3 -6" ${ln}/><ellipse rx="12" ry="9" ${st(c, K)}/><path d="M0 -9v18" ${st(undefined, C, 2, true)}/></g><path d="M22 -14L32 -1" ${L(6)}/><circle cx="13" cy="-27" r="14" ${st(W, K, 3.4)}/>`,
  swatches: c => [-46, -23, 0, 23].map((r, i) => `<g transform="translate(0 -4) rotate(${r})">${pg(-9, -46, 18, 46)}<rect x="-6" y="-43" width="12" height="24" ${st([K, 'var(--periwinkle)', W, c][i], K, 1.4)}/></g>`).join('') + `<circle cy="-6" r="2.6" ${st(K)}/>`,
  thermometer: c => `<rect x="-7" y="-54" width="14" height="42" rx="7" ${st(W, K)}/><rect x="-2" y="-36" width="4" height="26" ${st(c)}/><circle cy="-9" r="10" ${st(c, K)}/><path d="M7 -44h6M7 -36h6M7 -28h6" ${L(2)}/>`,
  books: c => `<rect x="-26" y="-12" width="52" height="12" rx="2" ${st(c, K)}/><rect x="-22" y="-24" width="44" height="12" rx="2" ${st(W, K)}/><rect x="-25" y="-36" width="46" height="12" rx="2" ${st(c, K)}/><rect x="-18" y="-47" width="36" height="11" rx="2" ${st(W, K)}/><path d="M8 -47v18l4 -4 4 4v-18" ${st(K)}/>`,
  'type-sample': c => pg(-29, -46, 58, 46) + `<text x="0" y="-12" text-anchor="middle" font-family="Chillax" font-weight="700" font-size="36" ${st(c)}>Aa</text><path d="M-24 -11h48" ${st(undefined, K, 1.6, true)} stroke-dasharray="4 3"/>`,
  screens: c => pg(-32, -34, 44, 29) + `<path d="M-37 -2h54" ${L(4)}/><rect x="-27" y="-29" width="34" height="7" ${st(c)}/><path d="M-26 -15h20" ${L(2)}/><rect x="20" y="-34" width="18" height="34" rx="4" ${st(W, K)}/><rect x="23.5" y="-29" width="11" height="6" ${st(c)}/><path d="M25 -15h8" ${L(2)}/>`,
  knight: c => `<path d="M-17 0h34v-7h-34z" ${st(c, K)}/><path d="M-12 -7q-2 -13 8 -20l-14 3q-5 -6 2 -12l11 -9 3 -7 5 7q14 7 11 38z" ${st(c, K)}/><circle cx="-2" cy="-36" r="2.4" ${st(C)}/>`,
  'rain-cloud': () => `<g transform="translate(0 -14)"><path d="M-22 -8a10 10 0 0 1 2 -19a15 15 0 0 1 28 -5a12 12 0 0 1 12 24z" ${st(W, K)}/><path d="M-12 -2l-3 9M0 -2l-3 9M12 -2l-3 9" ${no(3)}/></g>`,
  proof: c => pg(-23, -46, 46, 46) + `<path d="M-16 -36h30M-16 -27h30M-16 -18h20" ${L(2)}/><path d="M-9 -30q8 7 17 0M-14 -13l5 -7 5 7" ${st('none', c, 3.4)}/><circle cx="12" cy="-10" r="5.5" ${st(K)}/>`,
}

// The lists, in a fixed order, for the character an agent with no `look` gets.
const EYES_FOR_ANYONE = (Object.keys(EYES) as Eyes[]).filter(e => e !== 'none')
const WEARS_LIST = Object.keys(WEARS) as Wears[]
const JUMPER_LIST = Object.keys(JUMPERS) as Jumper[]
const PROP_LIST = Object.keys(PROPS) as Prop[]

// A steady number from the id (FNV-1a), so the same agent always gets the same face.
function idNumber(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

// The parts to draw: the agent's own `look` where office.ts gives one, any part
// it names that the drawing does not know replaced, and a whole look chosen
// from its id where it gives none. So a new agent always arrives finished.
export function lookFor(agent: { id: string; look?: Partial<Look> }): Look {
  const n = idNumber(agent.id)
  const chosen: Look = {
    eyes: EYES_FOR_ANYONE[n % EYES_FOR_ANYONE.length],
    wears: WEARS_LIST[Math.floor(n / 7) % WEARS_LIST.length],
    jumper: JUMPER_LIST[Math.floor(n / 131) % JUMPER_LIST.length],
    prop: PROP_LIST[Math.floor(n / 2713) % PROP_LIST.length],
  }
  const own = agent.look ?? {}
  return {
    eyes: own.eyes && own.eyes in EYES ? own.eyes : chosen.eyes,
    wears: own.wears && own.wears in WEARS ? own.wears : chosen.wears,
    jumper: own.jumper && own.jumper in JUMPERS ? own.jumper : chosen.jumper,
    prop: own.prop && own.prop in PROPS ? own.prop : chosen.prop,
    ...(own.extra ? { extra: own.extra } : {}),
    ...(typeof own.tilt === 'number' ? { tilt: own.tilt } : {}),
  }
}

// A character ready to draw: its parts, its team colour and its id (for the
// one clip path each drawing needs, named so the same agent drawn in two
// places never shares an id). An unknown colour draws in cobalt.
const COLOURS: RoomColour[] = ['cobalt', 'forest', 'teal', 'red', 'periwinkle']
type Who = Look & { c: string; id: string }
function who(agent: { id: string; look?: Partial<Look> }, colour: RoomColour | string): Who {
  const c = `var(--${COLOURS.includes(colour as RoomColour) ? colour : 'cobalt'})`
  return { ...lookFor(agent), c, id: agent.id }
}

function head(o: Who, x: number, y: number, ring = false): string {
  return `<g transform="translate(${x} ${y}) rotate(${o.tilt ?? 0})"><circle r="28" ${ring ? st(o.c, K, 4) : st(o.c)}/><g transform="translate(0 4)" ${st(C)}>${EYES[o.eyes](C)}</g>${WEARS[o.wears](o.c)}</g>`
}

const EXTRAS: Record<Extra, (c: string) => string> = {
  scarf: c => `<path d="M-20 -37q20 12 40 0v9q-20 12 -40 0z" ${st(c, K)}/><path d="M10 -28l5 24h11l-6 -28" ${st(c, K)}/>`,
  stethoscope: () => `<path d="M-13 -38q-3 26 11 26t13 -26M-1 -12v8" ${no(3)}/><circle cx="-1" cy="-2" r="4.5" ${st(W, K)}/>`,
  'hands-in-pockets': () => '', // drawn at the desk, beside the body
}

function body(o: Who, x: number, y: number, w: number, where: string): string {
  const id = `cast-${where}-${o.id}`
  const d = `M${-w} 4v-14a${w} 32 0 0 1 ${2 * w} 0v14z`
  const extra = o.extra ? EXTRAS[o.extra](o.c) : ''
  return `<g transform="translate(${x} ${y})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" ${st(W)}/><g clip-path="url(#${id})">${JUMPERS[o.jumper](o.c)}</g><path d="${d}" ${no()}/>${extra}</g>`
}

const hand = (o: Who, x: number, y: number) => `<circle cx="${x}" cy="${y}" r="7.5" ${st(o.c, K)}/>`
const mug = (c: string) => `<rect x="-8" y="-12" width="17" height="17" rx="2.5" ${st(W, K)}/><path d="M9 -8q8 0 8 5t-8 5" ${no()}/><path d="M-8 -5h17" ${st(undefined, c, 3, true)}/>`

export type DeskState = 'work' | 'away' | 'quiet'

// The agent at its desk. Working, it holds the thing on its desk up; on a
// break, its chair is empty (with its hat on it, where it wears one); quiet,
// it sits with its hands on the desk. `where` names the place it is drawn
// ('desk' or 'card'). The desk's top edge is at y 136.
export function deskSvg(agent: { id: string; look?: Partial<Look> }, colour: RoomColour | string, state: DeskState, where = 'desk'): string {
  const o = who(agent, colour)
  const D = 136
  const x = 66
  const prop = PROPS[o.prop](o.c)
  const pockets = o.extra === 'hands-in-pockets'
  let s = ''
  if (state === 'away') {
    s += `<path d="M${x - 26} ${D}v-46a9 9 0 0 1 9 -9h34a9 9 0 0 1 9 9v46" ${st(W, K)}/><path d="M${x - 10} ${D - 50}v50M${x + 10} ${D - 50}v50" ${L(2)}/>`
    if (o.wears !== 'nothing' && !ON_THE_FACE.includes(o.wears)) s += `<g transform="translate(${x} ${D - 40}) rotate(-9) scale(.85)">${WEARS[o.wears](o.c)}</g>`
  } else {
    s += body(o, x, D + 4, 34, where)
    if (pockets) s += `<path d="M${x - 32} ${D - 22}q-13 14 6 20M${x + 32} ${D - 22}q13 14 -6 20" ${no(3.4)}/>`
    s += `<g class="bobs">${head(o, x, D - 58)}</g>`
  }
  s += `<path d="M13 ${D}h184l11 29h-206z" ${st(W, K, 3)}/>`
  if (state === 'work') {
    const arm = `M${x + 28} ${D - 18}Q${x + 44} ${D - 4} 124 ${D - 28}`
    s += `<g class="lift"><g transform="translate(154 ${D - 14}) rotate(8)">${prop}</g></g>${hand(o, x - 26, D + 5)}<path d="${arm}" ${st('none', K, 12)}/><path d="${arm}" ${st('none', W, 7.5)}/>${hand(o, 126, D - 30)}`
  } else {
    s += `<g transform="translate(154 ${D + 20})">${prop}</g>`
    if (state !== 'away' && !pockets) s += hand(o, x - 26, D + 5) + hand(o, x + 26, D + 5)
  }
  return `<svg viewBox="0 20 210 146" aria-hidden="true" focusable="false">${s}</svg>`
}

// A head alone, for the phone's faces strip on a closed room. A working one
// sits on lime, so its head takes an ink ring and lime never meets red.
export function faceSvg(agent: { id: string; look?: Partial<Look> }, colour: RoomColour | string, ring = false): string {
  return `<svg viewBox="-38 -50 76 80" aria-hidden="true" focusable="false">${head(who(agent, colour), 0, 0, ring)}</svg>`
}

// Standing at the water cooler, a mug in hand when `mug` is true.
export function standSvg(agent: { id: string; look?: Partial<Look> }, colour: RoomColour | string, withMug: boolean): string {
  const o = who(agent, colour)
  const hands = withMug ? `<g transform="translate(36 166)">${mug(o.c)}</g>${hand(o, 27, 166)}${hand(o, -27, 172)}` : hand(o, -27, 172) + hand(o, 27, 172)
  return `<svg viewBox="-56 66 112 170" aria-hidden="true" focusable="false"><path d="M-13 186v48M13 186v48" ${L(9)}/>${body(o, 0, 188, 32, 'stand')}${head(o, 0, 126)}${hands}</svg>`
}

// Sitting on the sofa, or on a floor cushion when `cushion` is true.
export function sitSvg(agent: { id: string; look?: Partial<Look> }, colour: RoomColour | string, withMug: boolean, cushion = false): string {
  const o = who(agent, colour)
  const seat = cushion ? `<rect x="-46" y="132" width="92" height="30" rx="14" ${st('var(--pale-apricot)', K, 2.5)}/>` : ''
  const hands = withMug ? `<g transform="translate(34 118)">${mug(o.c)}</g>${hand(o, 26, 120)}` : hand(o, 27, 126)
  return `<svg viewBox="-56 18 112 172" aria-hidden="true" focusable="false">${seat}${body(o, 0, 138, 32, cushion ? 'cushion' : 'sit')}${head(o, 0, 76)}${hands}${hand(o, -27, 126)}<path d="M-12 134v34M12 134v34" ${L(12)}/><path d="M-12 134v34M12 134v34" ${st(undefined, W, 7, true)}/><ellipse cx="-13" cy="172" rx="9.5" ry="14" ${st(o.c, K)}/><ellipse cx="13" cy="172" rx="9.5" ry="14" ${st(o.c, K)}/></svg>`
}

// ── The breakout space's furniture and the rooms' doors ────────────────────
const plantG = `<g><path d="M0 -40v-46" ${L(4)}/><path d="M0 -60q-34 4 -40 -26q32 -4 40 26zM0 -72q30 2 40 -26q-32 -6 -40 26zM0 -86q-22 -10 -14 -38q24 10 14 38zM0 -52q34 10 46 -6q-22 -18 -46 6z" ${st('var(--forest)', K)}/><path d="M-30 -42h60l-7 42h-46z" ${st(W, K)}/><g transform="translate(0 -20)" ${st(K)}>${EYES.worried(K)}</g></g>`
export const plantSvg = `<svg viewBox="-50 -132 100 134" aria-hidden="true" focusable="false">${plantG}</svg>`

export const coolerSvg = `<svg viewBox="-46 70 92 214" aria-hidden="true" focusable="false"><path d="M-30 74h60v44q0 10 -12 14h-36q-12 -4 -12 -14z" ${st(W, K)}/><path d="M-30 92q15 -8 30 0t30 0v26q0 10 -12 14h-36q-12 -4 -12 -14z" ${st('var(--cobalt)', K)}/><rect x="-40" y="132" width="80" height="150" rx="8" ${st(W, K)}/><circle cx="-12" cy="162" r="4.5" ${st(K)}/><circle cx="12" cy="162" r="4.5" ${st(K)}/><path d="M-9 178h18" ${L(3)}/><rect x="-20" y="204" width="40" height="7" rx="2" ${st(K)}/></svg>`

export const kitchenSvg = `<svg viewBox="0 0 300 284" aria-hidden="true" focusable="false"><rect x="20" y="16" width="120" height="82" rx="3" ${st(C, K)}/><path d="M80 16v82M20 57h120" ${ln}/><g ${ln}><rect x="160" y="30" width="124" height="6" rx="2" ${st(W)}/><rect x="172" y="12" width="14" height="18" ${st('var(--cobalt)')}/><rect x="192" y="12" width="14" height="18" ${st('var(--red)')}/><rect x="212" y="12" width="14" height="18" ${st('var(--teal)')}/><path d="M238 30v-16h30l-4 16z" ${st(W)}/></g><rect x="222" y="122" width="66" height="160" rx="6" ${st(W, K)}/><path d="M222 176h66M234 142v18M234 190v26" ${L(3)}/><rect x="10" y="194" width="204" height="88" rx="3" ${st(W, K)}/><rect x="4" y="184" width="216" height="11" rx="3" ${st('var(--pale-apricot)', K)}/><path d="M78 195v87M146 195v87M58 220v14M92 220v14M160 220v14" ${ln}/><rect x="26" y="134" width="46" height="50" rx="5" ${st(K)}/><rect x="33" y="142" width="32" height="9" rx="2" ${st(C)}/><rect x="40" y="166" width="18" height="15" rx="2" ${st(W)}/><g transform="translate(118 184)"><path d="M-20 0l4 -30h32l4 30z" ${st('var(--cobalt)', K)}/><path d="M-12 -30q12 -16 24 0" ${no(3.4)}/><path d="M18 -20l12 -8" ${L(6)}/></g><g transform="translate(168 179)">${mug('var(--red)')}</g></svg>`

export const doorSvg = `<svg viewBox="0 0 34 44" aria-hidden="true" focusable="false"><path d="M2 44v-42h30v42" ${st(C, K, 2.6)}/><circle cx="25" cy="24" r="2.6" ${st(K)}/></svg>`

export const tableSvg = `<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false"><path d="M75 60v52M50 114h50" ${L(6)}/><ellipse cx="75" cy="52" rx="70" ry="44" ${st(W, K, 3)}/><ellipse cx="75" cy="50" rx="56" ry="33" ${st('none', 'var(--periwinkle)', 3, true)}/><g transform="translate(60 40) rotate(-8)">${pg(0, 0, 26, 20)}<path d="M5 6h16M5 12h11" ${L(1.8)}/></g></svg>`
