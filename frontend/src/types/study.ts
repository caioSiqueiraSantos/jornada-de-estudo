export type StudyTopic = string

export const OTHER_TOPIC_CODE = 'OTHER'

export const TOPIC_COLOR_PALETTE = [
  '#1d4ed8', // Royal Blue
  '#0284c7', // Sky Blue
  '#0d9488', // Teal
  '#16a34a', // Emerald
  '#7c3aed', // Violet
  '#ea580c', // Orange
  '#e11d48', // Rose
  '#d97706', // Amber
  '#475569', // Slate
] as const

export interface StudyTheme {
  id: string
  topicCode: string
  name: string
  description: string
}

export interface StudyTopicItem {
  code: string
  name: string
  description: string
  color: string
  systemDefault: boolean
  themes: StudyTheme[]
}

export interface StudySession {
  id: string
  topic: StudyTopic
  themeId: string | null
  themeName: string | null
  description: string
  durationMinutes: number
  studiedOn: string
}

export interface CreateStudySessionRequest {
  topic: StudyTopic
  themeId?: string | null
  description: string
  durationMinutes: number
  studiedOn?: string
}

export interface ReassignStudySessionRequest {
  topic: StudyTopic
  themeId?: string | null
}

export interface CreateTopicRequest {
  name: string
  description?: string
  color?: string
}

export interface CreateThemeRequest {
  name: string
  description?: string
}

export interface WeeklyStudySummary {
  weekStart: string
  weekEnd: string
  totalMinutes: number
  totalHours: number
  totalSessions: number
  minutesByTopic: Record<string, number>
  leastStudiedTopic: string | null
}

export interface ApiErrorResponse {
  status: number
  error: string
  message: string
  details: string[]
  timestamp: string
}

const KNOWN_MONOGRAMS: Record<string, string> = {
  JAVA: 'Jv',
  SPRING_BOOT: 'SB',
  SPRING_AI: 'AI',
  DATABASE: 'DB',
  ARCHITECTURE: 'AR',
  SECURITY: 'SG',
  DEVOPS: 'DO',
  OTHER: 'OT',
}

export function getTopicByCode(topics: StudyTopicItem[], code: string): StudyTopicItem {
  const found = topics.find((t) => t.code === code)
  if (found) return found
  return {
    code,
    name: code === OTHER_TOPIC_CODE ? 'Outro' : code.replace(/_/g, ' '),
    description: '',
    color: '#64748b',
    systemDefault: code === OTHER_TOPIC_CODE,
    themes: [],
  }
}

export function getTopicMonogram(topic: StudyTopicItem): string {
  if (KNOWN_MONOGRAMS[topic.code]) return KNOWN_MONOGRAMS[topic.code]
  const words = topic.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return topic.name.trim().slice(0, 2).toUpperCase() || 'TP'
}

export function hexToSoftBg(hex: string, alpha = 0.11): string {
  const cleaned = hex.replace('#', '')
  if (cleaned.length !== 6) return `rgba(29, 78, 216, ${alpha})`
  const r = parseInt(cleaned.slice(0, 2), 16)
  const g = parseInt(cleaned.slice(2, 4), 16)
  const b = parseInt(cleaned.slice(4, 6), 16)
  if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(29, 78, 216, ${alpha})`
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
