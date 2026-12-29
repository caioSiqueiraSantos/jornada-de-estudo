import type { StudySession } from '../types/study'

export function todayIso(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDaysIso(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

export function formatDateBr(isoDate: string): string {
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  return `${parts[2]}/${parts[1]}`
}

export function formatFullDateLabel(isoDate: string): string {
  const today = todayIso()
  const yesterday = addDaysIso(today, -1)
  const date = parseIsoDate(isoDate)
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)

  const capitalized = formatted.charAt(0).toUpperCase() + formatted.slice(1)
  if (isoDate === today) return `Hoje · ${formatShortDate(isoDate)}`
  if (isoDate === yesterday) return `Ontem · ${formatShortDate(isoDate)}`
  return capitalized
}

export function formatWeekdayShort(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  const label = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date)
  return label.replace('.', '').slice(0, 3)
}

export function formatTodayHeader(): string {
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0 min'
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export function formatHoursCompact(minutes: number): string {
  const hours = minutes / 60
  if (hours === 0) return '0h'
  if (Number.isInteger(hours)) return `${hours}h`
  return `${hours.toFixed(1).replace('.', ',')}h`
}

export function formatRecordingTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function computeStudyStreak(sessions: StudySession[]): number {
  if (sessions.length === 0) return 0
  const daysSet = new Set(sessions.map((s) => s.studiedOn))
  const today = todayIso()
  const yesterday = addDaysIso(today, -1)

  let cursor: string | null = null
  if (daysSet.has(today)) {
    cursor = today
  } else if (daysSet.has(yesterday)) {
    cursor = yesterday
  } else {
    return 0
  }

  let streak = 0
  while (cursor && daysSet.has(cursor)) {
    streak += 1
    cursor = addDaysIso(cursor, -1)
  }
  return streak
}

export interface DailySeriesPoint {
  date: string
  weekday: string
  shortDate: string
  minutes: number
  sessionsCount: number
  isToday: boolean
}

export function computeDailySeries(
  sessions: StudySession[],
  weekStart: string,
  weekEnd: string
): DailySeriesPoint[] {
  const today = todayIso()
  const byDate = new Map<string, { minutes: number; count: number }>()

  for (const s of sessions) {
    const prev = byDate.get(s.studiedOn) ?? { minutes: 0, count: 0 }
    byDate.set(s.studiedOn, {
      minutes: prev.minutes + s.durationMinutes,
      count: prev.count + 1,
    })
  }

  const points: DailySeriesPoint[] = []
  let cursor = weekStart
  let guard = 0
  while (cursor <= weekEnd && guard < 14) {
    const entry = byDate.get(cursor) ?? { minutes: 0, count: 0 }
    points.push({
      date: cursor,
      weekday: formatWeekdayShort(cursor),
      shortDate: formatShortDate(cursor),
      minutes: entry.minutes,
      sessionsCount: entry.count,
      isToday: cursor === today,
    })
    cursor = addDaysIso(cursor, 1)
    guard += 1
  }
  return points
}
