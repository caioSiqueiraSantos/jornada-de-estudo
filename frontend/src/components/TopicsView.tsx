import { useState } from 'react'
import {
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTheme,
  type StudyTopicItem,
  type WeeklyStudySummary,
} from '../types/study'
import { formatDuration } from '../utils/studyFormatters'
import { ArrowRightIcon, FeatherIcon, PencilIcon, PlusIcon, TrashIcon } from './Icons'

interface TopicsViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  summary: WeeklyStudySummary | null
  onFilterJournal: (topicCode: string, themeId?: string) => void
  onOpenNewSession: (topicCode: string) => void
  onOpenCreateTopic: () => void
  onDeleteTopic: (topicCode: string) => Promise<void>
  onCreateTheme: (topicCode: string, name: string) => Promise<StudyTheme | null>
  onEditTheme: (theme: StudyTheme) => void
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
  onEditTheme,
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
      <header className="page-masthead">
        <div>
          <span className="desk-kicker">Catálogo pessoal</span>
          <h1>Estante de tópicos</h1>
          <p>
            Cada volume representa um assunto de estudo. Adicione temas específicos dentro deles
            para organizar suas leituras e orientar o ditado por voz.
          </p>
        </div>
        <div className="page-masthead-right">
          <span className="catalog-stat">
            {topics.length} volumes · {formatDuration(totalAllMinutes)}
          </span>
          <button type="button" className="btn btn-primary" onClick={onOpenCreateTopic}>
            <PlusIcon width={16} height={16} />
            Novo tópico
          </button>
        </div>
      </header>

      <div className="shelf-grid">
        {topics.map((topic, index) => {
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
            <article
              key={topic.code}
              className="volume-card"
              style={{ borderLeftColor: topic.color }}
            >
              <div>
                <div className="volume-head">
                  <span className="volume-code">
                    VOL. {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="volume-badges">
                    {isRecommended && <span className="volume-suggest">sugerido</span>}
                    {!isOther && !isConfirmingDelete && (
                      <button
                        type="button"
                        className="volume-trash"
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
                  <div className="inline-confirm">
                    <span>
                      Remover <strong>{topic.name}</strong>? As entradas serão movidas para{' '}
                      <em>Outro</em>.
                    </span>
                    <div className="inline-confirm-btns">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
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

                <h2 className="volume-title">{topic.name}</h2>
                {topic.description && <p className="volume-desc">{topic.description}</p>}

                <div className="volume-themes">
                  <div className="volume-themes-top">
                    <span>Temas ({topic.themes.length})</span>
                    <button
                      type="button"
                      className="btn-link"
                      style={{ fontSize: '0.73rem', fontFamily: 'var(--font-sans)' }}
                      onClick={() => {
                        setThemeDraft('')
                        setAddingThemeFor(isAddingHere ? null : topic.code)
                      }}
                    >
                      {isAddingHere ? 'fechar' : '+ tema'}
                    </button>
                  </div>

                  {topic.themes.length > 0 && (
                    <div className="volume-themes-list">
                      {topic.themes.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          className="theme-bookmark theme-bookmark-edit"
                          onClick={() => onEditTheme(theme)}
                          title={
                            theme.description
                              ? `${theme.name} — ${theme.description} (clique para editar)`
                              : `Editar tema ${theme.name}`
                          }
                        >
                          <span className="theme-bookmark-name">{theme.name}</span>
                          <span className="theme-bookmark-pencil" aria-hidden="true">
                            <PencilIcon width={10} height={10} />
                          </span>
                        </button>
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
                    <span className="volume-empty-note">Nenhum capítulo ou tema adicionado</span>
                  )}
                </div>
              </div>

              <div className="volume-footer">
                <div className="volume-stats">
                  <strong>{formatDuration(totalTopicMinutes)}</strong>
                  <span>
                    sem: {formatDuration(weeklyMinutes)} · {topicSessions.length}{' '}
                    {topicSessions.length === 1 ? 'entrada' : 'entradas'}
                  </span>
                </div>
                <div className="volume-bar-track" aria-label={`${sharePct}% do tempo total`}>
                  <div
                    className="volume-bar-fill"
                    style={{ width: `${sharePct}%`, backgroundColor: topic.color }}
                  />
                </div>
                <div className="volume-actions">
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onOpenNewSession(topic.code)}
                  >
                    <FeatherIcon width={13} height={13} /> Anotar
                  </button>
                  <button
                    type="button"
                    className="btn-link muted"
                    onClick={() => onFilterJournal(topic.code)}
                  >
                    Abrir notas <ArrowRightIcon width={13} height={13} />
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
