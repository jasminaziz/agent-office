// Time in words, UK style. All three take an ISO string.

export function relativeTime(iso: string, now: Date = new Date()): string {
  const diff = now.getTime() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)
  if (diff < 0) return 'just now'
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (hours < 24) return `${hours} h ago`
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return `on ${formatDate(iso)}`
}

export function untilTime(iso: string, now: Date = new Date()): string {
  const diff = new Date(iso).getTime() - now.getTime()
  const minutes = Math.round(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)
  const clock = new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  if (diff <= 0) return 'now'
  if (minutes < 60) return `in ${minutes} min`
  if (hours < 24) return `in ${hours} h, at ${clock}`
  if (days === 1) return `tomorrow at ${clock}`
  if (days < 7) return `${new Date(iso).toLocaleDateString('en-GB', { weekday: 'long' })} at ${clock}`
  return `on ${formatDate(iso)}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
