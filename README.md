# Jornada de Estudo — Diário de Estudos Técnicos por Voz

API inteligente inspirada no desafio final do módulo **05-spring-ai** da trilha Spring Boot da DIO (`digitalinnovationone/dio-spring-boot-learning-track`), construída com **Spring Boot**, **Spring AI (Google Gemini)**, **MySQL** e arquitetura em camadas (**DDD**).

## O que o projeto faz

Permite registrar, consultar, organizar e remanejar sessões de estudo técnico tanto via endpoints REST quanto por **comandos de voz**:

1. O cliente envia um arquivo de áudio em português para `POST /sessions/ai`.
2. O áudio é transcrito para texto com **Speech-to-Text** (`TranscriptionModel` — Gemini, `pt-BR`, `temperature=0`).
3. O **`ChatClient`** recebe um prompt de sistema dinâmico (`system-message.st`) com a data atual, o calendário dos últimos 14 dias e o catálogo real de tópicos e temas cadastrados.
4. O modelo interpreta a intenção e aciona uma ou mais ferramentas reais (`@Tool`).
5. O caso de uso aplica as regras de negócio e persiste/consulta os dados no **MySQL**.
6. A resposta final em linguagem natural é convertida em áudio WAV (`LINEAR16`) com **Text-to-Speech** (`TextToSpeechModel` — Gemini TTS).

## Casos de uso, Tools e endpoints REST

### Sessões de estudo (`/sessions`)

| Ação | Tool `@Tool` | Endpoint REST |
|---|---|---|
| Registrar sessão de estudo | `register-study-session` | `POST /sessions` |
| Listar sessões (geral, por tópico ou por tema) | `list-study-sessions-by-topic` | `GET /sessions?topic=SPRING_AI&themeId={uuid}` |
| Remanejar sessão para outro tópico/tema | `reassign-study-session` | `PATCH /sessions/{id}/classification` |
| Resumo semanal (últimos 7 dias) | `get-weekly-study-summary` | `GET /sessions/summary/weekly?referenceDate=AAAA-MM-DD` |
| Processar comando de voz (STT → LLM → TTS) | Todas as 5 `@Tool`s acima | `POST /sessions/ai` (`multipart/form-data`, campo `file`) |

### Catálogo dinâmico de tópicos e temas (`/topics`)

Os tópicos não são fixos em código: ficam persistidos no MySQL e são inicializados automaticamente na subida da aplicação (`TopicCatalogInitializer`) com 8 tópicos padrão: `JAVA`, `SPRING_BOOT`, `SPRING_AI`, `DATABASE`, `ARCHITECTURE`, `SECURITY`, `DEVOPS` e `OTHER`.

| Ação | Tool `@Tool` | Endpoint REST |
|---|---|---|
| Listar tópicos e temas | `list-topics-and-themes` | `GET /topics` |
| Criar tópico customizado (gera código slug automático) | — | `POST /topics` |
| Remover tópico customizado (move sessões para `OTHER`) | — | `DELETE /topics/{code}` |
| Adicionar tema em um tópico | — | `POST /topics/{code}/themes` |
| Editar tema ou movê-lo para outro tópico | — | `PATCH /topics/{code}/themes/{themeId}` |
| Remover tema (limpa vínculo nas sessões) | — | `DELETE /topics/{code}/themes/{themeId}` |

> O tópico padrão `OTHER` (Outro) não pode ser removido e funciona como fallback automático quando um comando de voz cita um assunto sem tópico correspondente no catálogo.

## Melhorias e diferenciais em relação ao projeto base

- **Domínio autoral** (**Diário de Estudos Técnicos**), mantendo os padrões arquiteturais da trilha (`domain`, `application`, `infrastructure`).
- **Integração com Google Gemini** via starters oficiais do Spring AI `2.1.1` (`ChatClient`, `TranscriptionModel` e `TextToSpeechModel`).
- **5 ferramentas de Tool Calling** reutilizando diretamente os casos de uso da camada `application`.
- **Catálogo dinâmico de tópicos e temas**, permitindo criar, editar, mover e excluir categorias sem alterar código, com fallback seguro para `OTHER`.
- **Interpretação de datas em português** (`StudyDateParser` + `{today}`, `{todayWeekday}` e `{recentCalendar}` no prompt) aceitando expressões como *"hoje"*, *"ontem"*, *"anteontem"*, *"há 3 dias"*, dias da semana e datas explícitas (`25/12/2026`, `2026-12-20`).
- **Validações de domínio explícitas** (duração entre 1 e 1440 min, descrição e tópico obrigatórios, bloqueio de datas futuras, validação de cor `#RRGGBB` e vínculo tema/tópico) com tratamento global de erros (`GlobalExceptionHandler`).
- **Cálculos determinísticos em Java** no resumo semanal (total em minutos, horas com arredondamento `HALF_UP`, distribuição por tópico e tópico menos estudado), evitando alucinações numéricas do modelo.
- **Testes unitários** de domínio e casos de uso executáveis **sem** Docker e **sem** chave de API externa.

## Arquitetura do projeto

