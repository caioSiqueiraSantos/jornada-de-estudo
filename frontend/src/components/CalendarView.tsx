import { useMemo, useState } from 'react'
import {
  getTopicByCode,
  OTHER_TOPIC_CODE,
  type PlannedReading,
  type StudySession,
  type StudyTopicItem,
} from '../types/study'
import { formatDuration, formatFullDateLabel, todayIso, toIsoDate } from '../utils/studyFormatters'
import {
  BookmarkIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FeatherIcon,
  PencilIcon,
  SwapIcon,
} from './Icons'

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const

interface CalendarViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  plannedReadings: PlannedReading[]
  onOpenNewSession: (topic?: string, themeId?: string | null, dateIso?: string) => void
  onOpenPlanModal: (editing?: PlannedReading | null, defaultTopic?: string, defaultDate?: string) => void
  onCompletePlan: (plan: PlannedReading) => void
  onReassignSession: (session: StudySession) => void
}

interface CalendarCell {
  iso: string
  day: number
  inCurrentMonth: boolean
  isFuture: boolean
  isToday: boolean
}

function buildMonthGrid(year: number, monthIndex: number, today: string): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1)
  const startOffset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7

  const cells: CalendarCell[] = []
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startOffset + i)
    const iso = toIsoDate(cellDate)
    cells.push({
      iso,
      day: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
      isFuture: iso > today,
      isToday: iso === today,
    })
  }
  return cells
}

