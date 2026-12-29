import {
  getTopicByCode,
  hexToSoftBg,
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from '../types/study'
import {
  computeDailySeries,
  computeStudyStreak,
  formatDateBr,
  formatDuration,
  formatHoursCompact,
  formatShortDate,
  getGreeting,
} from '../utils/studyFormatters'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CompassIcon,
  FlameIcon,
  MicIcon,
  PlusIcon,
  SparklesIcon,
  SwapIcon,
  TagIcon,
} from './Icons'
import { VoiceStudio } from './VoiceStudio'
import { WeeklyGoalRing } from './WeeklyGoalRing'

interface OverviewViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  summary: WeeklyStudySummary | null
  goalHours: number
  isCurrentWeek: boolean
  onPrevWeek: () => void
  onNextWeek: () => void
  onTodayWeek: () => void
  onOpenNewSession: (topic?: string) => void
  onReassignSession: (session: StudySession) => void
  onGoToJournal: (topic?: string, themeId?: string) => void
  onGoToVoice: () => void
  // Voice controls
  isRecording: boolean
  recordingSeconds: number
  audioFile: File | null
  sendingAudio: boolean
  responseAudioUrl: string | null
  onStartRecording: () => void
  onStopRecording: () => void
  onSelectFile: (file: File | null) => void
  onSubmitAudio: (event: React.FormEvent<HTMLFormElement>) => void
}