```text
src/main/java/dio/jornadaestudo/
  domain/
    StudySession, StudySessionId, StudyTopic, StudyTheme,
    DomainValidationException, StudySessionRepository,
    StudyTopicRepository, StudyThemeRepository
  application/
    Use cases (@Tool e/ou REST), StudyDateParser,
    input/ e output/ (records)
  infrastructure/
    http/
      StudySessionController, TopicController,
      GlobalExceptionHandler, CorsConfig, request/, response/
    persistence/
      TopicCatalogInitializer, entity/, repository/
src/main/resources/
  application.properties
  prompts/system-message.st
```

## Tecnologias usadas

- **Java 21 LTS** + **Gradle (Wrapper 9.4.1)**
- **Spring Boot 4.2.1** (`web`, `data-jpa`, `validation`, `docker-compose`)
- **Spring AI 2.1.1** (`spring-ai-starter-model-google-genai`, `-transcription`, `-tts`)
- **MySQL 9.6** (via `compose.yml`, porta `3307:3306`)
- **Lombok**, **JUnit 5** e **AssertJ**
- **CORS configurável** (`CORS_ALLOWED_ORIGINS`, padrão `http://localhost:5173`) para consumo por um frontend separado (ex.: React + Vite)

## Como executar

### Pré-requisitos

- Java 21+
- Docker (para subir o MySQL automaticamente via `spring-boot-docker-compose`)
- Chave da API do Google AI Studio (`GEMINI_API_KEY`) — gere em <https://aistudio.google.com/apikey>

### 1. Configure as variáveis de ambiente

Você pode definir no terminal ou criar um arquivo `.env` na raiz com base em [`.env.example`](.env.example).

No PowerShell (Windows):
```powershell
$env:GEMINI_API_KEY="sua_chave_aqui"
```

No Linux/macOS:
```bash
export GEMINI_API_KEY="sua_chave_aqui"
```

*(Opcional)* Para liberar outro endereço de frontend no CORS:
```powershell
$env:CORS_ALLOWED_ORIGINS="http://localhost:5173"
```

> **Dica no Windows:** evite rodar o Gradle dentro de pastas com acento ou sincronizadas pelo OneDrive, pois o worker de testes do Gradle/JVM pode falhar com `ClassNotFoundException` ou bloqueio de arquivos em `build/`. Prefira um caminho simples como `C:\dev\jornada-de-estudo`.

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
    "durationMinutes": 45,
    "studiedOn": "2026-12-29"
  }'
```

*(O campo `studiedOn` é opcional; se omitido, assume a data de hoje. `themeId` também é opcional.)*

### Listar sessões (todas, por tópico ou por tema)

```bash
curl "http://localhost:8080/sessions"
curl "http://localhost:8080/sessions?topic=SPRING_AI"
curl "http://localhost:8080/sessions?topic=SPRING_AI&themeId=<uuid-do-tema>"
```

### Remanejar uma sessão

```bash
curl -X PATCH http://localhost:8080/sessions/<uuid-da-sessao>/classification \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "JAVA",
    "themeId": null
  }'
```

### Consultar resumo semanal

```bash
curl "http://localhost:8080/sessions/summary/weekly"
curl "http://localhost:8080/sessions/summary/weekly?referenceDate=2026-12-29"
```

### Gerenciar tópicos e temas

```bash
curl "http://localhost:8080/topics"

curl -X POST http://localhost:8080/topics \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Inglês Técnico",
    "description": "Leitura de documentação e listening",
    "color": "#2563eb"
  }'

curl -X POST http://localhost:8080/topics/SPRING_AI/themes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tool Calling",
    "description": "Chamada de funções Java pelo modelo"
  }'
```

### Enviar um comando de voz

Grave um áudio curto (ex.: *"Estudei 1 hora de banco de dados ontem sobre índices no MySQL"*) e envie:

```bash
curl -X POST http://localhost:8080/sessions/ai \
  -F "file=@comando.m4a" \
  --output resposta.wav
```

Exemplos de comandos suportados:
- *"Estudei 45 minutos de Spring AI hoje sobre Tool Calling."*
- *"Estudei 1 hora e meia de arquitetura anteontem."*
- *"Mostra minhas sessões de Java."*
- *"Quanto estudei nesta semana e qual tópico está mais parado?"*
- *"Move minha última sessão de Outro para Java."*

## O que aprendi

- Como integrar LLMs, transcrição de áudio (STT) e síntese de voz (TTS) sem acoplar o domínio ao provedor de IA.
- Como reutilizar os mesmos casos de uso tanto em endpoints REST quanto em `@Tool` (Tool Calling).
- Como enriquecer o prompt de sistema em tempo de execução com catálogo real do banco e calendário relativo para melhorar a precisão do modelo.
- A importância de validar invariantes no domínio e manter cálculos críticos em código determinístico (fora do LLM).
- Diferenças práticas entre provedores no Spring AI (por exemplo, o Gemini TTS gera áudio em formato `LINEAR16`/WAV, não MP3).

## Próximos passos planejados

- Persistir histórico de auditoria das interações de voz (texto transcrito, ferramentas acionadas, resposta e timestamp).
- Adicionar meta semanal de horas e alerta de progresso.
- Documentar endpoints com Spring REST Docs ou OpenAPI/Swagger e proteger a API com Spring Security.
