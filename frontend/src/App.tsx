import { useCallback, useEffect, useRef, useState } from 'react'
import { CreateTopicModal } from './components/CreateTopicModal'
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  HomeIcon,
  JournalIcon,
  LayersIcon,
  MicIcon,
  MoonIcon,
  PlusIcon,
  RefreshIcon,
  SunIcon,
  TargetIcon,
} from './components/Icons'
import { JournalView } from './components/JournalView'
import { BrandLogo, BrandMark } from './components/Logo'
import { OverviewView } from './components/OverviewView'
import { ReassignModal } from './components/ReassignModal'
import { SessionModal } from './components/SessionModal'
import { TopicsView } from './components/TopicsView'
import { VoiceStudio } from './components/VoiceStudio'
import {
  createTheme,
  createTopic,
  deleteTheme,
  deleteTopic,
  getWeeklySummary,
  listSessions,
  listTopics,
  reassignSession,
  registerSession,
  sendVoiceCommand,
} from './services/studyApi'
import {
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTheme,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from './types/study'
import {
  addDaysIso,
  formatHoursCompact,
  formatTodayHeader,
  todayIso,
} from './utils/studyFormatters'

type Theme = 'light' | 'dark'
type ActiveView = 'overview' | 'journal' | 'topics' | 'voice'

const DEFAULT_GOAL_HOURS = 5

const VIEW_TITLES: Record<ActiveView, string> = {
  overview: 'Visão Geral',
  journal: 'Meu Diário',
  topics: 'Tópicos & Temas',
  voice: 'Tutor por Voz',
}

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem('jornada-theme')
  return saved === 'dark' ? 'dark' : 'light'
}

