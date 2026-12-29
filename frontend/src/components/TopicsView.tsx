import { useState } from 'react'
import {
  getTopicMonogram,
  hexToSoftBg,
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTheme,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from '../types/study'
import { formatDuration } from '../utils/studyFormatters'
import { ArrowRightIcon, CloseIcon, CompassIcon, PlusIcon, TagIcon, TrashIcon } from './Icons'

interface TopicsViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  summary: WeeklyStudySummary | null
  onFilterJournal: (topicCode: string, themeId?: string) => void
  onOpenNewSession: (topicCode: string) => void
  onOpenCreateTopic: () => void
  onDeleteTopic: (topicCode: string) => Promise<void>
  onCreateTheme: (topicCode: string, name: string) => Promise<StudyTheme | null>
  onDeleteTheme: (topicCode: string, themeId: string) => Promise<void>
}

export function TopicsView({
  topics,
  sessions,
  summary,
  onFilterJournal,
  onOpenNewSession,
  onOpenCreateTopic,
  onDeleteTopic,
  onCreateTheme,
  onDeleteTheme,
}: TopicsViewProps) {
  const [addingThemeFor, setAddingThemeFor] = useState<string | null>(null)
  const [themeDraft, setThemeDraft] = useState('')
  const [submittingTheme, setSubmittingTheme] = useState(false)
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null)

  const totalAllMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0)

  async function handleAddTheme(topicCode: string) {
    if (!themeDraft.trim()) return
    setSubmittingTheme(true)
    const created = await onCreateTheme(topicCode, themeDraft.trim())
    setSubmittingTheme(false)
    if (created) {
      setThemeDraft('')
      setAddingThemeFor(null)
    }
  }

  return (
    <div className="view-fade">
      <section className="card">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div className="card-title-group">
            <span className="card-icon">
              <CompassIcon width={18} height={18} />
            </span>
            <div>
              <h2>Seus tópicos e temas</h2>
              <p className="card-subtitle">
                Crie novos tópicos e adicione temas específicos dentro deles. A IA usa esse catálogo
                para classificar suas sessões automaticamente.
              </p>
            </div>
          </div>

          <div className="topics-header-actions">
            <span className="journal-stats-pill tabular">
              {topics.length} tópicos · {formatDuration(totalAllMinutes)}
            </span>
            <button type="button" className="btn btn-primary" onClick={onOpenCreateTopic}>
              <PlusIcon width={16} height={16} />
              Novo tópico
            </button>
          </div>
        </div>
      </section>

      <div className="topics-grid">
        {topics.map((topic) => {
          const topicSessions = sessions.filter((s) => s.topic === topic.code)
          const totalTopicMinutes = topicSessions.reduce((acc, s) => acc + s.durationMinutes, 0)
          const weeklyMinutes = summary?.minutesByTopic[topic.code] ?? 0
          const sharePct =
            totalAllMinutes > 0 ? Math.round((totalTopicMinutes / totalAllMinutes) * 100) : 0
          const isRecommended = summary?.leastStudiedTopic === topic.code
          const isOther = topic.code === OTHER_TOPIC_CODE
          const isAddingHere = addingThemeFor === topic.code
          const isConfirmingDelete = confirmDeleteCode === topic.code

          return (
            <article key={topic.code} className="topic-card">
              <span
                className="topic-card-accent"
                style={{ backgroundColor: topic.color }}
                aria-hidden="true"
              />

              <div>
                <div className="topic-card-top">
                  <span
                    className="topic-monogram"
                    style={{
                      backgroundColor: hexToSoftBg(topic.color),
                      color: topic.color,
                    }}
                  >
                    {getTopicMonogram(topic)}
                  </span>

                  <div className="topic-card-badges">
                    {isRecommended && (
                      <span className="recommended-pill">
                        <CompassIcon width={11} height={11} />
                        Foco
                      </span>
                    )}
                    {!isOther && !isConfirmingDelete && (
                      <button
                        type="button"
                        className="topic-delete-icon"
                        onClick={() => setConfirmDeleteCode(topic.code)}
                        title={`Remover tópico ${topic.name}`}
                        aria-label={`Remover tópico ${topic.name}`}
                      >
                        <TrashIcon width={14} height={14} />
                      </button>
                    )}
                  </div>
                </div>

                {isConfirmingDelete && (
                  <div className="inline-confirm-box">
                    <span>
                      Remover <strong>{topic.name}</strong>? Sessões irão para Outro.
                    </span>
                    <div className="inline-confirm-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setConfirmDeleteCode(null)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          setConfirmDeleteCode(null)
                          void onDeleteTopic(topic.code)
                        }}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                )}

                <h3 className="topic-card-title">{topic.name}</h3>
                {topic.description && <p className="topic-card-desc">{topic.description}</p>}

                {/* Themes inside topic */}
                <div className="topic-themes-block">
                  <div className="topic-themes-header">
                    <span className="topic-themes-label">
                      <TagIcon width={11} height={11} />
                      Temas ({topic.themes.length})
                    </span>
                    <button
                      type="button"
                      className="btn-link"
                      style={{ fontSize: '0.73rem' }}
                      onClick={() => {
                        setThemeDraft('')
                        setAddingThemeFor(isAddingHere ? null : topic.code)
                      }}
                    >
                      {isAddingHere ? 'Fechar' : '+ Tema'}
                    </button>
                  </div>

                  {topic.themes.length > 0 && (
                    <div className="topic-themes-list">
                      {topic.themes.map((theme) => (
                        <span key={theme.id} className="theme-manage-pill">
                          <button
                            type="button"
                            className="theme-manage-name"
                            onClick={() => onFilterJournal(topic.code, theme.id)}
                            title={`Filtrar diário por ${theme.name}`}
                          >
                            {theme.name}
                          </button>
                          <button
                            type="button"
                            className="theme-manage-remove"
                            onClick={() => void onDeleteTheme(topic.code, theme.id)}
                            aria-label={`Remover tema ${theme.name}`}
                            title={`Remover tema ${theme.name}`}
                          >
                            <CloseIcon width={11} height={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {isAddingHere && (
                    <form
                      className="theme-inline-form"
                      onSubmit={(e) => {
                        e.preventDefault()
                        void handleAddTheme(topic.code)
                      }}
                    >
                      <input
                        className="theme-inline-input"
                        type="text"
                        autoFocus
                        maxLength={80}
                        placeholder="Ex.: Streams, JWT, Prompts..."
                        value={themeDraft}
                        onChange={(e) => setThemeDraft(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={!themeDraft.trim() || submittingTheme}
                      >
                        {submittingTheme ? '...' : 'OK'}
                      </button>
                    </form>
                  )}

                  {!isAddingHere && topic.themes.length === 0 && (
                    <span className="topic-themes-empty">Nenhum tema específico ainda</span>
                  )}
                </div>
              </div>

              <div>
                <div className="topic-card-metrics tabular">
                  <strong>{formatDuration(totalTopicMinutes)}</strong>
                  <span>
                    {topicSessions.length}{' '}
                    {topicSessions.length === 1 ? 'sessão' : 'sessões'}
                  </span>
                </div>
                <div className="progress-track" aria-label={`${sharePct}% do tempo total`}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${sharePct}%`,
                      backgroundColor: topic.color,
                    }}
                  />
                </div>
                <div
                  className="topic-card-metrics tabular"
                  style={{ marginTop: '0.38rem', marginBottom: '0.85rem', fontSize: '0.73rem' }}
                >
                  <span>Semana: {formatDuration(weeklyMinutes)}</span>
                  <span>{sharePct}% do total</span>
                </div>

                <div className="topic-card-actions">
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onOpenNewSession(topic.code)}
                  >
                    <PlusIcon width={13} height={13} /> Estudar
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onFilterJournal(topic.code)}
                    title={`Ver sessões de ${topic.name}`}
                  >
                    Ver <ArrowRightIcon width={13} height={13} />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
