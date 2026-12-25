# Treino de Viagem — A/B/C (Angular)

Aplicação PWA em **Angular 21 (LTS)** + **Tailwind CSS v3** para acompanhamento de treino de viagem (Parcelas A, B e C) com foco em isometria, cronômetro de descanso e histórico salvo localmente (`localStorage`).

## Estrutura do projeto

- `src/app/models/` — Interfaces TypeScript dos treinos, estado e histórico.
- `src/app/data/` — Dados das Parcelas A, B e C (links de vídeo em HTTPS e `restSeconds`).
- `src/app/services/` — Gerenciamento reativo com Angular Signals (`WorkoutStateService`, `TimerService`, `PwaService`, `ToastService`, `ConfirmModalService`).
- `src/app/components/` — Componentes standalone (cabeçalho, registro diário, cards de exercício, histórico/calendário, cronômetro fixo, modal PWA, modal de confirmação e toast).
- `public/` — Manifesto PWA (`manifest.webmanifest`), favicon SVG e ícones PNG (`192x192`, `512x512`, maskable e Apple Touch Icon).
- `ngsw-config.json` — Configuração do Service Worker oficial do Angular (`@angular/service-worker`).

## Requisitos

- Node.js `^20.19.0 || ^22.12.0 || ^24.0.0`

## Como rodar localmente

```bash
npm install
npm start
```

## Build de produção (PWA)

```bash
npm run build
```

Os arquivos compilados serão gerados em `dist/treino-viagem/browser`.

## Compatibilidade de dados

As chaves do `localStorage` foram mantidas idênticas à versão anterior:
- `treino_viagem_state_v1` (checks, cargas e observações)
- `treino_historico` (histórico de treinos concluídos)
