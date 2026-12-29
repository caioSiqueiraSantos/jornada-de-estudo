import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarView } from './components/CalendarView'
import { CreateTopicModal } from './components/CreateTopicModal'
import { EditThemeModal } from './components/EditThemeModal'
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  CloseIcon,
  FeatherIcon,
  HomeIcon,
  JournalIcon,
  LayersIcon,
  MicIcon,
  MoonIcon,
  RefreshIcon,
  SunIcon,
} from './components/Icons'
import { JournalView } from './components/JournalView'
import { BrandLogo } from './components/Logo'
import { OverviewView } from './components/OverviewView'
import { PlanReadingModal } from './components/PlanReadingModal'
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
  updateTheme,
} from './services/studyApi'
import {
  OTHER_TOPIC_CODE,
  type PlannedReading,
  type StudySession,
  type StudyTheme,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from './types/study'
import { addDaysIso, todayIso } from './utils/studyFormatters'

type Theme = 'light' | 'dark'
type ActiveView = 'overview' | 'journal' | 'calendar' | 'topics' | 'voice'

const DEFAULT_GOAL_HOURS = 5
const PLANNED_STORAGE_KEY = 'jornada-planned-readings'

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

function getInitialPlannedReadings(): PlannedReading[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PLANNED_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as PlannedReading[]) : []
  } catch {
    return []
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [activeView, setActiveView] = useState<ActiveView>('overview')
  const [goalHours, setGoalHours] = useState<number>(getInitialGoalHours)
  const [plannedReadings, setPlannedReadings] = useState<PlannedReading[]>(getInitialPlannedReadings)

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
  const [sessionModalDate, setSessionModalDate] = useState<string | undefined>(undefined)
  const [sessionModalDescription, setSessionModalDescription] = useState<string>('')
  const [sessionModalDuration, setSessionModalDuration] = useState<number>(45)
  const [completingPlanId, setCompletingPlanId] = useState<string | null>(null)
  const [savingSession, setSavingSession] = useState(false)

  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<PlannedReading | null>(null)
  const [planDefaultTopic, setPlanDefaultTopic] = useState<string | undefined>(undefined)
  const [planDefaultDate, setPlanDefaultDate] = useState<string | undefined>(undefined)

  const [createTopicOpen, setCreateTopicOpen] = useState(false)
  const [savingTopic, setSavingTopic] = useState(false)

  const [editingTheme, setEditingTheme] = useState<StudyTheme | null>(null)
  const [savingTheme, setSavingTheme] = useState(false)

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

  useEffect(() => {
    window.localStorage.setItem(PLANNED_STORAGE_KEY, JSON.stringify(plannedReadings))
  }, [plannedReadings])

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

  function openNewSession(
    topic?: string,
    themeId: string | null = null,
    dateIso?: string,
    description = '',
    duration = 45,
    fromPlanId: string | null = null
  ) {
    setSessionModalTopic(topic ?? topics[0]?.code ?? OTHER_TOPIC_CODE)
    setSessionModalThemeId(themeId)
    setSessionModalDate(dateIso)
    setSessionModalDescription(description)
    setSessionModalDuration(duration)
    setCompletingPlanId(fromPlanId)
    setSessionModalOpen(true)
  }

  function handleOpenPlanModal(
    editing: PlannedReading | null = null,
    defaultTopic?: string,
    defaultDate?: string
  ) {
    setEditingPlan(editing)
    setPlanDefaultTopic(defaultTopic)
    setPlanDefaultDate(defaultDate)
    setPlanModalOpen(true)
  }

  function handleSavePlan(plan: Omit<PlannedReading, 'id'>, existingId?: string) {
    if (existingId) {
      setPlannedReadings((prev) =>
        prev.map((item) => (item.id === existingId ? { ...plan, id: existingId } : item))
      )
      setNotice('Leitura planejada atualizada.')
    } else {
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `plan-${Date.now()}`
      setPlannedReadings((prev) => [...prev, { ...plan, id }])
      setNotice('Leitura adicionada ao seu plano.')
    }
  }

  function handleDeletePlan(planId: string) {
    setPlannedReadings((prev) => prev.filter((item) => item.id !== planId))
    setNotice('Item removido do plano de leitura.')
  }

  function handleCompletePlan(plan: PlannedReading) {
    const today = todayIso()
    const targetDate = plan.plannedDate <= today ? plan.plannedDate : today
    openNewSession(
      plan.topic,
      plan.themeId,
      targetDate,
      plan.title,
      plan.durationMinutes,
      plan.id
    )
  }

  function goToJournal(topic?: string, themeId?: string) {
    setJournalTopic(topic ?? '')
    setJournalThemeId(themeId ?? '')
    setActiveView('journal')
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
      if (completingPlanId) {
        setPlannedReadings((prev) => prev.filter((item) => item.id !== completingPlanId))
        setCompletingPlanId(null)
      }
      await loadData(referenceDate)
      setNotice('Anotação salva no seu diário de estudo.')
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
      setNotice(`Volume “${created.name}” adicionado à sua estante.`)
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
      setNotice('Tópico removido. Entradas associadas foram movidas para Outro.')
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
      setNotice(`Tema “${created.name}” adicionado.`)
      return created
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tema.')
      return null
    }
  }

  async function handleUpdateTheme(
    currentTopicCode: string,
    themeId: string,
    payload: { name: string; description: string; targetTopicCode: string }
  ): Promise<boolean> {
    setError(null)
    setNotice(null)
    setSavingTheme(true)
    try {
      const updated = await updateTheme(currentTopicCode, themeId, payload)
      await loadData(referenceDate)
      setNotice(`Tema “${updated.name}” atualizado.`)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar tema.')
      return false
    } finally {
      setSavingTheme(false)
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
      setNotice('Tema removido.')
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
      setNotice('Entrada remanejada com sucesso.')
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
      setNotice('Nota de voz processada e adicionada na data correspondente.')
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
          setNotice('Gravação concluída. Clique em “Registrar áudio no caderno”.')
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

  const navItems: Array<{
    id: ActiveView
    label: string
    shortLabel: string
    icon: React.ReactNode
    count?: number
  }> = [
    { id: 'overview', label: 'Mesa de Estudo', shortLabel: 'Mesa', icon: <HomeIcon width={17} height={17} /> },
    {
      id: 'journal',
      label: 'Diário',
      shortLabel: 'Diário',
      icon: <JournalIcon width={17} height={17} />,
      count: sessions.length > 0 ? sessions.length : undefined,
    },
    { id: 'calendar', label: 'Calendário', shortLabel: 'Agenda', icon: <CalendarIcon width={17} height={17} /> },
    {
      id: 'topics',
      label: 'Estante',
      shortLabel: 'Estante',
      icon: <LayersIcon width={17} height={17} />,
      count: topics.length > 0 ? topics.length : undefined,
    },
    { id: 'voice', label: 'Ditado', shortLabel: 'Ditado', icon: <MicIcon width={17} height={17} /> },
  ]

  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="masthead-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveView('overview')}
            aria-label="Voltar para a Mesa de Estudo"
          >
            <BrandLogo />
          </button>

          <nav className="top-nav" aria-label="Navegação principal">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`top-nav-btn ${activeView === item.id ? 'active' : ''}`}
                aria-current={activeView === item.id ? 'page' : undefined}
                onClick={() => setActiveView(item.id)}
              >
                <span>{item.label}</span>
                {item.count !== undefined && <span className="nav-count">{item.count}</span>}
              </button>
            ))}
          </nav>

          <div className="masthead-actions">
            <span className={`status-dot-wrap ${apiStatus}`} title="Estado da API Spring Boot">
              <span className="status-dot" />
              {apiStatus === 'online' ? 'online' : apiStatus === 'offline' ? 'offline' : '...'}
            </span>

            <button
              type="button"
              className="lamp-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Ativar modo noturno' : 'Ativar modo diurno'}
              title={theme === 'light' ? 'Leitura noturna' : 'Leitura diurna'}
            >
              {theme === 'light' ? <MoonIcon width={16} height={16} /> : <SunIcon width={16} height={16} />}
            </button>

            <button type="button" className="btn btn-primary" onClick={() => openNewSession()}>
              <FeatherIcon width={15} height={15} />
              <span className="btn-label-sm">Anotar estudo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-content">
        {error && (
          <div className={`notice-bar ${apiStatus === 'offline' ? 'warning' : 'error'}`} role="alert">
            <div className="notice-content">
              <AlertCircleIcon width={16} height={16} />
              <span>
                {apiStatus === 'offline'
                  ? 'O backend Spring Boot parece estar offline em http://localhost:8080.'
                  : error}
              </span>
            </div>
            <div className="notice-actions">
              {apiStatus === 'offline' && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => void loadData(referenceDate)}
                >
                  <RefreshIcon width={13} height={13} />
                  Reconectar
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
          <div className="notice-bar" role="status">
            <div className="notice-content">
              <CheckCircleIcon width={16} height={16} />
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
            plannedReadings={plannedReadings}
            isCurrentWeek={isCurrentWeek}
            onSaveGoal={setGoalHours}
            onPrevWeek={() => setReferenceDate((d) => addDaysIso(d, -7))}
            onNextWeek={() => {
              const next = addDaysIso(referenceDate, 7)
              const today = todayIso()
              setReferenceDate(next > today ? today : next)
            }}
            onTodayWeek={() => setReferenceDate(todayIso())}
            onOpenNewSession={(t) => openNewSession(t)}
            onCompletePlan={handleCompletePlan}
            onOpenPlanModal={(editing, defaultTopic) => handleOpenPlanModal(editing ?? null, defaultTopic)}
            onDeletePlan={handleDeletePlan}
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
            onOpenNewSession={(t, th) => openNewSession(t, th)}
            onReassignSession={setReassignTarget}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarView
            topics={topics}
            sessions={sessions}
            plannedReadings={plannedReadings}
            onOpenNewSession={(t, th, d) => openNewSession(t, th, d)}
            onOpenPlanModal={handleOpenPlanModal}
            onCompletePlan={handleCompletePlan}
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
            onEditTheme={setEditingTheme}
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

      <footer className="site-footer">
        <span>Jornada de Estudo — caderno de leituras, tópicos e notas por voz.</span>
        <span className="site-footer-mono">SPRING BOOT · SPRING AI · REACT</span>
      </footer>

      <nav className="mobile-bar" aria-label="Navegação mobile">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-bar-btn ${activeView === item.id ? 'active' : ''}`}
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
        initialDate={sessionModalDate}
        initialDescription={sessionModalDescription}
        initialDuration={sessionModalDuration}
        saving={savingSession}
        onClose={() => {
          setSessionModalOpen(false)
          setCompletingPlanId(null)
        }}
        onCreateTheme={handleCreateTheme}
        onSubmit={handleRegisterSession}
      />

      <PlanReadingModal
        open={planModalOpen}
        topics={topics}
        editing={editingPlan}
        defaultTopic={planDefaultTopic}
        defaultDate={planDefaultDate}
        onClose={() => setPlanModalOpen(false)}
        onSave={handleSavePlan}
      />

      <CreateTopicModal
        open={createTopicOpen}
        saving={savingTopic}
        onClose={() => setCreateTopicOpen(false)}
        onSubmit={handleCreateTopic}
      />

      <EditThemeModal
        theme={editingTheme}
        topics={topics}
        saving={savingTheme}
        onClose={() => setEditingTheme(null)}
        onViewInJournal={goToJournal}
        onDelete={handleDeleteTheme}
        onSubmit={handleUpdateTheme}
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
