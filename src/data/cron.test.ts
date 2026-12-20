import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextRun, parseCron } from './cron.ts'

test('weekdays at 08:00 UTC from a Friday evening lands on Monday', () => {
  const from = new Date('2026-11-06T18:00:00Z') // Friday
  assert.equal(nextRun('0 8 * * 1-5', from)?.toISOString(), '2026-11-09T08:00:00.000Z')
})

test('CRON_TZ London 09:41 on the 2nd, in winter equals UTC', () => {
  const from = new Date('2026-11-02T10:00:00Z')
  assert.equal(nextRun('CRON_TZ=Europe/London 41 9 2 * *', from)?.toISOString(), '2026-12-02T09:41:00.000Z')
})

test('CRON_TZ London in summer is one hour earlier in UTC', () => {
  const from = new Date('2027-06-01T00:00:00Z')
  assert.equal(nextRun('CRON_TZ=Europe/London 35 7 2 * *', from)?.toISOString(), '2027-06-02T06:35:00.000Z')
})

test('day range 8-14 picks the first day in range', () => {
  const from = new Date('2026-11-02T10:00:00Z')
  assert.equal(nextRun('CRON_TZ=Europe/London 28 9 8-14 * *', from)?.toISOString(), '2026-11-08T09:28:00.000Z')
})

test('month list', () => {
  const from = new Date('2026-11-02T10:00:00Z')
  assert.equal(nextRun('CRON_TZ=Europe/London 47 8 1 1,7,10 *', from)?.toISOString(), '2027-01-01T08:47:00.000Z')
})

test('a run due this very minute is not returned; the next one is', () => {
  const from = new Date('2026-11-03T08:00:00Z')
  assert.equal(nextRun('0 8 * * 1-5', from)?.toISOString(), '2026-11-04T08:00:00.000Z')
})

test('parseCron rejects six fields and bad ranges', () => {
  assert.equal(parseCron('* * * * * *'), null)
  assert.equal(parseCron('0 25 * * *'), null)
  assert.equal(parseCron('0 8 * * 1-9'), null)
})
