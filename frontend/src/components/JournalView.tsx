import { useMemo, useState } from 'react'
import {
  getTopicByCode,
  OTHER_TOPIC_CODE,
  type StudySession,
  type StudyTopicItem,
} from '../types/study'
import { formatDuration, formatFullDateLabel } from '../utils/studyFormatters'
import { FeatherIcon, SearchIcon, SwapIcon } from './Icons'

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
      <header className="page-masthead">
        <div>
          <span className="desk-kicker">Registro cronológico</span>
          <h1>Diário de estudo</h1>
          <p>Todas as suas anotações organizadas por data, tópico e tema específico.</p>
        </div>
        <div className="page-masthead-right">
          <span className="catalog-stat">
            {filteredSessions.length}{' '}
            {filteredSessions.length === 1 ? 'entrada' : 'entradas'} ·{' '}
            {formatDuration(filteredMinutes)}
          </span>
        </div>
      </header>

      <div className="journal-controls">
        <div className="search-line">
          <SearchIcon width={16} height={16} />
          <input
            type="search"
            className="search-underline-input"
            placeholder="Procurar nas suas anotações, tópicos ou temas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar sessões"
          />
        </div>

        <div className="tab-strip" role="tablist" aria-label="Filtrar por tópico">
          <button
            type="button"
            role="tab"
            aria-selected={selectedTopic === ''}
            className={`tab-link ${selectedTopic === '' ? 'active' : ''}`}
            onClick={() => {
              onSelectTopic('')
              onSelectThemeId('')
            }}
          >
            Todos
            <span className="nav-count">{sessions.length}</span>
          </button>
          {topics.map((item) => {
            const count = countByTopic[item.code] ?? 0
            const active = selectedTopic === item.code
            return (
              <button
                key={item.code}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tab-link ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelectTopic(item.code)
                  onSelectThemeId('')
                }}
              >
                <span className="spine-dot" style={{ backgroundColor: item.color }} />
                {item.name}
                {count > 0 && <span className="nav-count">{count}</span>}
              </button>
            )
          })}
        </div>

        {activeTopicMeta && activeTopicMeta.themes.length > 0 && (
          <div className="theme-sub-strip" role="group" aria-label={`Temas de ${activeTopicMeta.name}`}>
            <span className="theme-sub-label">Temas:</span>
            <button
              type="button"
              className={`theme-sub-btn ${selectedThemeId === '' ? 'active' : ''}`}
              onClick={() => onSelectThemeId('')}
            >
              Todos
            </button>
            {activeTopicMeta.themes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-sub-btn ${selectedThemeId === theme.id ? 'active' : ''}`}
                onClick={() => onSelectThemeId(theme.id)}
              >
                {theme.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {grouped.length === 0 ? (
        <div className="empty-folio">
          <div className="empty-folio-art">
            <img src="/images/empty-books.jpg" alt="Pilha de livros encadernados" />
          </div>
          <h4>Nenhuma entrada encontrada</h4>
          <p>
            {searchQuery || selectedTopic || selectedThemeId
              ? 'Limpe o filtro ou experimente buscar por outro termo.'
              : 'Registre sua primeira sessão para inaugurar o diário.'}
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenNewSession(selectedTopic || undefined, selectedThemeId || null)}
          >
            <FeatherIcon width={14} height={14} /> Anotar sessão
          </button>
        </div>
      ) : (
        grouped.map(([date, daySessions]) => {
          const dayTotal = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0)
          return (
            <section key={date} className="journal-day-block" aria-label={`Sessões de ${date}`}>
              <div className="journal-day-head">
                <h3>{formatFullDateLabel(date)}</h3>
                <span className="journal-day-total">{formatDuration(dayTotal)}</span>
              </div>
              <ul className="ledger-list">
                {daySessions.map((s) => {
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
                          {isOther && <span className="other-flag">Classificado em Outro</span>}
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
            </section>
          )
        })
      )}
    </div>
  )
}
