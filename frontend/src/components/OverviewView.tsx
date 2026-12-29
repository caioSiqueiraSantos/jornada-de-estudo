import { useState } from 'react'
import {
  getTopicByCode,
  OTHER_TOPIC_CODE,
  type PlannedReading,
  type StudySession,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from '../types/study'
import {
  computeDailySeries,
  computeStudyStreak,
  formatDuration,
  formatHoursCompact,
  formatShortDate,
  formatTodayHeader,
  getGreeting,
  todayIso,
} from '../utils/studyFormatters'
import {
  ArrowRightIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FeatherIcon,
  MicIcon,
  PencilIcon,
  PlusIcon,
  SwapIcon,
  TrashIcon,
} from './Icons'
import { VoiceStudio } from './VoiceStudio'

const GOAL_PRESETS = [3, 5, 8, 10, 15] as const

interface OverviewViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  summary: WeeklyStudySummary | null
  goalHours: number
  plannedReadings: PlannedReading[]
  isCurrentWeek: boolean
  onSaveGoal: (hours: number) => void
  onPrevWeek: () => void
  onNextWeek: () => void
  onTodayWeek: () => void
  onOpenNewSession: (topic?: string) => void
  onCompletePlan: (plan: PlannedReading) => void
  onOpenPlanModal: (editing?: PlannedReading | null, defaultTopic?: string) => void
  onDeletePlan: (planId: string) => void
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
  plannedReadings,
  isCurrentWeek,
  onSaveGoal,
  onPrevWeek,
  onNextWeek,
  onTodayWeek,
  onOpenNewSession,
  onCompletePlan,
  onOpenPlanModal,
  onDeletePlan,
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
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalDraft, setGoalDraft] = useState(String(goalHours))

  const today = todayIso()
  const totalMinutes = summary?.totalMinutes ?? 0
  const totalSessions = summary?.totalSessions ?? 0
  const avgMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0
  const streak = computeStudyStreak(sessions)
  const goalMinutes = Math.max(goalHours * 60, 60)
  const goalPct = Math.min(100, Math.round((totalMinutes / goalMinutes) * 100))
  const remainingMinutes = Math.max(0, goalMinutes - totalMinutes)

  const sortedPlans = [...plannedReadings].sort((a, b) =>
    a.plannedDate.localeCompare(b.plannedDate)
  )
  const nextPlan = sortedPlans[0] ?? null
  const nextPlanTopic = nextPlan ? getTopicByCode(topics, nextPlan.topic) : null
  const nextPlanTheme =
    nextPlan && nextPlan.themeId && nextPlanTopic
      ? nextPlanTopic.themes.find((t) => t.id === nextPlan.themeId) ?? null
      : null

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
    .slice(0, 6)

  function handleGoalSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = Math.round(Number(goalDraft))
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 80) {
      onSaveGoal(parsed)
      setEditingGoal(false)
    }
  }

  return (
    <div className="view-fade">
      {/* Editorial Opening Masthead */}
      <section className="desk-hero" aria-label="Mesa de estudos">
        <div className="desk-hero-copy">
          <span className="desk-kicker">{formatTodayHeader()}</span>
          <h1 className="desk-headline">
            {getGreeting()} — pronto para a <em>próxima página</em>?
          </h1>
          <p className="desk-lead">
            {nextPlan && nextPlanTopic ? (
              <>
                Sua próxima leitura planejada é <strong>{nextPlan.title}</strong> ({nextPlanTopic.name}
                {nextPlan.plannedDate === today ? ', hoje' : `, ${formatShortDate(nextPlan.plannedDate)}`}).
              </>
            ) : leastStudiedMeta ? (
              <>
                Nesta semana você dedicou <strong>{formatDuration(totalMinutes)}</strong> aos
                estudos. Seu caderno sugere retomar <strong>{leastStudiedMeta.name}</strong> na
                próxima leitura.
              </>
            ) : (
              'Um espaço calmo para anotar suas leituras, planejar próximos estudos e ditar resumos por voz.'
            )}
          </p>
          <div className="desk-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onOpenNewSession()}>
              <FeatherIcon width={16} height={16} />
              Anotar estudo
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={onGoToVoice}>
              <MicIcon width={16} height={16} />
              Ditar por voz
            </button>
          </div>
        </div>

        <div className="desk-art" aria-hidden="true">
          <img
            src="/images/hero-reading.jpg"
            alt="Livro aberto com marcador terracota, caneta-tinteiro e café"
          />
        </div>
      </section>

      {/* Featured Weekly Goal Banner — Prominent & Clearly Editable */}
      <section className="goal-feature" aria-labelledby="goal-feature-title">
        <div className="goal-feature-top">
          <div className="goal-feature-info">
            <span className="dictation-kicker">Compromisso da semana</span>
            <div className="goal-feature-headline">
              <h2 id="goal-feature-title" className="goal-feature-value tabular">
                {formatHoursCompact(totalMinutes)} <span>de {goalHours}h</span>
              </h2>
              <span className="goal-feature-pct tabular">{goalPct}% concluído</span>
            </div>
            <p className="goal-feature-note">
              {remainingMinutes === 0
                ? 'Meta semanal alcançada! Você pode ampliá-la quando quiser.'
                : `Faltam ${formatDuration(remainingMinutes)} para cumprir sua meta nesta semana.`}
            </p>
          </div>

          <button
            type="button"
            className={`btn ${editingGoal ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setGoalDraft(String(goalHours))
              setEditingGoal((prev) => !prev)
            }}
          >
            <PencilIcon width={14} height={14} />
            {editingGoal ? 'Fechar edição' : 'Editar meta'}
          </button>
        </div>

        <div
          className="goal-feature-track"
          role="progressbar"
          aria-valuenow={goalPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progresso da meta semanal: ${goalPct}%`}
        >
          <div className="goal-feature-fill" style={{ width: `${goalPct}%` }} />
        </div>

        {editingGoal && (
          <form onSubmit={handleGoalSubmit} className="goal-feature-editor">
            <div className="goal-presets-wrap">
              <span className="goal-editor-label">Atalhos:</span>
              {GOAL_PRESETS.map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`preset-btn ${Number(goalDraft) === h ? 'active' : ''}`}
                  onClick={() => {
                    setGoalDraft(String(h))
                    onSaveGoal(h)
                  }}
                >
                  {h}h
                </button>
              ))}
            </div>

            <div className="goal-custom-wrap">
              <label htmlFor="weekly-goal-input" className="goal-editor-label">
                Personalizar (h/sem):
              </label>
              <input
                id="weekly-goal-input"
                type="number"
                min={1}
                max={80}
                className="goal-inline-input"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Salvar meta
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Compact Editorial Ledger Strip (3 clean columns) */}
      <section className="ledger-strip cols-3" aria-label="Indicadores da semana">
        <div className="ledger-cell">
          <span className="ledger-label">Entradas na semana</span>
          <strong className="ledger-value tabular">{summary ? totalSessions : '—'}</strong>
          <span className="ledger-sub tabular">
            {totalSessions > 0 ? `média de ${formatDuration(avgMinutes)} por sessão` : 'nenhuma neste período'}
          </span>
        </div>

        <div className="ledger-cell">
          <span className="ledger-label">Constância</span>
          <strong className="ledger-value tabular">
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </strong>
          <span className="ledger-sub">
            {streak > 0 ? 'sequência ativa de estudo' : 'estude hoje para iniciar'}
          </span>
        </div>

        <div className="ledger-cell">
          <div className="ledger-label">
            <span>Próxima leitura</span>
            <button
              type="button"
              className="btn-link"
              style={{ fontSize: '0.72rem', fontFamily: 'var(--font-sans)' }}
              onClick={() => onOpenPlanModal(nextPlan, leastStudiedMeta?.code)}
            >
              <PencilIcon width={11} height={11} />
              {nextPlan ? 'editar' : 'planejar'}
            </button>
          </div>
          <strong className="ledger-value topic-name">
            {nextPlan && nextPlanTopic
              ? nextPlanTopic.name
              : leastStudiedMeta
                ? leastStudiedMeta.name
                : 'Definir plano'}
          </strong>
          <span className="ledger-sub">
            {nextPlan ? (
              <>
                {nextPlan.title} · {formatShortDate(nextPlan.plannedDate)}
              </>
            ) : leastStudiedMeta ? (
              'sugerida pelo caderno · clique em planejar'
            ) : (
              'escolha seu próximo foco de estudo'
            )}
          </span>
        </div>
      </section>

      {/* Main Asymmetric Editorial Desk */}
      <div className="desk-grid">
        <div className="desk-column">
          {/* 7-day Cadence */}
          <section aria-labelledby="cadence-heading">
            <div className="section-head">
              <div>
                <h2 id="cadence-heading">Cadência dos 7 dias</h2>
              </div>
              <div className="week-pager">
                <button type="button" className="pager-btn" onClick={onPrevWeek} aria-label="Semana anterior">
                  <ChevronLeftIcon width={13} height={13} /> ant
                </button>
                <span className="mono">
                  {summary ? `${formatShortDate(summary.weekStart)}–${formatShortDate(summary.weekEnd)}` : '—'}
                </span>
                {!isCurrentWeek && (
                  <button type="button" className="pager-btn" onClick={onTodayWeek}>
                    hoje
                  </button>
                )}
                <button
                  type="button"
                  className="pager-btn"
                  onClick={onNextWeek}
                  disabled={isCurrentWeek}
                  aria-label="Próxima semana"
                >
                  próx <ChevronRightIcon width={13} height={13} />
                </button>
              </div>
            </div>

            {dailyPoints.length > 0 ? (
              <div className="cadence-chart" role="img" aria-label="Minutos estudados por dia">
                {dailyPoints.map((point) => {
                  const pct =
                    point.minutes > 0 ? Math.max(8, Math.round((point.minutes / maxDayMinutes) * 100)) : 0
                  return (
                    <div
                      key={point.date}
                      className={`cadence-col ${point.isToday ? 'is-today' : ''}`}
                      title={`${point.shortDate}: ${formatDuration(point.minutes)} (${point.sessionsCount} ${point.sessionsCount === 1 ? 'entrada' : 'entradas'})`}
                    >
                      <span className="cadence-val">
                        {point.minutes > 0 ? `${point.minutes}m` : ''}
                      </span>
                      <div className="cadence-well">
                        <div className="cadence-bar" style={{ height: `${pct}%` }} />
                      </div>
                      <div className="cadence-foot">
                        <span className="cadence-day">{point.weekday}</span>
                        <span className="cadence-num">{point.shortDate}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="ledger-sub">Inicie o backend Spring Boot para carregar o gráfico semanal.</p>
            )}
          </section>

          {/* Recent Notebook Entries */}
          <section aria-labelledby="recent-heading">
            <div className="section-head">
              <h2 id="recent-heading">Entradas recentes</h2>
              {sessions.length > 0 && (
                <button type="button" className="btn-link" onClick={() => onGoToJournal()}>
                  Abrir diário completo <ArrowRightIcon width={13} height={13} />
                </button>
              )}
            </div>

            {recentSessions.length > 0 ? (
              <ul className="ledger-list">
                {recentSessions.map((s) => {
                  const topicMeta = getTopicByCode(topics, s.topic)
                  const isOther = s.topic === OTHER_TOPIC_CODE
                  return (
                    <li key={s.id} className="ledger-row">
                      <span className="row-date">{formatShortDate(s.studiedOn)}</span>
                      <div className="row-body">
                        <p className="row-title">{s.description}</p>
                        <div className="row-meta">
                          <span className="topic-inline">
                            <span className="spine-dot" style={{ backgroundColor: topicMeta.color }} />
                            {topicMeta.name}
                          </span>
                          {s.themeName && <span className="theme-inline">— {s.themeName}</span>}
                          {isOther && <span className="other-flag">Outro</span>}
                        </div>
                      </div>
                      <div className="row-right">
                        <button
                          type="button"
                          className={`row-move-btn ${isOther ? 'urgent' : ''}`}
                          onClick={() => onReassignSession(s)}
                          title="Remanejar tópico ou tema"
                        >
                          <SwapIcon width={12} height={12} />
                          {isOther ? 'Remanejar' : 'Mover'}
                        </button>
                        <span className="row-duration">{formatDuration(s.durationMinutes)}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="empty-folio">
                <div className="empty-folio-art">
                  <img src="/images/empty-books.jpg" alt="Pilha de livros encadernados" />
                </div>
                <h4>Seu caderno aguarda a primeira anotação</h4>
                <p>Registre uma sessão manualmente ou dite ao lado o que acabou de estudar.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenNewSession()}>
                  <FeatherIcon width={14} height={14} /> Anotar primeira sessão
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Editorial Column */}
        <div className="desk-column">
          {/* Planned Next Reading Queue */}
          <section className="plan-card" aria-labelledby="plan-heading">
            <div className="section-head soft" style={{ marginBottom: '0.75rem' }}>
              <h3 id="plan-heading">Plano de leitura</h3>
              <button
                type="button"
                className="btn-link"
                style={{ fontSize: '0.8rem' }}
                onClick={() => onOpenPlanModal(null, leastStudiedMeta?.code)}
              >
                <PlusIcon width={13} height={13} /> Planejar
              </button>
            </div>

            {sortedPlans.length > 0 ? (
              <ul className="plan-list">
                {sortedPlans.slice(0, 4).map((plan, idx) => {
                  const topicMeta = getTopicByCode(topics, plan.topic)
                  const themeMeta = plan.themeId
                    ? topicMeta.themes.find((t) => t.id === plan.themeId) ?? null
                    : null
                  const isToday = plan.plannedDate === today
                  return (
                    <li
                      key={plan.id}
                      className={`plan-item ${idx === 0 ? 'is-next' : ''}`}
                      style={{ borderLeftColor: topicMeta.color }}
                    >
                      <div className="plan-item-head">
                        <span className="plan-date-tag">
                          <BookmarkIcon width={10} height={10} />
                          {isToday ? 'Hoje' : formatShortDate(plan.plannedDate)} ·{' '}
                          {formatDuration(plan.durationMinutes)}
                        </span>
                        <div className="plan-item-icons">
                          <button
                            type="button"
                            className="volume-trash"
                            onClick={() => onOpenPlanModal(plan)}
                            title="Editar leitura planejada"
                            aria-label={`Editar ${plan.title}`}
                          >
                            <PencilIcon width={12} height={12} />
                          </button>
                          <button
                            type="button"
                            className="volume-trash"
                            onClick={() => onDeletePlan(plan.id)}
                            title="Remover do plano"
                            aria-label={`Remover ${plan.title}`}
                          >
                            <TrashIcon width={12} height={12} />
                          </button>
                        </div>
                      </div>
                      <strong className="plan-title">{plan.title}</strong>
                      <div className="plan-foot">
                        <span className="row-meta" style={{ fontSize: '0.78rem' }}>
                          {topicMeta.name}
                          {themeMeta ? ` — ${themeMeta.name}` : nextPlanTheme && idx === 0 ? ` — ${nextPlanTheme.name}` : ''}
                        </span>
                        <button
                          type="button"
                          className="btn-link"
                          style={{ fontSize: '0.78rem' }}
                          onClick={() => onCompletePlan(plan)}
                        >
                          <CheckCircleIcon width={13} height={13} /> Concluir
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="plan-empty">
                <p>
                  {leastStudiedMeta ? (
                    <>
                      Sugestão automática: retomar <strong>{leastStudiedMeta.name}</strong>.
                      Defina um plano com tema, tempo e data para aparecer aqui e no calendário.
                    </>
                  ) : (
                    'Nenhuma leitura agendada. Planeje seu próximo capítulo ou revisão aqui.'
                  )}
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onOpenPlanModal(null, leastStudiedMeta?.code)}
                >
                  <BookmarkIcon width={13} height={13} /> Planejar próxima leitura
                </button>
              </div>
            )}
          </section>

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

          <section aria-labelledby="index-heading">
            <div className="section-head soft">
              <h3 id="index-heading">Índice da semana</h3>
              <span className="section-kicker">por tópico</span>
            </div>

            {distributionEntries.length > 0 && totalMinutes > 0 ? (
              <>
                <div className="spine-mosaic" aria-hidden="true">
                  {distributionEntries.map(({ topic, minutes }) => (
                    <div
                      key={topic.code}
                      className="spine-mosaic-seg"
                      style={{
                        width: `${(minutes / totalMinutes) * 100}%`,
                        backgroundColor: topic.color,
                      }}
                    />
                  ))}
                </div>

                <div className="index-list">
                  {distributionEntries.map(({ topic, minutes }, idx) => {
                    const pct = Math.round((minutes / totalMinutes) * 100)
                    return (
                      <button
                        key={topic.code}
                        type="button"
                        className="index-row"
                        onClick={() => onGoToJournal(topic.code)}
                      >
                        <span className="index-num">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="index-name">
                          <span className="spine-dot" style={{ backgroundColor: topic.color }} />
                          {topic.name}
                        </span>
                        <span className="index-stats">
                          {formatDuration(minutes)} · {pct}%
                        </span>
                      </button>
                    )
                  })}
                </div>
              </>
            ) : (
              <p className="ledger-sub" style={{ fontStyle: 'italic', fontFamily: 'var(--font-serif)' }}>
                O índice de leituras aparecerá aqui assim que houver tempo registrado na semana.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
