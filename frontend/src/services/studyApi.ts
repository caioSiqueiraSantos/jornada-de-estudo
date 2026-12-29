import type {
  ApiErrorResponse,
  CreateStudySessionRequest,
  CreateThemeRequest,
  CreateTopicRequest,
  ReassignStudySessionRequest,
  StudySession,
  StudyTheme,
  StudyTopic,
  StudyTopicItem,
  UpdateThemeRequest,
  WeeklyStudySummary,
} from '../types/study'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '')

async function parseError(response: Response): Promise<Error> {
  try {
    const body = (await response.json()) as ApiErrorResponse
    const details = body.details?.length ? ` (${body.details.join('; ')})` : ''
    return new Error(`${body.message || body.error}${details}`)
  } catch {
    return new Error(`Erro na requisição (HTTP ${response.status}).`)
  }
}

export async function listTopics(): Promise<StudyTopicItem[]> {
  const response = await fetch(`${API_BASE_URL}/topics`)
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudyTopicItem[]
}

export async function createTopic(payload: CreateTopicRequest): Promise<StudyTopicItem> {
  const response = await fetch(`${API_BASE_URL}/topics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudyTopicItem
}

export async function deleteTopic(code: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/topics/${encodeURIComponent(code)}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw await parseError(response)
}

export async function createTheme(topicCode: string, payload: CreateThemeRequest): Promise<StudyTheme> {
  const response = await fetch(`${API_BASE_URL}/topics/${encodeURIComponent(topicCode)}/themes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudyTheme
}

export async function updateTheme(
  topicCode: string,
  themeId: string,
  payload: UpdateThemeRequest
): Promise<StudyTheme> {
  const response = await fetch(
    `${API_BASE_URL}/topics/${encodeURIComponent(topicCode)}/themes/${encodeURIComponent(themeId)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  )
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudyTheme
}

export async function deleteTheme(topicCode: string, themeId: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/topics/${encodeURIComponent(topicCode)}/themes/${encodeURIComponent(themeId)}`,
    { method: 'DELETE' }
  )
  if (!response.ok) throw await parseError(response)
}

export async function registerSession(payload: CreateStudySessionRequest): Promise<StudySession> {
  const response = await fetch(`${API_BASE_URL}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudySession
}

export async function reassignSession(
  sessionId: string,
  payload: ReassignStudySessionRequest
): Promise<StudySession> {
  const response = await fetch(
    `${API_BASE_URL}/sessions/${encodeURIComponent(sessionId)}/classification`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  )
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudySession
}

export async function listSessions(topic?: StudyTopic, themeId?: string): Promise<StudySession[]> {
  const params = new URLSearchParams()
  if (topic) params.set('topic', topic)
  if (themeId) params.set('themeId', themeId)
  const query = params.toString() ? `?${params.toString()}` : ''
  const response = await fetch(`${API_BASE_URL}/sessions${query}`)
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as StudySession[]
}

export async function getWeeklySummary(referenceDate?: string): Promise<WeeklyStudySummary> {
  const query = referenceDate ? `?referenceDate=${encodeURIComponent(referenceDate)}` : ''
  const response = await fetch(`${API_BASE_URL}/sessions/summary/weekly${query}`)
  if (!response.ok) throw await parseError(response)
  return (await response.json()) as WeeklyStudySummary
}

export async function sendVoiceCommand(audioFile: File | Blob, filename = 'comando.webm'): Promise<Blob> {
  const formData = new FormData()
  formData.append('file', audioFile, audioFile instanceof File ? audioFile.name : filename)

  const response = await fetch(`${API_BASE_URL}/sessions/ai`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) throw await parseError(response)
  return await response.blob()
}
