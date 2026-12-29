import { useEffect, useState } from 'react'
import type { StudyTheme, StudyTopicItem } from '../types/study'
import { ArrowRightIcon, CloseIcon, PencilIcon, TrashIcon } from './Icons'

interface EditThemeModalProps {
  theme: StudyTheme | null
  topics: StudyTopicItem[]
  saving: boolean
  onClose: () => void
  onViewInJournal: (topicCode: string, themeId: string) => void
  onDelete: (topicCode: string, themeId: string) => Promise<void>
  onSubmit: (
    currentTopicCode: string,
    themeId: string,
    payload: { name: string; description: string; targetTopicCode: string }
  ) => Promise<boolean>
}

export function EditThemeModal({
  theme,
  topics,
  saving,
  onClose,
  onViewInJournal,
  onDelete,
  onSubmit,
}: EditThemeModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [targetTopicCode, setTargetTopicCode] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!theme) return
    setName(theme.name)
    setDescription(theme.description ?? '')
    setTargetTopicCode(theme.topicCode)
    setConfirmDelete(false)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [theme, onClose])

  if (!theme) return null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!theme || !name.trim()) return
    const ok = await onSubmit(theme.topicCode, theme.id, {
      name: name.trim(),
      description: description.trim(),
      targetTopicCode,
    })
    if (ok) onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-theme-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h2 id="edit-theme-modal-title">Editar tema</h2>
            <p>Renomeie, adicione uma nota ou mova este tema para outro volume da estante.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar modal">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label htmlFor="edit-theme-name">Nome do tema</label>
              <input
                id="edit-theme-name"
                className="input"
                type="text"
                autoFocus
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="edit-theme-desc">Nota curta (opcional)</label>
              <input
                id="edit-theme-desc"
                className="input"
                type="text"
                maxLength={240}
                placeholder="Ex.: Capítulos, conceitos-chave ou referências..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="edit-theme-topic">Tópico (volume)</label>
              <select
                id="edit-theme-topic"
                className="select"
                value={targetTopicCode}
                onChange={(e) => setTargetTopicCode(e.target.value)}
              >
                {topics.map((topic) => (
                  <option key={topic.code} value={topic.code}>
                    {topic.name}
                  </option>
                ))}
              </select>
              {targetTopicCode !== theme.topicCode && (
                <span className="field-hint">
                  As entradas ligadas a este tema serão movidas automaticamente para o novo tópico.
                </span>
              )}
            </div>

            {confirmDelete && (
              <div className="inline-confirm">
                <span>
                  Remover o tema <strong>{theme.name}</strong>? As entradas continuam salvas no
                  mesmo tópico.
                </span>
                <div className="inline-confirm-btns">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      void onDelete(theme.topicCode, theme.id)
                      onClose()
                    }}
                  >
                    Remover
                  </button>
                </div>
              </div>
            )}

            <div className="modal-foot spread">
              <div className="modal-foot-left">
                <button
                  type="button"
                  className="btn-link muted"
                  onClick={() => {
                    onViewInJournal(theme.topicCode, theme.id)
                    onClose()
                  }}
                >
                  Ver no diário <ArrowRightIcon width={13} height={13} />
                </button>
                {!confirmDelete && (
                  <button
                    type="button"
                    className="btn-link danger"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <TrashIcon width={13} height={13} /> Remover
                  </button>
                )}
              </div>

              <div className="modal-foot-right">
                <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
                  <PencilIcon width={14} height={14} />
                  {saving ? 'Salvando...' : 'Salvar alterações'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
