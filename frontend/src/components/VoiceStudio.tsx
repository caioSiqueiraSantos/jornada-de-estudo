import { formatRecordingTime } from '../utils/studyFormatters'
import { MicIcon, SendIcon, StopIcon, UploadIcon, VolumeIcon } from './Icons'

const EXAMPLE_PHRASES = [
  '“Estudei 45 minutos de Spring AI hoje sobre Tool Calling.”',
  '“Qual foi meu resumo de estudos desta semana?”',
  '“Li por meia hora sobre índices no Banco de Dados.”',
]

interface VoiceStudioProps {
  variant: 'compact' | 'full'
  isRecording: boolean
  recordingSeconds: number
  audioFile: File | null
  sendingAudio: boolean
  responseAudioUrl: string | null
  onStartRecording: () => void
  onStopRecording: () => void
  onSelectFile: (file: File | null) => void
  onSubmitAudio: (event: React.FormEvent<HTMLFormElement>) => void
}

export function VoiceStudio({
  variant,
  isRecording,
  recordingSeconds,
  audioFile,
  sendingAudio,
  responseAudioUrl,
  onStartRecording,
  onStopRecording,
  onSelectFile,
  onSubmitAudio,
}: VoiceStudioProps) {
  const isFull = variant === 'full'

  const notebookSheet = (
    <section className="dictation-sheet" aria-labelledby={`dictation-title-${variant}`}>
      <div className="dictation-head">
        <span className="dictation-kicker">Nota por voz</span>
        <h3 id={`dictation-title-${variant}`}>Ditado do caderno</h3>
        <p>Fale como se estivesse narrando ao lado do livro aberto.</p>
      </div>

      <form onSubmit={onSubmitAudio} className="form-stack">
        <div className="dictation-controls">
          <button
            type="button"
            className={`rec-button ${isRecording ? 'recording' : ''}`}
            onClick={isRecording ? onStopRecording : onStartRecording}
            disabled={sendingAudio}
            aria-label={isRecording ? 'Parar gravação' : 'Iniciar gravação de voz'}
          >
            {isRecording ? <StopIcon width={18} height={18} /> : <MicIcon width={21} height={21} />}
          </button>

          <div className="rec-copy">
            <span className={`rec-status ${isRecording ? 'mono' : ''}`}>
              {isRecording
                ? `Gravando · ${formatRecordingTime(recordingSeconds)}`
                : sendingAudio
                  ? 'Transcrevendo e organizando...'
                  : audioFile
                    ? 'Áudio pronto para envio'
                    : 'Pressione para ditar'}
            </span>
            <span className="rec-sub">
              {isRecording
                ? 'Conte o assunto, o tempo e a data. Toque para encerrar.'
                : 'A IA identifica seu tópico e tema na estante automaticamente.'}
            </span>
          </div>
        </div>

        <label className={`upload-link ${audioFile ? 'has-file' : ''}`}>
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
          />
          <UploadIcon width={15} height={15} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {audioFile
              ? `${audioFile.name} (${Math.max(1, Math.round(audioFile.size / 1024))} KB)`
              : 'Ou anexar arquivo de áudio (MP3, M4A, WAV, WEBM)'}
          </span>
        </label>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={!audioFile || sendingAudio || isRecording}
        >
          <SendIcon width={15} height={15} />
          {sendingAudio ? 'Processando nota...' : 'Registrar áudio no caderno'}
        </button>

        {responseAudioUrl && (
          <div className="audio-reply">
            <span className="audio-reply-label">
              <VolumeIcon width={13} height={13} />
              Resposta falada
            </span>
            <audio controls src={responseAudioUrl} autoPlay />
          </div>
        )}

        <div className="quote-examples">
          <span className="quote-label">Exemplos de ditado</span>
          {(isFull ? EXAMPLE_PHRASES : EXAMPLE_PHRASES.slice(0, 2)).map((phrase) => (
            <p key={phrase} className="quote-line">
              {phrase}
            </p>
          ))}
        </div>
      </form>
    </section>
  )

  if (!isFull) return notebookSheet

  return (
    <div className="view-fade">
      <header className="page-masthead">
        <div>
          <span className="desk-kicker">Estúdio de leitura</span>
          <h1>Ditado por voz</h1>
          <p>
            Dite suas sessões de estudo ao encerrar uma leitura. O assistente transcreve, escolhe o
            melhor tópico da sua estante e responde em voz alta.
          </p>
        </div>
      </header>

      <div className="voice-page-grid">
        {notebookSheet}

        <div className="voice-aside">
          <div className="voice-art-frame">
            <img
              src="/images/voice-notebook.jpg"
              alt="Microfone de mesa em latão ao lado de livros encadernados e caderno pautado"
              className="voice-art"
            />
          </div>

          <div className="roman-steps">
            <div className="roman-step">
              <span className="roman-num">I.</span>
              <div>
                <strong>Fale livremente</strong>
                <span>Diga o assunto estudado, quanto tempo durou e o dia, se não foi hoje.</span>
              </div>
            </div>
            <div className="roman-step">
              <span className="roman-num">II.</span>
              <div>
                <strong>Catalogação automática</strong>
                <span>
                  A IA consulta seus tópicos e temas. Se nada combinar, guarda em{' '}
                  <em>Outro</em> para você remanejar depois.
                </span>
              </div>
            </div>
            <div className="roman-step">
              <span className="roman-num">III.</span>
              <div>
                <strong>Confirmação em voz</strong>
                <span>Receba um retorno falado curto enquanto seu diário é atualizado na hora.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
