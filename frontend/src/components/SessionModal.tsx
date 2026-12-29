import { useEffect, useState } from 'react'
import {
  getTopicByCode,
  OTHER_TOPIC_CODE,
  type StudyTheme,
  type StudyTopicItem,
} from '../types/study'
import { todayIso } from '../utils/studyFormatters'
import { CloseIcon, PlusIcon, TagIcon } from './Icons'

const DURATION_PRESETS = [25, 45, 60, 90] as const

interface SessionModalProps {
  open: boolean
  topics: StudyTopicItem[]
  initialTopic?: string
  initialThemeId?: string | null
  saving: boolean
  onClose: () => void
  onCreateTheme: (topicCode: string, name: string) => Promise<StudyTheme | null>
  onSubmit: (payload: {
    topic: string
    themeId?: string | null
    description: string
    durationMinutes: number
    studiedOn?: string
  }) => Promise<boolean>
}

export function SessionModal({
  open,
  topics,
  initialTopic,
  initialThemeId = null,
  saving,
  onClose,
  onCreateTheme,
  onSubmit,
}: SessionModalProps) {
  const defaultTopic = initialTopic || topics[0]?.code || OTHER_TOPIC_CODE
  const [topic, setTopic] = useState<string>(defaultTopic)
  const [themeId, setThemeId] = useState<string>(initialThemeId ?? '')
  const [description, setDescription] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(45)
  const [studiedOn, setStudiedOn] = useState(todayIso())

  const [creatingTheme, setCreatingTheme] = useState(false)
  const [newThemeName, setNewThemeName] = useState('')
  const [addingTheme, setAddingTheme] = useState(false)

  useEffect(() => {
    if (open) {
      setTopic(initialTopic || topics[0]?.code || OTHER_TOPIC_CODE)
      setThemeId(initialThemeId ?? '')
      setStudiedOn(todayIso())
      setCreatingTheme(false)
      setNewThemeName('')
    }
  }, [open, initialTopic, initialThemeId, topics])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const activeTopic = getTopicByCode(topics, topic)
  const availableThemes = activeTopic.themes

  function handleSelectTopic(code: string) {
    setTopic(code)
    setThemeId('')
    setCreatingTheme(false)
  }

  async function handleQuickAddTheme() {
    if (!newThemeName.trim() || !topic) return
    setAddingTheme(true)
    const created = await onCreateTheme(topic, newThemeName.trim())
    setAddingTheme(false)
    if (created) {
      setThemeId(created.id)
      setNewThemeName('')
      setCreatingTheme(false)
    }
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!description.trim()) return
    const ok = await onSubmit({
      topic,
      themeId: themeId || null,
      description: description.trim(),
      durationMinutes,
      studiedOn: studiedOn || undefined,
    })
    if (ok) {
      setDescription('')
      setThemeId('')
      onClose()
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div>
            <h2 id="session-modal-title">Registrar sessão de estudo</h2>
            <p>Escolha um tópico, opcionalmente um tema específico, e salve seu estudo.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar modal">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleFormSubmit} className="form-stack">
            <div className="field">
              <label>Tópico estudado</label>
              <div className="topic-picker-grid" role="radiogroup" aria-label="Escolher tópico">
                {topics.map((item) => {
                  const selected = topic === item.code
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
                <label htmlFor="modal-theme-select">
                  <TagIcon width={13} height={13} /> Tema específico (opcional)
                </label>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setCreatingTheme((prev) => !prev)}
                >
                  {creatingTheme ? 'Cancelar' : '+ Novo tema'}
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
                id="modal-theme-select"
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

            <div className="field">
              <label htmlFor="modal-description-input">O que você estudou?</label>
              <input
                id="modal-description-input"
                className="input"
                type="text"
                autoFocus
                placeholder="Ex.: Tool Calling e integração com Gemini no Spring AI"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="modal-duration-input">Duração (minutos)</label>
                <input
                  id="modal-duration-input"
                  className="input tabular"
                  type="number"
                  min={1}
                  max={1440}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  required
                />
                <div className="duration-presets">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`preset-btn tabular ${durationMinutes === preset ? 'active' : ''}`}
                      onClick={() => setDurationMinutes(preset)}
                    >
                      {preset}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="modal-date-input">Data</label>
                <input
                  id="modal-date-input"
                  className="input tabular"
                  type="date"
                  max={todayIso()}
                  value={studiedOn}
                  onChange={(e) => setStudiedOn(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || !description.trim()}>
                <PlusIcon width={16} height={16} />
                {saving ? 'Salvando...' : 'Salvar sessão'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
