import type {
  ApiErrorResponse,
  CreateStudySessionRequest,
  StudySession,
  StudyTopic,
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

export async function registerSession(payload: CreateStudySessionRequest): Promise<StudySession> {
  const response = await fetch(`${API_BASE_URL}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  return (await response.json()) as StudySession
}

export async function listSessions(topic?: StudyTopic): Promise<StudySession[]> {
  const query = topic ? `?topic=${encodeURIComponent(topic)}` : ''
  const response = await fetch(`${API_BASE_URL}/sessions${query}`)

  if (!response.ok) {
    throw await parseError(response)
  }

  return (await response.json()) as StudySession[]
}

export async function getWeeklySummary(referenceDate?: string): Promise<WeeklyStudySummary> {
  const query = referenceDate ? `?referenceDate=${encodeURIComponent(referenceDate)}` : ''
  const response = await fetch(`${API_BASE_URL}/sessions/summary/weekly${query}`)

  if (!response.ok) {
    throw await parseError(response)
  }

  return (await response.json()) as WeeklyStudySummary
}

export async function sendVoiceCommand(audioFile: File | Blob, filename = 'comando.webm'): Promise<Blob> {
  const formData = new FormData()
  formData.append('file', audioFile, audioFile instanceof File ? audioFile.name : filename)

  const response = await fetch(`${API_BASE_URL}/sessions/ai`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  return await response.blob()
}