export function OverviewView({
  topics,
  sessions,
  summary,
  goalHours,
  isCurrentWeek,
  onPrevWeek,
  onNextWeek,
  onTodayWeek,
  onOpenNewSession,
  onReassignSession,
  onGoToJournal,
  onGoToVoice,
  isRecording,
  recordingSeconds,
  audioFile,
  sendingAudio,
  responseAudioUrl,
  onStartRecording,
  onStopRecording,
  onSelectFile,
  onSubmitAudio,
}: OverviewViewProps) {
  const totalMinutes = summary?.totalMinutes ?? 0
  const totalSessions = summary?.totalSessions ?? 0
  const avgMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0
  const streak = computeStudyStreak(sessions)
  const goalMinutes = Math.max(goalHours * 60, 60)
  const remainingMinutes = Math.max(0, goalMinutes - totalMinutes)

  const leastStudiedMeta = summary?.leastStudiedTopic
    ? getTopicByCode(topics, summary.leastStudiedTopic)
    : null

  const distributionEntries = summary
    ? Object.entries(summary.minutesByTopic)
        .filter(([, minutes]) => minutes > 0)
        .map(([code, minutes]) => ({
          topic: getTopicByCode(topics, code),
          minutes,
        }))
        .sort((a, b) => b.minutes - a.minutes)
    : []

  const dailyPoints = summary
    ? computeDailySeries(sessions, summary.weekStart, summary.weekEnd)
    : []
  const maxDayMinutes = Math.max(60, ...dailyPoints.map((p) => p.minutes))

  const recentSessions = [...sessions]
    .sort((a, b) => b.studiedOn.localeCompare(a.studiedOn))
    .slice(0, 5)

  return (
    <div className="view-fade">
      {/* Royal Blue Hero Banner */}
      <section className="hero-banner" aria-label="Boas-vindas e meta semanal">
        <BookOpenIcon className="hero-watermark" strokeWidth={1.1} />

        <div className="hero-content">
          <span className="hero-eyebrow">
            <SparklesIcon width={13} height={13} />
            {isCurrentWeek ? 'Sua semana de estudos' : 'Histórico semanal'}
          </span>
          <h1 className="hero-title">{getGreeting()}, vamos avançar nos estudos?</h1>
          <p className="hero-subtitle">
            {leastStudiedMeta ? (
              <>
                Você dedicou <strong>{formatDuration(totalMinutes)}</strong> nesta semana. Que tal
                reforçar <strong>{leastStudiedMeta.name}</strong> na sua próxima sessão?
              </>
            ) : (
              'Registre suas sessões digitando ou usando o tutor por voz — a IA identifica seu tópico e tema automaticamente.'
            )}
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-white btn-lg" onClick={() => onOpenNewSession()}>
              <PlusIcon width={17} height={17} />
              Registrar sessão
            </button>
            <button type="button" className="btn btn-hero-ghost btn-lg" onClick={onGoToVoice}>
              <MicIcon width={16} height={16} />
              Usar tutor por voz
            </button>
          </div>
        </div>

        <div className="hero-goal-panel">
          <WeeklyGoalRing minutes={totalMinutes} goalHours={goalHours} size={78} strokeWidth={7} />
          <div className="hero-goal-text">
            <span className="hero-goal-label">Meta semanal</span>
            <span className="hero-goal-value tabular">
              {formatHoursCompact(totalMinutes)} / {goalHours}h
            </span>
            <span className="hero-goal-sub tabular">
              {remainingMinutes === 0
                ? 'Meta concluída!'
                : `Faltam ${formatDuration(remainingMinutes)}`}
            </span>
          </div>
        </div>
      </section>

      {/* Week Range & Navigator */}
      <div className="week-bar">
        <div className="week-bar-title">
          <h2>Panorama da semana</h2>
          {summary && (
            <span className="week-range-badge tabular">
              <CalendarIcon width={12} height={12} />
              {formatShortDate(summary.weekStart)} – {formatShortDate(summary.weekEnd)}
            </span>
          )}
        </div>

        <div className="week-switcher" role="group" aria-label="Navegar entre semanas">
          <button
            type="button"
            className="week-nav-btn"
            onClick={onPrevWeek}
            title="Semana anterior"
            aria-label="Semana anterior"
          >
            <ChevronLeftIcon width={15} height={15} />
            Anterior
          </button>
          <button
            type="button"
            className={`week-nav-btn ${isCurrentWeek ? 'current' : ''}`}
            onClick={onTodayWeek}
            disabled={isCurrentWeek}
          >
            Hoje
          </button>
          <button
            type="button"
            className="week-nav-btn"
            onClick={onNextWeek}
            disabled={isCurrentWeek}
            title="Próxima semana"
            aria-label="Próxima semana"
          >
            Próxima
            <ChevronRightIcon width={15} height={15} />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="kpi-grid" aria-label="Indicadores principais">
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Tempo estudado</span>
            <span className="kpi-icon-badge royal">
              <ClockIcon width={17} height={17} />
            </span>
          </div>
          <strong className="kpi-value tabular">{summary ? `${summary.totalHours}h` : '—'}</strong>
          <span className="kpi-meta tabular">
            {summary ? `${summary.totalMinutes} minutos no período` : 'Aguardando API'}
          </span>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Sessões concluídas</span>
            <span className="kpi-icon-badge sky">
              <BookOpenIcon width={17} height={17} />
            </span>
          </div>
          <strong className="kpi-value tabular">{summary ? totalSessions : '—'}</strong>
          <span className="kpi-meta tabular">
            {totalSessions > 0 ? `Média de ${formatDuration(avgMinutes)} por sessão` : 'Nenhuma nesta semana'}
          </span>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Sequência ativa</span>
            <span className="kpi-icon-badge emerald">
              <FlameIcon width={17} height={17} />
            </span>
          </div>
          <strong className="kpi-value tabular">
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </strong>
          <span className="kpi-meta">
            {streak > 0 ? 'Mantendo o ritmo de estudos' : 'Estude hoje para iniciar'}
          </span>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Foco recomendado</span>
            <span className="kpi-icon-badge amber">
              <CompassIcon width={17} height={17} />
            </span>
          </div>
          <strong className="kpi-value text-lg">
            {leastStudiedMeta ? leastStudiedMeta.name : '—'}
          </strong>
          <span className="kpi-meta">
            {leastStudiedMeta ? (
              <button
                type="button"
                className="btn-link"
                onClick={() => onOpenNewSession(leastStudiedMeta.code)}
              >
                Registrar sessão <ArrowRightIcon width={12} height={12} />
              </button>
            ) : (
              'Registre para receber dicas'
            )}
          </span>
        </article>
      </section>

      {/* Main Bento Grid */}
      <div className="bento-grid">
        <div className="bento-col">
          {/* 7-day Rhythm */}
          <section className="card" aria-labelledby="rhythm-title">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-icon">
                  <CalendarIcon width={17} height={17} />
                </span>
                <div>
                  <h3 id="rhythm-title">Ritmo dos 7 dias</h3>
                  <p className="card-subtitle">Minutos estudados por dia no período selecionado</p>
                </div>
              </div>
            </div>

            {dailyPoints.length > 0 ? (
              <div className="rhythm-chart" role="img" aria-label="Gráfico de barras de estudo dos últimos 7 dias">
                {dailyPoints.map((point) => {
                  const pct = point.minutes > 0 ? Math.max(10, Math.round((point.minutes / maxDayMinutes) * 100)) : 0
                  return (
                    <div
                      key={point.date}
                      className={`rhythm-col ${point.isToday ? 'is-today' : ''}`}
                      title={`${formatDateBr(point.date)}: ${formatDuration(point.minutes)} (${point.sessionsCount} ${point.sessionsCount === 1 ? 'sessão' : 'sessões'})`}
                    >
                      <span className={`rhythm-minutes tabular ${point.minutes > 0 ? 'has-value' : ''}`}>
                        {point.minutes > 0 ? `${point.minutes}m` : ''}
                      </span>
                      <div className="rhythm-bar-track">
                        <div className="rhythm-bar" style={{ height: `${pct}%` }} />
                      </div>
                      <div className="rhythm-day-label">
                        <span className="rhythm-weekday">{point.weekday}</span>
                        <span className="rhythm-date tabular">{point.shortDate}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="card-subtitle">Inicie a API para visualizar o gráfico semanal.</p>
            )}
          </section>

          {/* Topic Distribution */}
          <section className="card" aria-labelledby="dist-title">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-icon">
                  <CompassIcon width={17} height={17} />
                </span>
                <div>
                  <h3 id="dist-title">Distribuição por tópico</h3>
                  <p className="card-subtitle">Clique em um tópico para abrir o diário filtrado</p>
                </div>
              </div>
            </div>

            {distributionEntries.length > 0 && totalMinutes > 0 ? (
              <div className="topic-dist-list">
                {distributionEntries.map(({ topic, minutes }) => {
                  const pct = Math.round((minutes / totalMinutes) * 100)
                  return (
                    <button
                      key={topic.code}
                      type="button"
                      className="topic-dist-row"
                      onClick={() => onGoToJournal(topic.code)}
                    >
                      <div className="topic-dist-head">
                        <span className="topic-dist-name">
                          <span className="chip-dot" style={{ backgroundColor: topic.color }} />
                          {topic.name}
                        </span>
                        <span className="topic-dist-stats tabular">
                          <strong>{formatDuration(minutes)}</strong>
                          <span>{pct}%</span>
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: topic.color,
                          }}
                        />
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon-circle">
                  <BookOpenIcon width={22} height={22} />
                </span>
                <strong>Sem tempo registrado nesta semana</strong>
                <span>Adicione sua primeira sessão para visualizar o equilíbrio entre tópicos.</span>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => onOpenNewSession()}
                >
                  <PlusIcon width={14} height={14} /> Registrar agora
                </button>
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="card" aria-labelledby="recent-title">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-icon">
                  <BookOpenIcon width={17} height={17} />
                </span>
                <div>
                  <h3 id="recent-title">Atividade recente</h3>
                  <p className="card-subtitle">Últimas sessões salvas no seu diário</p>
                </div>
              </div>
              {sessions.length > 0 && (
                <button type="button" className="btn-link" onClick={() => onGoToJournal()}>
                  Ver diário completo <ArrowRightIcon width={13} height={13} />
                </button>
              )}
            </div>

            {recentSessions.length > 0 ? (
              <ul className="session-list">
                {recentSessions.map((s) => {
                  const topicMeta = getTopicByCode(topics, s.topic)
                  const isOther = s.topic === OTHER_TOPIC_CODE
                  return (
                    <li key={s.id} className="session-item">
                      <div className="session-item-left">
                        <span
                          className="session-topic-stripe"
                          style={{ backgroundColor: topicMeta.color }}
                          aria-hidden="true"
                        />
                        <div className="session-main">
                          <p className="session-desc">{s.description}</p>
                          <div className="session-subline">
                            <span
                              className="topic-badge"
                              style={{
                                backgroundColor: hexToSoftBg(topicMeta.color),
                                color: topicMeta.color,
                              }}
                            >
                              {topicMeta.name}
                            </span>
                            {s.themeName && (
                              <span className="theme-tag">
                                <TagIcon width={11} height={11} />
                                {s.themeName}
                              </span>
                            )}
                            <span className="session-date tabular">
                              <CalendarIcon width={11} height={11} />
                              {formatDateBr(s.studiedOn)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="session-right-actions">
                        <button
                          type="button"
                          className={`session-action-btn ${isOther ? 'highlight' : ''}`}
                          onClick={() => onReassignSession(s)}
                          title="Remanejar tópico ou tema"
                        >
                          <SwapIcon width={13} height={13} />
                          <span>{isOther ? 'Remanejar?' : 'Mover'}</span>
                        </button>
                        <span className="duration-pill tabular">{formatDuration(s.durationMinutes)}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="empty-state">
                <span className="empty-icon-circle">
                  <BookOpenIcon width={22} height={22} />
                </span>
                <strong>Seu caderno ainda está em branco</strong>
                <span>Use o botão “Registrar sessão” ou grave um comando de voz ao lado.</span>
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky-friendly Voice Studio */}
        <div className="bento-col">
          <VoiceStudio
            variant="compact"
            isRecording={isRecording}
            recordingSeconds={recordingSeconds}
            audioFile={audioFile}
            sendingAudio={sendingAudio}
            responseAudioUrl={responseAudioUrl}
            onStartRecording={onStartRecording}
            onStopRecording={onStopRecording}
            onSelectFile={onSelectFile}
            onSubmitAudio={onSubmitAudio}
          />
        </div>
      </div>
    </div>
  )
}
