import { useEffect, useState } from 'react'
import {
  getTopicByCode,
  OTHER_TOPIC_CODE,
  type PlannedReading,
  type StudyTopicItem,
} from '../types/study'
import { addDaysIso, todayIso } from '../utils/studyFormatters'
import { BookmarkIcon, CloseIcon } from './Icons'

const DURATION_PRESETS = [25, 45, 60, 90] as const

interface PlanReadingModalProps {
  open: boolean
  topics: StudyTopicItem[]
  editing: PlannedReading | null
  defaultTopic?: string
  defaultDate?: string
  onClose: () => void
  onSave: (plan: Omit<PlannedReading, 'id'>, existingId?: string) => void
}

export function PlanReadingModal({
  open,
  topics,
  editing,
  defaultTopic,
  defaultDate,
  onClose,
  onSave,
}: PlanReadingModalProps) {
  const [topic, setTopic] = useState('')
  const [themeId, setThemeId] = useState('')
  const [title, setTitle] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(45)
  const [plannedDate, setPlannedDate] = useState(todayIso())

  useEffect(() => {
    if (!open) return
    if (editing) {
      setTopic(editing.topic)
      setThemeId(editing.themeId ?? '')
      setTitle(editing.title)
      setDurationMinutes(editing.durationMinutes)
      setPlannedDate(editing.plannedDate)
    } else {
      setTopic(defaultTopic || topics[0]?.code || OTHER_TOPIC_CODE)
      setThemeId('')
      setTitle('')
      setDurationMinutes(45)
      setPlannedDate(defaultDate || todayIso())
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, editing, defaultTopic, defaultDate, topics, onClose])

  if (!open) return null

  const activeTopic = getTopicByCode(topics, topic)
  const today = todayIso()
  const tomorrow = addDaysIso(today, 1)

  function handleSelectTopic(code: string) {
    setTopic(code)
    setThemeId('')
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!topic) return
    onSave(
      {
        topic,
        themeId: themeId || null,
        title: title.trim() || `Revisar ${activeTopic.name}`,
        durationMinutes: Math.max(5, Math.min(1440, Number(durationMinutes) || 45)),
        plannedDate: plannedDate || today,
      },
      editing?.id
    )
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-reading-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h2 id="plan-reading-title">
              {editing ? 'Editar leitura planejada' : 'Planejar próxima leitura'}
            </h2>
            <p>Defina o tópico, tema, tempo previsto e o dia em que deseja estudar.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar modal">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label>Tópico</label>
              <div className="topic-grid-pick" role="radiogroup" aria-label="Escolher tópico">
                {topics.map((item) => {
                  const selected = topic === item.code
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`topic-pick-btn ${selected ? 'selected' : ''}`}
                      style={{ borderLeftColor: item.color }}
                      onClick={() => handleSelectTopic(item.code)}
                      title={item.name}
                    >
                      <span>{item.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {activeTopic.themes.length > 0 && (
              <div className="field">
                <label htmlFor="plan-theme-select">Tema específico (opcional)</label>
                <select
                  id="plan-theme-select"
                  className="select"
                  value={themeId}
                  onChange={(e) => setThemeId(e.target.value)}
                >
                  <option value="">Sem tema específico</option>
                  {activeTopic.themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="plan-title-input">O que você pretende estudar?</label>
              <input
                id="plan-title-input"
                className="input"
                type="text"
                autoFocus
                maxLength={140}
                placeholder={`Ex.: Cap. 3 de ${activeTopic.name} ou prática dirigida`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="plan-duration-input">Duração prevista (min)</label>
                <input
                  id="plan-duration-input"
                  className="input mono"
                  type="number"
                  min={5}
                  max={1440}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  required
                />
                <div className="preset-row">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`preset-btn ${durationMinutes === preset ? 'active' : ''}`}
                      onClick={() => setDurationMinutes(preset)}
                    >
                      {preset}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="plan-date-input">Data prevista</label>
                <input
                  id="plan-date-input"
                  className="input mono"
                  type="date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                />
                <div className="preset-row">
                  <button
                    type="button"
                    className={`preset-btn ${plannedDate === today ? 'active' : ''}`}
                    onClick={() => setPlannedDate(today)}
                  >
                    Hoje
                  </button>
                  <button
                    type="button"
                    className={`preset-btn ${plannedDate === tomorrow ? 'active' : ''}`}
                    onClick={() => setPlannedDate(tomorrow)}
                  >
                    Amanhã
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-foot">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                <BookmarkIcon width={14} height={14} />
                {editing ? 'Salvar plano' : 'Adicionar ao plano'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
