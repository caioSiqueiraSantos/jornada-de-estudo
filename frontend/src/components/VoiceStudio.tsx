import { formatRecordingTime } from '../utils/studyFormatters'
import { MicIcon, SendIcon, SparklesIcon, StopIcon, UploadIcon, VolumeIcon } from './Icons'

const EXAMPLE_PHRASES = [
  '“Estudei 45 min de Spring AI hoje sobre Tool Calling”',
  '“Qual foi meu resumo de estudos desta semana?”',
  '“Liste minhas sessões de Banco de Dados”',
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

  const studioCard = (
    <section className="card voice-studio-card" aria-labelledby={`voice-title-${variant}`}>
      <div className="card-header">
        <div className="card-title-group">
          <span className="card-icon">
            <SparklesIcon width={17} height={17} />
          </span>
          <div>
            <h3 id={`voice-title-${variant}`}>Tutor por Voz IA</h3>
            <p className="card-subtitle">Fale naturalmente · Spring AI + Gemini</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmitAudio} className="form-stack">
        <div className="voice-hero-box">
          <div className={`mic-orb-wrap ${isRecording ? 'recording' : ''} ${isFull ? 'large' : ''}`}>
            <span className="mic-orb-ring" aria-hidden="true" />
            <button
              type="button"
              className={`mic-orb-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? onStopRecording : onStartRecording}
              disabled={sendingAudio}
              aria-label={isRecording ? 'Parar gravação' : 'Iniciar gravação de voz'}
            >
              {isRecording ? (
                <StopIcon width={isFull ? 24 : 20} height={isFull ? 24 : 20} />
              ) : (
                <MicIcon width={isFull ? 28 : 24} height={isFull ? 28 : 24} />
              )}
            </button>
          </div>

          <div>
            <div className="voice-status-title tabular">
              {isRecording
                ? `Gravando · ${formatRecordingTime(recordingSeconds)}`
                : sendingAudio
                  ? 'Processando com Gemini...'
                  : audioFile
                    ? 'Áudio pronto para envio'
                    : 'Toque no microfone para começar'}
            </div>
            <div className="voice-status-sub">
              {isRecording
                ? 'Fale seu registro ou dúvida de estudo. Toque para finalizar.'
                : 'Registre sessões, peça seu resumo semanal ou consulte seus tópicos sem digitar.'}
            </div>
          </div>
        </div>

        <label className={`dropzone ${audioFile ? 'has-file' : ''}`}>
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
          />
          <span className="dropzone-icon">
            <UploadIcon width={16} height={16} />
          </span>
          <span className="dropzone-copy">
            <span className="dropzone-title">
              {audioFile ? audioFile.name : 'Ou envie um arquivo de áudio'}
            </span>
            <span className="dropzone-hint">
              {audioFile
                ? `${Math.max(1, Math.round(audioFile.size / 1024))} KB · clique para trocar`
                : 'MP3, M4A, WAV ou WEBM'}
            </span>
          </span>
        </label>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={!audioFile || sendingAudio || isRecording}
        >
          <SendIcon width={15} height={15} />
          {sendingAudio ? 'Enviando para o Gemini...' : 'Enviar comando de voz'}
        </button>

        {responseAudioUrl && (
          <div className="audio-response">
            <span className="audio-response-label">
              <VolumeIcon width={14} height={14} />
              Resposta em áudio do tutor
            </span>
            <audio controls src={responseAudioUrl} autoPlay />
          </div>
        )}

        <div className="prompt-hints">
          <span className="prompt-hints-label">Experimente dizer</span>
          <div className="hint-chips-wrap">
            {(isFull ? EXAMPLE_PHRASES : EXAMPLE_PHRASES.slice(0, 2)).map((phrase) => (
              <span key={phrase} className="hint-chip">
                {phrase}
              </span>
            ))}
          </div>
        </div>
      </form>
    </section>
  )

  if (!isFull) {
    return studioCard
  }

  return (
    <div className="view-fade">
      <div className="voice-full-grid">
        {studioCard}

        <section className="card" aria-labelledby="how-voice-works-title">
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-icon">
                <VolumeIcon width={17} height={17} />
              </span>
              <div>
                <h3 id="how-voice-works-title">Como o assistente funciona</h3>
                <p className="card-subtitle">Fluxo integrado ao backend Spring Boot</p>
              </div>
            </div>
          </div>

          <div className="pipeline-steps">
            <div className="pipeline-step">
              <span className="step-num">1</span>
              <div>
                <strong>Transcrição inteligente (STT)</strong>
                <span>O áudio gravado ou enviado é transcrito automaticamente pelo Gemini.</span>
              </div>
            </div>

            <div className="pipeline-step">
              <span className="step-num">2</span>
              <div>
                <strong>Classificação inteligente (Tool Calling)</strong>
                <span>
                  A IA verifica seus tópicos e temas cadastrados. Se não encontrar algo similar,
                  salva em <strong>Outro</strong> para você remanejar quando quiser.
                </span>
              </div>
            </div>

            <div className="pipeline-step">
              <span className="step-num">3</span>
              <div>
                <strong>Resposta em voz (TTS)</strong>
                <span>
                  Você recebe o retorno em áudio WAV aqui mesmo e a lista de estudos é atualizada na
                  hora.
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