function formatMonthTitle(year: number, monthIndex: number): string {
  const raw = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, monthIndex, 1))
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function CalendarView({
  topics,
  sessions,
  plannedReadings,
  onOpenNewSession,
  onOpenPlanModal,
  onCompletePlan,
  onReassignSession,
}: CalendarViewProps) {
  const today = todayIso()
  const now = new Date()
  const [cursorYear, setCursorYear] = useState(now.getFullYear())
  const [cursorMonth, setCursorMonth] = useState(now.getMonth())
  const [selectedDate, setSelectedDate] = useState(today)

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, StudySession[]>()
    for (const s of sessions) {
      const list = map.get(s.studiedOn) ?? []
      list.push(s)
      map.set(s.studiedOn, list)
    }
    return map
  }, [sessions])

  const plansByDate = useMemo(() => {
    const map = new Map<string, PlannedReading[]>()
    for (const p of plannedReadings) {
      const list = map.get(p.plannedDate) ?? []
      list.push(p)
      map.set(p.plannedDate, list)
    }
    return map
  }, [plannedReadings])

  const cells = useMemo(
    () => buildMonthGrid(cursorYear, cursorMonth, today),
    [cursorYear, cursorMonth, today]
  )

  const monthPrefix = `${cursorYear}-${String(cursorMonth + 1).padStart(2, '0')}`
  const monthStats = useMemo(() => {
    let minutes = 0
    let count = 0
    const daysSet = new Set<string>()
    for (const s of sessions) {
      if (s.studiedOn.startsWith(monthPrefix)) {
        minutes += s.durationMinutes
        count += 1
        daysSet.add(s.studiedOn)
      }
    }
    return { minutes, count, daysStudied: daysSet.size }
  }, [sessions, monthPrefix])

  const selectedDaySessions = sessionsByDate.get(selectedDate) ?? []
  const selectedDayPlans = plansByDate.get(selectedDate) ?? []
  const selectedDayMinutes = selectedDaySessions.reduce((acc, s) => acc + s.durationMinutes, 0)

  function handlePrevMonth() {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1)
      setCursorMonth(11)
    } else {
      setCursorMonth((m) => m - 1)
    }
  }

  function handleNextMonth() {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1)
      setCursorMonth(0)
    } else {
      setCursorMonth((m) => m + 1)
    }
  }

  function handleJumpToday() {
    setCursorYear(now.getFullYear())
    setCursorMonth(now.getMonth())
    setSelectedDate(today)
  }

  function handleSelectDay(cell: CalendarCell) {
    setSelectedDate(cell.iso)
    if (!cell.inCurrentMonth) {
      const [y, m] = cell.iso.split('-').map(Number)
      if (y && m) {
        setCursorYear(y)
        setCursorMonth(m - 1)
      }
    }
  }

  return (
    <div className="view-fade">
      <header className="page-masthead">
        <div>
          <span className="desk-kicker">Almanaque de estudos</span>
          <h1>Calendário</h1>
          <p>
            Toque em qualquer dia para consultar as sessões realizadas ou planejar uma próxima
            leitura.
          </p>
        </div>
        <div className="page-masthead-right">
          <span className="catalog-stat">
            {monthStats.daysStudied}{' '}
            {monthStats.daysStudied === 1 ? 'dia ativo' : 'dias ativos'} ·{' '}
            {formatDuration(monthStats.minutes)} · {monthStats.count}{' '}
            {monthStats.count === 1 ? 'entrada' : 'entradas'}
          </span>
        </div>
      </header>

      <div className="almanac-layout">
        <section className="almanac-sheet" aria-label="Calendário mensal de estudos">
          <div className="almanac-head">
            <h2 className="almanac-month">{formatMonthTitle(cursorYear, cursorMonth)}</h2>
            <div className="week-pager">
              <button type="button" className="pager-btn" onClick={handlePrevMonth} aria-label="Mês anterior">
                <ChevronLeftIcon width={14} height={14} /> ant
              </button>
              <button type="button" className="pager-btn" onClick={handleJumpToday}>
                hoje
              </button>
              <button type="button" className="pager-btn" onClick={handleNextMonth} aria-label="Próximo mês">
                próx <ChevronRightIcon width={14} height={14} />
              </button>
            </div>
          </div>

          <div className="almanac-weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="almanac-grid" role="grid" aria-label={formatMonthTitle(cursorYear, cursorMonth)}>
            {cells.map((cell) => {
              const daySessions = sessionsByDate.get(cell.iso) ?? []
              const dayPlans = plansByDate.get(cell.iso) ?? []
              const dayMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0)
              const uniqueTopicColors = Array.from(
                new Set(daySessions.map((s) => getTopicByCode(topics, s.topic).color))
              ).slice(0, 4)
              const isSelected = cell.iso === selectedDate

              return (
                <button
                  key={cell.iso}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-label={`${cell.iso}: ${daySessions.length} sessões, ${dayPlans.length} planejadas`}
                  className={[
                    'almanac-cell',
                    !cell.inCurrentMonth ? 'muted-month' : '',
                    cell.isToday ? 'is-today' : '',
                    isSelected ? 'is-selected' : '',
                    dayMinutes > 0 ? 'has-study' : '',
                    dayPlans.length > 0 ? 'has-plan' : '',
                    cell.isFuture ? 'is-future' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleSelectDay(cell)}
                >
                  <div className="almanac-day-top">
                    <span className="almanac-day-num">{cell.day}</span>
                    {dayPlans.length > 0 && (
                      <span className="almanac-plan-mark" title={`${dayPlans.length} leitura(s) planejada(s)`}>
                        <BookmarkIcon width={10} height={10} />
                      </span>
                    )}
                  </div>

                  {dayMinutes > 0 && (
                    <div className="almanac-cell-meta">
                      <span className="almanac-cell-time">
                        {dayMinutes >= 60 ? `${(dayMinutes / 60).toFixed(1).replace('.0', '')}h` : `${dayMinutes}m`}
                      </span>
                      <div className="almanac-dots">
                        {uniqueTopicColors.map((color) => (
                          <span
                            key={color}
                            className="almanac-dot"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Selected Day Folio Panel */}
        <aside className="day-folio" aria-live="polite">
          <div className="day-folio-head">
            <span className="dictation-kicker">
              {selectedDate === today ? 'Dia de hoje' : 'Página selecionada'}
            </span>
            <h2>{formatFullDateLabel(selectedDate)}</h2>
            <span className="catalog-stat">
              {selectedDaySessions.length}{' '}
              {selectedDaySessions.length === 1 ? 'entrada' : 'entradas'}
              {selectedDayMinutes > 0 ? ` · ${formatDuration(selectedDayMinutes)}` : ''}
            </span>
          </div>

          {selectedDayPlans.length > 0 && (
            <div className="day-plans-section">
              <span className="quote-label">Planejado para este dia</span>
              <ul className="plan-list">
                {selectedDayPlans.map((plan) => {
                  const topicMeta = getTopicByCode(topics, plan.topic)
                  return (
                    <li key={plan.id} className="plan-item" style={{ borderLeftColor: topicMeta.color }}>
                      <div className="plan-item-head">
                        <span className="plan-date-tag">
                          <BookmarkIcon width={10} height={10} />
                          {topicMeta.name} · {formatDuration(plan.durationMinutes)}
                        </span>
                        <button
                          type="button"
                          className="volume-trash"
                          onClick={() => onOpenPlanModal(plan)}
                          title="Editar plano"
                          aria-label={`Editar ${plan.title}`}
                        >
                          <PencilIcon width={12} height={12} />
                        </button>
                      </div>
                      <strong className="plan-title">{plan.title}</strong>
                      {selectedDate <= today && (
                        <button
                          type="button"
                          className="btn-link"
                          style={{ fontSize: '0.78rem', alignSelf: 'flex-start' }}
                          onClick={() => onCompletePlan(plan)}
                        >
                          <CheckCircleIcon width={13} height={13} /> Concluir e anotar
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {selectedDaySessions.length > 0 ? (
            <ul className="ledger-list">
              {selectedDaySessions.map((s) => {
                const topicMeta = getTopicByCode(topics, s.topic)
                const isOther = s.topic === OTHER_TOPIC_CODE
                return (
                  <li key={s.id} className="ledger-row no-date">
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
          ) : selectedDayPlans.length === 0 ? (
            <div className="empty-folio" style={{ borderTop: '1px solid var(--rule)', borderBottom: 'none' }}>
              <div className="empty-folio-art" style={{ width: '124px', height: '98px' }}>
                <img src="/images/empty-books.jpg" alt="Pilha de livros encadernados" />
              </div>
              <h4>Página em branco</h4>
              <p>
                {selectedDate > today
                  ? 'Planeje uma leitura para deixar este dia reservado.'
                  : 'Nenhuma sessão registrada neste dia.'}
              </p>
            </div>
          ) : null}

          <div className="day-folio-actions">
            {selectedDate <= today && (
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => onOpenNewSession(undefined, null, selectedDate)}
              >
                <FeatherIcon width={15} height={15} />
                Anotar estudo neste dia
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={() => onOpenPlanModal(null, undefined, selectedDate)}
            >
              <BookmarkIcon width={14} height={14} />
              Planejar leitura para este dia
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
