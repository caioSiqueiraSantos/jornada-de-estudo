import { useEffect, useState } from 'react'
import { TOPIC_COLOR_PALETTE } from '../types/study'
import { CloseIcon, PlusIcon } from './Icons'

interface CreateTopicModalProps {
  open: boolean
  saving: boolean
  onClose: () => void
  onSubmit: (payload: { name: string; description?: string; color: string }) => Promise<boolean>
}

export function CreateTopicModal({ open, saving, onClose, onSubmit }: CreateTopicModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<string>(TOPIC_COLOR_PALETTE[0])

  useEffect(() => {
    if (!open) return
    setName('')
    setDescription('')
    setColor(TOPIC_COLOR_PALETTE[0])
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return
    const ok = await onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      color,
    })
    if (ok) onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-topic-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h2 id="create-topic-modal-title">Novo volume na estante</h2>
            <p>Crie um tópico personalizado e organize temas específicos dentro dele.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar modal">
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label htmlFor="new-topic-name">Nome do tópico</label>
              <input
                id="new-topic-name"
                className="input"
                type="text"
                autoFocus
                maxLength={80}
                placeholder="Ex.: Inglês Técnico, Literatura, Frontend..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="new-topic-desc">Nota curta (opcional)</label>
              <input
                id="new-topic-desc"
                className="input"
                type="text"
                maxLength={240}
                placeholder="Ex.: Leituras, resumos e prática semanal"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Cor da lombada</label>
              <div className="color-swatch-row" role="radiogroup" aria-label="Escolher cor da lombada">
                {TOPIC_COLOR_PALETTE.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    role="radio"
                    aria-checked={color === swatch}
                    aria-label={`Cor ${swatch}`}
                    className={`color-swatch ${color === swatch ? 'selected' : ''}`}
                    style={{ backgroundColor: swatch }}
                    onClick={() => setColor(swatch)}
                  />
                ))}
              </div>
            </div>

            <div className="modal-foot">
              <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
                <PlusIcon width={15} height={15} />
                {saving ? 'Criando...' : 'Adicionar à estante'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
