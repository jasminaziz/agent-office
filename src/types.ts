// The office config types. src/data/office.ts is the one hand-maintained file;
// src/data/roster.ts is a dated snapshot; live rows are sample data in this
// public copy (sample.ts). Components only ever see the *View types.

// The brand kit's colours a room or a shelf can wear (build-plan.md v20).
export type RoomColour = 'cobalt' | 'forest' | 'teal' | 'red' | 'periwinkle'

export type Room = {
  id: string
  name: string
  colour: RoomColour
  note: string
}

// The parts an agent's character is drawn from (src/components/cast.ts). Each
// list here is every part the drawing knows; a name not in it fails the type
// check, so a typo in office.ts cannot reach the page.
export type Eyes = 'dot' | 'squint' | 'side' | 'down' | 'wide' | 'wink' | 'brows' | 'worried' | 'none'
export type Wears = 'nothing' | 'hard-hat' | 'headset' | 'flat-cap' | 'two-glasses' | 'mask' | 'binoculars' | 'tuft' | 'cap'
  | 'head-torch' | 'glasses' | 'pencil' | 'sun-hat' | 'bobble-hat' | 'loupe' | 'head-mirror' | 'glasses-up' | 'visor' | 'headphones'
export type Jumper = 'bow-tie' | 'check' | 'plain' | 'stripes' | 'spots' | 'solid' | 'zip' | 'braces' | 'zigzag' | 'buttons'
export type Prop = 'site-plan' | 'blocks' | 'quote' | 'telescope' | 'compass' | 'database' | 'phone-and-notes' | 'steps' | 'bell-jar'
  | 'flag' | 'scroll' | 'tabbed-file' | 'two-pages' | 'popcorn' | 'notice' | 'clipboard' | 'keys-and-lens' | 'redacted' | 'typewriter'
  | 'suitcase' | 'bug-and-lens' | 'swatches' | 'thermometer' | 'books' | 'type-sample' | 'screens' | 'knight' | 'rain-cloud' | 'proof'
export type Extra = 'stethoscope' | 'hands-in-pockets' | 'scarf'
export type Look = { eyes: Eyes; wears: Wears; jumper: Jumper; prop: Prop; extra?: Extra; tilt?: number }

export type Proven = 'in-service' | 'proving' | 'not-yet-run'

export type AgentConfig = {
  id: string            // the agent file name, shown small under the name
  name: string          // the plain name
  room: string
  says: string
  busy: string          // the busy line (deck S13), shown in the working bubble
  does: string
  proven: Proven
  note: string
  gate?: string         // the signed gate line (S15)
  gateGroup?: string    // agents sharing a group count as one gate (the four last-look readers, S15)
  cardNote?: string     // a signed line the card carries where there is no gate (S15)
  look?: Look           // the parts its character is drawn from; left out, one is chosen from its id
}

export type Shelf = { id: string; name: string; colour: RoomColour }
export type SkillConfig = { id: string; name?: string; shelf: string; where: 'terminal' | 'account'; does: string }

// Public tasks only. Anything touching money, tax, a client or the job market
// is not listed here, so its timing is never served.
export type ScheduledTask = {
  id: string            // the registry's trigger id
  slug: string
  name: string
  cadence: string       // in words
  cron: string          // as the registry stores it, CRON_TZ prefix included
}

export type Office = {
  owner: string
  title: string
  rooms: Room[]
  agents: AgentConfig[]
  shelves: Shelf[]
  skills: SkillConfig[]
  schedule: ScheduledTask[]
  surfaces: Record<string, string>
}

// A dated snapshot of which agents were installed.
export type RosterEntry = { model: string; modified: string }
export type Roster = {
  generatedAt: string
  agents: Record<string, RosterEntry>
}

// Live rows, in the shape the real database returns them.
export type AgentRow = {
  agent_id: string
  status: string
  last_active: string
  source: string | null
}
export type ScheduleRow = {
  task_id: string
  enabled: boolean
  last_fired_at: string | null
  last_finished_at: string | null
  last_status: string | null
  next_run_at: string | null
  updated_at: string
}

// What the components render.
export type AgentStatus = 'running' | 'idle' | 'error'
export type Source = 'terminal' | 'desktop' | 'bridge' | 'cowork' | 'scheduled' | 'unknown'

export type AgentView = AgentConfig & {
  model: string | null
  installed: boolean
  status: AgentStatus
  source?: Source
  lastActive?: string
}

// The breakout space.
export type Lounge = { cooler: AgentView[]; sofas: AgentView[] }

export type RunResult = 'succeeded' | 'failed' | 'unknown'
export type TaskView = ScheduledTask & {
  lastFired?: string
  lastFinished?: string
  lastStatus?: RunResult
  nextRun: string | null
  stale: boolean
  checkedAt?: string
}

export type LiveState = 'loading' | 'live' | 'sample' | 'unavailable'
