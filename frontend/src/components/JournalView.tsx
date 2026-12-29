import { useMemo, useState } from 'react'
import {
  getTopicByCode,
  hexToSoftBg,
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTopicItem,
} from '../types/study'
import { formatDuration, formatFullDateLabel } from '../utils/studyFormatters'
import { BookOpenIcon, PlusIcon, SearchIcon, SwapIcon, TagIcon } from './Icons'

interface JournalViewProps {
  topics: StudyTopicItem[]
  sessions: StudySession[]
  selectedTopic: string
  selectedThemeId: string
  onSelectTopic: (topic: string) => void
  onSelectThemeId: (themeId: string) => void
  onOpenNewSession: (topic?: string, themeId?: string | null) => void
  onReassignSession: (session: StudySession) => void
}

export function JournalView({
  topics,
  sessions,
  selectedTopic,
  selectedThemeId,
  onSelectTopic,
  onSelectThemeId,
  onOpenNewSession,
  onReassignSession,
}: JournalViewProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const countByTopic = useMemo(() => {
    const map: Record<string, number> = {}
    for (const s of sessions) {
      map[s.topic] = (map[s.topic] ?? 0) + 1
    }
    return map
  }, [sessions])

  const activeTopicMeta = selectedTopic ? getTopicByCode(topics, selectedTopic) : null

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sessions
      .filter((s) => (selectedTopic ? s.topic === selectedTopic : true))
      .filter((s) => (selectedThemeId ? s.themeId === selectedThemeId : true))
      .filter((s) => {
        if (!q) return true
        const topicName = getTopicByCode(topics, s.topic).name.toLowerCase()
        const themeName = (s.themeName ?? '').toLowerCase()
        return (
          s.description.toLowerCase().includes(q) ||
          topicName.includes(q) ||
          themeName.includes(q)
        )
      })
      .sort((a, b) => b.studiedOn.localeCompare(a.studiedOn))
  }, [sessions, topics, selectedTopic, selectedThemeId, searchQuery])

  const filteredMinutes = useMemo(
    () => filteredSessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [filteredSessions]
  )

  const grouped = useMemo(() => {
    const groups = new Map<string, StudySession[]>()
    for (const s of filteredSessions) {
      const list = groups.get(s.studiedOn) ?? []
      list.push(s)
      groups.set(s.studiedOn, list)
    }
    return Array.from(groups.entries()).sort(([a], [b]) => b.localeCompare(a))
  }, [filteredSessions])

  return (
    <div className="view-fade">
      <section className="card">
        <div className="journal-toolbar">
          <div className="search-box">
            <SearchIcon width={16} height={16} />
            <input
              type="search"
              className="search-input"
              placeholder="Buscar por assunto, tópico ou tema..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar sessões"
            />
          </div>

          <span className="journal-stats-pill tabular">
            {filteredSessions.length}{' '}
            {filteredSessions.length === 1 ? 'sessão' : 'sessões'} ·{' '}
            {formatDuration(filteredMinutes)}
          </span>
        </div>

        <div className="filter-chips" style={{ marginTop: '0.95rem' }} role="group" aria-label="Filtrar por tópico">
          <button
            type="button"
            className={`chip ${selectedTopic === '' ? 'active' : ''}`}
            onClick={() => {
              onSelectTopic('')
              onSelectThemeId('')
            }}
          >
            Todos
            <span className="chip-count tabular">{sessions.length}</span>
          </button>
          {topics.map((item) => {
            const count = countByTopic[item.code] ?? 0
            const active = selectedTopic === item.code
            return (
              <button
                key={item.code}
                type="button"
                className={`chip ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelectTopic(item.code)
                  onSelectThemeId('')
                }}
              >
                <span
                  className="chip-dot"
                  style={{
                    backgroundColor: active ? '#ffffff' : item.color,
                  }}
                />
                {item.name}
                {count > 0 && <span className="chip-count tabular">{count}</span>}
              </button>
            )
          })}
        </div>

        {/* Sub-filter by Theme when a topic with themes is selected */}
        {activeTopicMeta && activeTopicMeta.themes.length > 0 && (
          <div className="theme-filter-bar" role="group" aria-label={`Filtrar temas de ${activeTopicMeta.name}`}>
            <span className="theme-filter-label">
              <TagIcon width={12} height={12} />
              Temas:
            </span>
            <button
              type="button"
              className={`theme-chip-filter ${selectedThemeId === '' ? 'active' : ''}`}
              onClick={() => onSelectThemeId('')}
            >
              Todos os temas
            </button>
            {activeTopicMeta.themes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-chip-filter ${selectedThemeId === theme.id ? 'active' : ''}`}
                onClick={() => onSelectThemeId(theme.id)}
              >
                {theme.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {grouped.length === 0 ? (
        <section className="card">
          <div className="empty-state">
            <span className="empty-icon-circle">
              <BookOpenIcon width={24} height={24} />
            </span>
            <strong>Nenhuma sessão encontrada</strong>
            <span>
              {searchQuery || selectedTopic || selectedThemeId
                ? 'Tente limpar a busca ou selecionar outro tópico/tema.'
                : 'Comece seu diário registrando sua primeira sessão de estudo.'}
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenNewSession(selectedTopic || undefined, selectedThemeId || null)}
            >
              <PlusIcon width={14} height={14} /> Registrar sessão
            </button>
          </div>
        </section>
      ) : (
        grouped.map(([date, daySessions]) => {
          const dayTotal = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0)
          return (
            <section key={date} className="journal-group" aria-label={`Sessões de ${date}`}>
              <div className="journal-group-header">
                <span className="journal-group-title">{formatFullDateLabel(date)}</span>
                <span className="journal-group-total tabular">{formatDuration(dayTotal)}</span>
              </div>
              <ul className="session-list">
                {daySessions.map((s) => {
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
                          <p className="session-desc wrap">{s.description}</p>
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
                            {isOther && (
                              <span className="other-hint-badge">
                                Classificado em Outro
                              </span>
                            )}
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
                          <span>{isOther ? 'Remanejar' : 'Mover'}</span>
                        </button>
                        <span className="duration-pill tabular">{formatDuration(s.durationMinutes)}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })
      )}
    </div>
  )
}
