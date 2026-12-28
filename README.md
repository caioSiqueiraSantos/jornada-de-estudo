# Jornada de Estudo — Diário de Estudos Técnicos por Voz

API inteligente inspirada no desafio final do módulo **05-spring-ai** da trilha Spring Boot da DIO, construída do zero com **Spring Boot**, **Spring AI (Google Gemini)**, **MySQL** e arquitetura em camadas (**DDD**).

## O que o projeto faz

Permite registrar e consultar sessões de estudo técnico tanto via endpoints REST tradicionais quanto por **comandos de voz**:

1. O cliente envia um arquivo de áudio em português para `POST /sessions/ai`.
2. O áudio é transcrito para texto com **Speech-to-Text** (`TranscriptionModel` — Gemini).
3. O **`ChatClient`** interpreta a intenção e escolhe uma ferramenta real (`@Tool`).
4. O caso de uso executa regras de negócio e persiste/consulta os dados no **MySQL**.
5. A resposta final é convertida em áudio WAV com **Text-to-Speech** (`TextToSpeechModel` — Gemini TTS).

### Casos de uso (MVP)

| Caso de uso | Tool `@Tool` | Endpoint REST |
|---|---|---|
| Registrar sessão de estudo | `register-study-session` | `POST /sessions` |
| Listar sessões (geral ou por tópico) | `list-study-sessions-by-topic` | `GET /sessions?topic=SPRING_AI` |
| Resumo semanal (últimos 7 dias) | `get-weekly-study-summary` | `GET /sessions/summary/weekly` |

Tópicos suportados (`StudyTopic`): `JAVA`, `SPRING_BOOT`, `SPRING_AI`, `DATABASE`, `ARCHITECTURE`, `SECURITY`, `DEVOPS` e `OTHER`.

## Diferenciais em relação ao projeto base

- Domínio autoral (**Diário de Estudos Técnicos**) mantendo os mesmos padrões arquiteturais da trilha.
- Integração com **Google Gemini** usando os starters oficiais do Spring AI 2.1.1 (`ChatClient`, `TranscriptionModel`, `TextToSpeechModel`).
- Validações de domínio explícitas (duração entre 1 e 1440 min, descrição obrigatória, tópico obrigatório, data não futura) e tratamento global de erros (`GlobalExceptionHandler`).
- Cálculos determinísticos feitos em Java no resumo semanal (total em minutos, horas com arredondamento `HALF_UP`, distribuição por tópico e tópico menos estudado).
- Injeção dinâmica da data atual (`{today}`) no prompt de sistema (`system-message.st`).
- Testes unitários de domínio e casos de uso executáveis **sem** chave de API externa.

## Arquitetura do projeto

```text
src/main/java/dio/jornadaestudo/
  domain/          -> StudySession, StudySessionId, StudyTopic, DomainValidationException, StudySessionRepository
  application/     -> Casos de uso (@Tool), inputs e outputs (records)
  infrastructure/
    http/          -> StudySessionController, GlobalExceptionHandler, requests e responses
    persistence/   -> StudySessionEntity, StudySessionEntityRepository, JpaStudySessionRepository
```

## Tecnologias usadas

- **Java 21 LTS** + **Gradle (Wrapper 9.4.1)**
- **Spring Boot 4.2.1** (`spring-boot-starter-web`, `data-jpa`, `validation`, `docker-compose`)
- **Spring AI 2.1.1** (`spring-ai-starter-model-google-genai`, `-transcription`, `-tts`)
- **MySQL 9.6** (via `compose.yml`, porta `3307:3306`)
- **Lombok** e **JUnit 5 / AssertJ**
- **Frontend separado (`frontend/`):** React 19 + Vite 6 + TypeScript (com CORS configurado via `CORS_ALLOWED_ORIGINS`)

## Como executar

### Pré-requisitos

- Java 21+
- Docker (para subir o MySQL automaticamente via `spring-boot-docker-compose`)
- Chave da API do Google AI Studio (`GEMINI_API_KEY`) — gere em <https://aistudio.google.com/apikey>

### 1. Configure a variável de ambiente

No PowerShell (Windows):
```powershell
$env:GEMINI_API_KEY="sua_chave_aqui"
```

No Linux/macOS:
```bash
export GEMINI_API_KEY="sua_chave_aqui"
```

*(Veja `.env.example` como referência.)*

> **Dica no Windows:** evite rodar o Gradle dentro de pastas com acento ou sincronizadas pelo OneDrive (como `OneDrive\Área de Trabalho`), pois o worker de testes do Gradle/JVM pode falhar com `ClassNotFoundException` ou bloqueio de arquivos em `build/`. Prefira um caminho simples como `C:\dev\jornada-de-estudo`.

### 2. Rode os testes unitários

Não é necessário Docker nem `GEMINI_API_KEY` para os testes unitários:

```powershell
.\gradlew.bat test
```

### 3. Inicie a aplicação

```powershell
.\gradlew.bat bootRun
```

O Spring Boot Docker Compose subirá automaticamente o container MySQL (`localhost:3307`, banco `jornada_estudo`).

## Como testar o fluxo principal

### Registrar uma sessão via REST

```bash
curl -X POST http://localhost:8080/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "SPRING_AI",
    "description": "Estudo de Tool Calling e Gemini",
    "durationMinutes": 45
  }'
```

### Listar sessões (todas ou por tópico)

```bash
curl "http://localhost:8080/sessions"
curl "http://localhost:8080/sessions?topic=SPRING_AI"
```

### Consultar resumo semanal

```bash
curl "http://localhost:8080/sessions/summary/weekly"
```

### Enviar um comando de voz

Grave um áudio curto (ex.: *"Estudei 1 hora de banco de dados hoje sobre índices no MySQL"*) e envie:

```bash
curl -X POST http://localhost:8080/sessions/ai \
  -F "file=@comando.m4a" \
  --output resposta.wav
```

Exemplos de comandos suportados:
- *"Estudei 45 minutos de Spring AI hoje sobre Tool Calling."*
- *"Mostra minhas sessões de Java."*
- *"Quanto estudei nesta semana e qual tópico está mais parado?"*

## O que aprendi

- Como integrar LLMs, transcrição de áudio (STT) e síntese de voz (TTS) sem acoplar o domínio ao provedor de IA.
- Como reutilizar os mesmos casos de uso tanto para endpoints REST quanto para `@Tool` (Tool Calling).
- A importância de validar invariantes no domínio e manter cálculos críticos em código determinístico (não na resposta do modelo).
- Diferenças práticas entre provedores no Spring AI (por exemplo, o Gemini TTS gera áudio em formato `LINEAR16`/WAV, não MP3).

## Próximos passos planejados

- Persistir histórico de auditoria das interações de voz (texto transcrito, ferramenta usada e resposta).
- Adicionar meta semanal de horas e alerta de progresso.
- Documentar endpoints com Spring REST Docs e proteger a API com Spring Security.
