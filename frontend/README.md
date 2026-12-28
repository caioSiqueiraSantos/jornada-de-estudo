# Frontend — Jornada de Estudo (React + Vite + TypeScript)

Base inicial preparada para consumir a API Spring Boot (`http://localhost:8080`).

## Scripts

```powershell
cd frontend
npm install
npm run dev       # http://localhost:5173
npm run typecheck # valida tipos TypeScript
npm run build     # build de produção em dist/
```

## Estrutura

```text
frontend/src/
  types/study.ts        -> contratos TypeScript espelhando os DTOs do backend
  services/studyApi.ts  -> cliente HTTP tipado para /sessions e /sessions/ai
  App.tsx               -> esqueleto funcional (resumo, upload de voz, cadastro manual e lista)
```

## Próximos passos sugeridos

- Adicionar gravação direta do microfone com `MediaRecorder` em `App.tsx` (reaproveitando `sendVoiceCommand`).
- Quebrar `App.tsx` em componentes menores (`SummaryCards`, `VoiceRecorder`, `SessionForm`, `SessionList`).
- Adicionar gráfico simples de minutos por tópico usando `summary.minutesByTopic`.
