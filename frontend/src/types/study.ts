export const STUDY_TOPICS = [
  'JAVA',
  'SPRING_BOOT',
  'SPRING_AI',
  'DATABASE',
  'ARCHITECTURE',
  'SECURITY',
  'DEVOPS',
  'OTHER',
] as const

export type StudyTopic = (typeof STUDY_TOPICS)[number]

export interface StudySession {
  id: string
  topic: StudyTopic
  description: string
  durationMinutes: number
  studiedOn: string
}

export interface CreateStudySessionRequest {
  topic: StudyTopic
  description: string
  durationMinutes: number
  studiedOn?: string
}

export interface WeeklyStudySummary {
  weekStart: string
  weekEnd: string
  totalMinutes: number
  totalHours: number
  totalSessions: number
  minutesByTopic: Partial<Record<StudyTopic, number>>
  leastStudiedTopic: StudyTopic | null
}

export interface ApiErrorResponse {
  status: number
  error: string
  message: string
  details: string[]
  timestamp: string
}