function getInitialGoalHours(): number {
  if (typeof window === 'undefined') return DEFAULT_GOAL_HOURS
  const raw = Number(window.localStorage.getItem('jornada-weekly-goal-hours'))
  if (Number.isFinite(raw) && raw >= 1 && raw <= 80) return Math.round(raw)
  return DEFAULT_GOAL_HOURS
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [activeView, setActiveView] = useState<ActiveView>('overview')
  const [goalHours, setGoalHours] = useState<number>(getInitialGoalHours)
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalDraft, setGoalDraft] = useState(String(goalHours))

  // Data state
  const [topics, setTopics] = useState<StudyTopicItem[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [summary, setSummary] = useState<WeeklyStudySummary | null>(null)
  const [referenceDate, setReferenceDate] = useState<string>(todayIso())
  const [journalTopic, setJournalTopic] = useState<string>('')
  const [journalThemeId, setJournalThemeId] = useState<string>('')
  const [apiStatus, setApiStatus] = useState<'loading' | 'online' | 'offline'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Modals state
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [sessionModalTopic, setSessionModalTopic] = useState<string | undefined>(undefined)
  const [sessionModalThemeId, setSessionModalThemeId] = useState<string | null>(null)
  const [savingSession, setSavingSession] = useState(false)

  const [createTopicOpen, setCreateTopicOpen] = useState(false)
  const [savingTopic, setSavingTopic] = useState(false)

  const [reassignTarget, setReassignTarget] = useState<StudySession | null>(null)
  const [reassigning, setReassigning] = useState(false)

  // Voice state
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [responseAudioUrl, setResponseAudioUrl] = useState<string | null>(null)
  const [sendingAudio, setSendingAudio] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('jornada-theme', theme)
  }, [theme])

  useEffect(() => {
    window.localStorage.setItem('jornada-weekly-goal-hours', String(goalHours))
  }, [goalHours])

  const isCurrentWeek = referenceDate >= todayIso()

  const loadData = useCallback(async (refDate: string) => {
    try {
      const [topicsData, sessionsData, summaryData] = await Promise.all([
        listTopics(),
        listSessions(),
        getWeeklySummary(refDate),
      ])
      setTopics(topicsData)
      setSessions(sessionsData)
      setSummary(summaryData)
      setApiStatus('online')
      setError(null)
    } catch (err) {
      setApiStatus('offline')
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível conectar à API Spring Boot.'
      )
    }
  }, [])

  useEffect(() => {
    void loadData(referenceDate)
  }, [loadData, referenceDate])

  useEffect(() => {
    return () => {
      if (responseAudioUrl) {
        URL.revokeObjectURL(responseAudioUrl)
      }
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current)
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [responseAudioUrl])

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  function openNewSession(topic?: string, themeId: string | null = null) {
    setSessionModalTopic(topic ?? topics[0]?.code ?? OTHER_TOPIC_CODE)
    setSessionModalThemeId(themeId)
    setSessionModalOpen(true)
  }

  function goToJournal(topic?: string, themeId?: string) {
    setJournalTopic(topic ?? '')
    setJournalThemeId(themeId ?? '')
    setActiveView('journal')
  }

  function handleSaveGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = Math.round(Number(goalDraft))
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 80) {
      setGoalHours(parsed)
      setEditingGoal(false)
    }
  }

  async function handleRegisterSession(payload: {
    topic: string
    themeId?: string | null
    description: string
    durationMinutes: number
    studiedOn?: string
  }): Promise<boolean> {
    setError(null)
    setNotice(null)
    setSavingSession(true)
    try {
      await registerSession(payload)
      await loadData(referenceDate)
      setNotice('Sessão de estudo registrada no seu caderno!')
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar sessão.')
      return false
    } finally {
      setSavingSession(false)
    }
  }

  async function handleCreateTopic(payload: {
    name: string
    description?: string
    color: string
  }): Promise<boolean> {
    setError(null)
    setNotice(null)
    setSavingTopic(true)
    try {
      const created = await createTopic(payload)
      await loadData(referenceDate)
      setNotice(`Tópico “${created.name}” criado! Agora você pode adicionar temas dentro dele.`)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tópico.')
      return false
    } finally {
      setSavingTopic(false)
    }
  }

  async function handleDeleteTopic(topicCode: string) {
    setError(null)
    setNotice(null)
    try {
      await deleteTopic(topicCode)
      if (journalTopic === topicCode) {
        setJournalTopic('')
        setJournalThemeId('')
      }
      await loadData(referenceDate)
      setNotice('Tópico removido. Sessões associadas foram movidas para Outro.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover tópico.')
    }
  }

  async function handleCreateTheme(topicCode: string, name: string): Promise<StudyTheme | null> {
    setError(null)
    setNotice(null)
    try {
      const created = await createTheme(topicCode, { name })
      await loadData(referenceDate)
      setNotice(`Tema “${created.name}” adicionado!`)
      return created
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tema.')
      return null
    }
  }

  async function handleDeleteTheme(topicCode: string, themeId: string) {
    setError(null)
    setNotice(null)
    try {
      await deleteTheme(topicCode, themeId)
      if (journalThemeId === themeId) {
        setJournalThemeId('')
      }
      await loadData(referenceDate)
      setNotice('Tema removido com sucesso.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover tema.')
    }
  }

  async function handleReassignSession(
    sessionId: string,
    topicCode: string,
    themeId: string | null
  ): Promise<boolean> {
    setError(null)
    setNotice(null)
    setReassigning(true)
    try {
      await reassignSession(sessionId, { topic: topicCode, themeId })
      await loadData(referenceDate)
      setNotice('Sessão remanejada com sucesso!')
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remanejar sessão.')
      return false
    } finally {
      setReassigning(false)
    }
  }

  async function processVoiceBlob(fileOrBlob: File | Blob, filename?: string) {
    setError(null)
    setNotice(null)
    setSendingAudio(true)
    try {
      const wavBlob = await sendVoiceCommand(fileOrBlob, filename)
      if (responseAudioUrl) {
        URL.revokeObjectURL(responseAudioUrl)
      }
      setResponseAudioUrl(URL.createObjectURL(wavBlob))
      await loadData(referenceDate)
      setNotice('Comando de voz processado com sucesso!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar comando de voz.')
    } finally {
      setSendingAudio(false)
    }
  }

  async function handleVoiceUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!audioFile) return
    await processVoiceBlob(audioFile)
    setAudioFile(null)
  }

  async function startRecording() {
    setError(null)
    setNotice(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Seu navegador não suporta gravação de áudio direta. Envie um arquivo de áudio.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'
      const recorder = new MediaRecorder(stream, { mimeType })
      chunksRef.current = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        stream.getTracks().forEach((track) => track.stop())
        mediaStreamRef.current = null
        if (blob.size > 0) {
          const recordedFile = new File([blob], 'comando-de-voz.webm', { type: blob.type })
          setAudioFile(recordedFile)
          setNotice('Gravação concluída! Clique em “Enviar comando de voz” para processar.')
        }
      }

      mediaRecorderRef.current = recorder
      recorder.start()
      setIsRecording(true)
      setRecordingSeconds(0)
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1)
      }, 1000)
    } catch {
      setError('Permissão do microfone negada ou dispositivo indisponível.')
    }
  }

  function stopRecording() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current = null
    setIsRecording(false)
  }

  const weeklyMinutes = summary?.totalMinutes ?? 0
  const goalPct = Math.min(100, Math.round((weeklyMinutes / Math.max(goalHours * 60, 60)) * 100))

  const navItems: Array<{
    id: ActiveView
    label: string
    shortLabel: string
    icon: React.ReactNode
    badge?: number
  }> = [
    { id: 'overview', label: 'Visão Geral', shortLabel: 'Início', icon: <HomeIcon width={18} height={18} /> },
    {
      id: 'journal',
      label: 'Meu Diário',
      shortLabel: 'Diário',
      icon: <JournalIcon width={18} height={18} />,
      badge: sessions.length > 0 ? sessions.length : undefined,
    },
    {
      id: 'topics',
      label: 'Tópicos & Temas',
      shortLabel: 'Tópicos',
      icon: <LayersIcon width={18} height={18} />,
      badge: topics.length > 0 ? topics.length : undefined,
    },
    { id: 'voice', label: 'Tutor por Voz', shortLabel: 'Voz IA', icon: <MicIcon width={18} height={18} /> },
  ]

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="sidebar-top">
          <BrandLogo />

          <div>
            <div className="nav-section-label">Estudos</div>
            <nav className="sidebar-nav">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  aria-current={activeView === item.id ? 'page' : undefined}
                  onClick={() => setActiveView(item.id)}
                >
                  <span className="nav-item-left">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="goal-card">
            <div className="goal-card-header">
              <span className="goal-card-title">
                <TargetIcon width={14} height={14} />
                Meta semanal
              </span>
              <button
                type="button"
                className="goal-edit-btn"
                onClick={() => {
                  setGoalDraft(String(goalHours))
                  setEditingGoal((prev) => !prev)
                }}
              >
                {editingGoal ? 'Fechar' : 'Ajustar'}
              </button>
            </div>

            {editingGoal ? (
              <form onSubmit={handleSaveGoal} className="goal-editor">
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  aria-label="Meta semanal em horas"
                />
                <span className="goal-editor-label">h/sem</span>
                <button type="submit" className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }}>
                  OK
                </button>
              </form>
            ) : (
              <>
                <div className="goal-numbers tabular">
                  <span>
                    <strong>{formatHoursCompact(weeklyMinutes)}</strong> de {goalHours}h
                  </span>
                  <span>{goalPct}%</span>
                </div>
                <div className="goal-track">
                  <div className="goal-fill" style={{ width: `${goalPct}%` }} />
                </div>
              </>
            )}
          </div>

          <div className="sidebar-footer-row">
            <span className={`status-pill ${apiStatus}`}>
              <span className="status-dot" />
              {apiStatus === 'online'
                ? 'API conectada'
                : apiStatus === 'offline'
                  ? 'API offline'
                  : 'Conectando...'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="topbar-mobile-brand">
              <BrandMark className="brand-mark" />
              <span className="brand-name">Jornada</span>
            </div>

            <div className="topbar-title-block">
              <h1 className="topbar-page-title">{VIEW_TITLES[activeView]}</h1>
              <span className="topbar-date">{formatTodayHeader()}</span>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="icon-circle-btn"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Ativar modo noturno' : 'Ativar modo claro'}
                title={theme === 'light' ? 'Mudar para modo noturno' : 'Mudar para modo claro'}
              >
                {theme === 'light' ? <MoonIcon width={17} height={17} /> : <SunIcon width={17} height={17} />}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openNewSession()}
              >
                <PlusIcon width={16} height={16} />
                <span className="btn-label-hide-sm">Registrar estudo</span>
              </button>
            </div>
          </div>
        </header>

        <main className="page-content">
          {error && (
            <div className={`banner ${apiStatus === 'offline' ? 'warning' : 'error'}`} role="alert">
              <div className="banner-content">
                <AlertCircleIcon width={17} height={17} />
                <span>
                  {apiStatus === 'offline'
                    ? 'Não foi possível conectar ao backend Spring Boot em http://localhost:8080.'
                    : error}
                </span>
              </div>
              <div className="banner-actions">
                {apiStatus === 'offline' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => void loadData(referenceDate)}
                  >
                    <RefreshIcon width={13} height={13} />
                    Tentar novamente
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setError(null)}
                  aria-label="Fechar aviso"
                >
                  <CloseIcon width={15} height={15} />
                </button>
              </div>
            </div>
          )}

          {notice && (
            <div className="banner success" role="status">
              <div className="banner-content">
                <CheckCircleIcon width={17} height={17} />
                <span>{notice}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setNotice(null)}
                aria-label="Fechar notificação"
              >
                <CloseIcon width={15} height={15} />
              </button>
            </div>
          )}

          {activeView === 'overview' && (
            <OverviewView
              topics={topics}
              sessions={sessions}
              summary={summary}
              goalHours={goalHours}
              isCurrentWeek={isCurrentWeek}
              onPrevWeek={() => setReferenceDate((d) => addDaysIso(d, -7))}
              onNextWeek={() => {
                const next = addDaysIso(referenceDate, 7)
                const today = todayIso()
                setReferenceDate(next > today ? today : next)
              }}
              onTodayWeek={() => setReferenceDate(todayIso())}
              onOpenNewSession={(t) => openNewSession(t)}
              onReassignSession={setReassignTarget}
              onGoToJournal={goToJournal}
              onGoToVoice={() => setActiveView('voice')}
              isRecording={isRecording}
              recordingSeconds={recordingSeconds}
              audioFile={audioFile}
              sendingAudio={sendingAudio}
              responseAudioUrl={responseAudioUrl}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onSelectFile={setAudioFile}
              onSubmitAudio={handleVoiceUpload}
            />
          )}

          {activeView === 'journal' && (
            <JournalView
              topics={topics}
              sessions={sessions}
              selectedTopic={journalTopic}
              selectedThemeId={journalThemeId}
              onSelectTopic={setJournalTopic}
              onSelectThemeId={setJournalThemeId}
              onOpenNewSession={openNewSession}
              onReassignSession={setReassignTarget}
            />
          )}

          {activeView === 'topics' && (
            <TopicsView
              topics={topics}
              sessions={sessions}
              summary={summary}
              onFilterJournal={goToJournal}
              onOpenNewSession={(t) => openNewSession(t)}
              onOpenCreateTopic={() => setCreateTopicOpen(true)}
              onDeleteTopic={handleDeleteTopic}
              onCreateTheme={handleCreateTheme}
              onDeleteTheme={handleDeleteTheme}
            />
          )}

          {activeView === 'voice' && (
            <VoiceStudio
              variant="full"
              isRecording={isRecording}
              recordingSeconds={recordingSeconds}
              audioFile={audioFile}
              sendingAudio={sendingAudio}
              responseAudioUrl={responseAudioUrl}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onSelectFile={setAudioFile}
              onSubmitAudio={handleVoiceUpload}
            />
          )}
        </main>

        <footer className="footer">
          <span>Jornada de Estudo · Seu caderno inteligente de estudos</span>
          <span>Spring Boot · Spring AI (Gemini) · React</span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Navegação mobile">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${activeView === item.id ? 'active' : ''}`}
            aria-current={activeView === item.id ? 'page' : undefined}
            onClick={() => setActiveView(item.id)}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* Modals */}
      <SessionModal
        open={sessionModalOpen}
        topics={topics}
        initialTopic={sessionModalTopic}
        initialThemeId={sessionModalThemeId}
        saving={savingSession}
        onClose={() => setSessionModalOpen(false)}
        onCreateTheme={handleCreateTheme}
        onSubmit={handleRegisterSession}
      />

      <CreateTopicModal
        open={createTopicOpen}
        saving={savingTopic}
        onClose={() => setCreateTopicOpen(false)}
        onSubmit={handleCreateTopic}
      />

      <ReassignModal
        session={reassignTarget}
        topics={topics}
        saving={reassigning}
        onClose={() => setReassignTarget(null)}
        onCreateTheme={handleCreateTheme}
        onSubmit={handleReassignSession}
      />
    </div>
  )
}
