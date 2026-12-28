import { useCallback, useEffect, useState } from 'react'
import { getWeeklySummary, listSessions, registerSession, sendVoiceCommand } from './services/studyApi'
import { STUDY_TOPICS, type StudySession, type StudyTopic, type WeeklyStudySummary } from './types/study'

export default function App() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [summary, setSummary] = useState<WeeklyStudySummary | null>(null)
  const [selectedTopic, setSelectedTopic] = useState<StudyTopic | ''>('')
  const [statusMessage, setStatusMessage] = useState<string>('Carregando dados da API...')
  const [error, setError] = useState<string | null>(null)

  const [topic, setTopic] = useState<StudyTopic>('SPRING_AI')
  const [description, setDescription] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(45)

  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [responseAudioUrl, setResponseAudioUrl] = useState<string | null>(null)
  const [sendingAudio, setSendingAudio] = useState(false)

  const loadData = useCallback(async (filterTopic?: StudyTopic) => {
    setError(null)
    try {
      const [sessionsData, summaryData] = await Promise.all([
        listSessions(filterTopic),
        getWeeklySummary(),
      ])
      setSessions(sessionsData)
      setSummary(summaryData)
      setStatusMessage('Conectado à API.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível conectar à API.')
      setStatusMessage('API indisponível.')
    }
  }, [])

  useEffect(() => {
    void loadData(selectedTopic || undefined)
  }, [loadData, selectedTopic])

  useEffect(() => {
    return () => {
      if (responseAudioUrl) {
        URL.revokeObjectURL(responseAudioUrl)
      }
    }
  }, [responseAudioUrl])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    try {
      await registerSession({ topic, description, durationMinutes })
      setDescription('')
      await loadData(selectedTopic || undefined)
      setStatusMessage('Sessão registrada com sucesso.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar sessão.')
    }
  }

  async function handleVoiceUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!audioFile) return
    setError(null)
    setSendingAudio(true)
    try {
      const wavBlob = await sendVoiceCommand(audioFile)
      if (responseAudioUrl) {
        URL.revokeObjectURL(responseAudioUrl)
      }
      setResponseAudioUrl(URL.createObjectURL(wavBlob))
      await loadData(selectedTopic || undefined)
      setStatusMessage('Comando de voz processado.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar comando de voz.')
    } finally {
      setSendingAudio(false)
    }
  }

  return (
    <main className="container">
      <header className="header">
        <div>
          <h1>Jornada de Estudo</h1>
          <p className="muted">Esqueleto inicial React + Vite conectado à API Spring AI (Gemini).</p>
        </div>
        <span className="status">{statusMessage}</span>
      </header>

      {error && <div className="alert">{error}</div>}

      <section className="card">
        <h2>Resumo semanal</h2>
        {summary ? (
          <div className="grid">
            <div><strong>{summary.totalHours}h</strong><span>Total ({summary.totalMinutes} min)</span></div>
            <div><strong>{summary.totalSessions}</strong><span>Sessões</span></div>
            <div><strong>{summary.leastStudiedTopic ?? '—'}</strong><span>Menos estudado</span></div>
          </div>
        ) : (
          <p className="muted">Suba a API Spring Boot para visualizar os dados.</p>
        )}
      </section>

      <section className="card">
        <h2>Comando de voz (Gemini STT → Tool Calling → TTS)</h2>
        {/* TODO: Substituir/complementar o upload por gravação direta via MediaRecorder */}
        <form onSubmit={handleVoiceUpload} className="row">
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
          />
          <button type="submit" disabled={!audioFile || sendingAudio}>
            {sendingAudio ? 'Processando...' : 'Enviar áudio'}
          </button>
        </form>
        {responseAudioUrl && (
          <div className="audio-player">
            <audio controls src={responseAudioUrl} autoPlay />
          </div>
        )}
      </section>

      <section className="card">
        <h2>Registrar sessão manual</h2>
        <form onSubmit={handleSubmit} className="form">
          <select value={topic} onChange={(e) => setTopic(e.target.value as StudyTopic)}>
            {STUDY_TOPICS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="O que você estudou?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <input
            type="number"
            min={1}
            max={1440}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            required
          />
          <button type="submit">Salvar</button>
        </form>
      </section>

      <section className="card">
        <div className="row space-between">
          <h2>Sessões registradas</h2>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value as StudyTopic | '')}
          >
            <option value="">Todos os tópicos</option>
            {STUDY_TOPICS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        {sessions.length === 0 ? (
          <p className="muted">Nenhuma sessão encontrada.</p>
        ) : (
          <ul className="list">
            {sessions.map((s) => (
              <li key={s.id}>
                <span><strong>{s.topic}</strong> — {s.description}</span>
                <span className="muted">{s.durationMinutes} min · {s.studiedOn}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
