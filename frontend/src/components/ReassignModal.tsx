import { useEffect, useState } from 'react'
import {
  getTopicByCode,
  type StudySession,
  type StudyTheme,
  type StudyTopicItem,
} from '../types/study'
import { formatDateBr, formatDuration } from '../utils/studyFormatters'
import { CloseIcon, PlusIcon, SwapIcon, TagIcon } from './Icons'

interface ReassignModalProps {
  session: StudySession | null
  topics: StudyTopicItem[]
  saving: boolean
  onClose: () => void
  onCreateTheme: (topicCode: string, name: string) => Promise<StudyTheme | null>
  onSubmit: (sessionId: string, topicCode: string, themeId: string | null) => Promise<boolean>
}

export function ReassignModal({
  session,
  topics,
  saving,
  onClose,
  onCreateTheme,
  onSubmit,
}: ReassignModalProps) {
  const [topicCode, setTopicCode] = useState('')
  const [themeId, setThemeId] = useState<string>('')
  const [creatingTheme, setCreatingTheme] = useState(false)
  const [newThemeName, setNewThemeName] = useState('')
  const [addingTheme, setAddingTheme] = useState(false)

  useEffect(() => {
    if (!session) return
    setTopicCode(session.topic)
    setThemeId(session.themeId ?? '')
    setCreatingTheme(false)
    setNewThemeName('')
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [session, onClose])

  if (!session) return null

  const activeTopic = getTopicByCode(topics, topicCode)
  const availableThemes = activeTopic.themes

  function handleSelectTopic(code: string) {
    setTopicCode(code)
    setThemeId('')
    setCreatingTheme(false)
  }

  async function handleQuickAddTheme() {
    if (!newThemeName.trim() || !topicCode) return
    setAddingTheme(true)
    const created = await onCreateTheme(topicCode, newThemeName.trim())
    setAddingTheme(false)
    if (created) {
      setThemeId(created.id)
      setNewThemeName('')
      setCreatingTheme(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session) return
    const ok = await onSubmit(session.id, topicCode, themeId || null)
    if (ok) onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reassign-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div>
            <h2 id="reassign-modal-title">Remanejar sessão</h2>
            <p>Escolha o tópico e o tema específico corretos para este estudo.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar modal">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="reassign-preview">
            <strong>{session.description}</strong>
            <span className="tabular">
              {formatDuration(session.durationMinutes)} · {formatDateBr(session.studiedOn)}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label>Novo tópico</label>
              <div className="topic-picker-grid" role="radiogroup" aria-label="Escolher novo tópico">
                {topics.map((item) => {
                  const selected = topicCode === item.code
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`topic-pill-btn ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelectTopic(item.code)}
                      title={item.name}
                    >
                      <span className="chip-dot" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="reassign-theme-select">
                  <TagIcon width={13} height={13} /> Tema específico (opcional)
                </label>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setCreatingTheme((prev) => !prev)}
                >
                  {creatingTheme ? 'Cancelar' : '+ Criar tema'}
                </button>
              </div>

              {creatingTheme && (
                <div className="inline-add-row">
                  <input
                    className="input"
                    type="text"
                    placeholder={`Novo tema em ${activeTopic.name}...`}
                    value={newThemeName}
                    onChange={(e) => setNewThemeName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        void handleQuickAddTheme()
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-soft"
                    disabled={!newThemeName.trim() || addingTheme}
                    onClick={() => void handleQuickAddTheme()}
                  >
                    <PlusIcon width={15} height={15} />
                    {addingTheme ? '...' : 'Adicionar'}
                  </button>
                </div>
              )}

              <select
                id="reassign-theme-select"
                className="select"
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
              >
                <option value="">Sem tema específico</option>
                {availableThemes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || !topicCode}>
                <SwapIcon width={16} height={16} />
                {saving ? 'Remanejando...' : 'Salvar classificação'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
