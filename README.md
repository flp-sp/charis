# χάρις (charis)

App desktop de estudo bíblico com duas colunas de bíblia, navegação lateral e notas
em markdown por capítulo.

- **Stack:** Tauri 2 + React 19 + TypeScript + Vite.
- **Alvos:** Windows e Linux.
- **Dados:** 100% locais, em pastas escolhidas pelo usuário.
- **Status:** desenvolvimento inicial (Fase 1 — scaffold).

## Pré-requisitos

### Comum

- Node.js 22 ou superior.
- Rust stable (via `rustup`).
- Git.

### Linux (Fedora)

```bash
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file \
  libappindicator-gtk3-devel librsvg2-devel libxdo-devel
sudo dnf group install "C Development Tools and Libraries"
```

### Windows

- Microsoft C++ Build Tools.
- WebView2 Runtime.
- Rust stable com toolchain MSVC.

## Desenvolvimento

```bash
npm install
npm run tauri dev
```

O comando sobe o Vite em `http://localhost:1420` e abre a janela do Tauri.

### Somente frontend

```bash
npm run dev
```

### Verificações

```bash
npm run build                    # TypeScript + build do Vite
cd src-tauri && cargo check      # checagem do núcleo Rust
npx tauri build --debug --no-bundle   # compila o binário sem instalador
```

Empacotamento (instaladores) fica para uma fase futura; `bundle.active` está `false`.

## Estrutura

```
src/                 interface React + TypeScript
src/main.tsx         entrada da UI
src/App.tsx          shell, colunas e banners
src/styles.css       estilos e temas claro/escuro
src/components/      diálogos de primeira execução e configurações
src/lib/api.ts       comandos Tauri tipados
src/lib/config.tsx   carregamento e persistência do config
src/lib/i18n.tsx     traduções pt-BR/en
src/lib/types.ts     tipos compartilhados com o Rust
src-tauri/           núcleo Rust e configuração do Tauri
src-tauri/src/       comandos, menu e inicialização
src-tauri/icons/     ícones do app
data/                bíblias de exemplo (somente leitura)
docs/                SDD, specs, decisões e roadmap
CONTEXT.md           visão e glossário
AGENTS.md            instruções para agentes de código
```

## Documentação

- `docs/SDD.md` — fluxo de specs e convenções.
- `docs/ROADMAP.md` — fases e commits.
- `docs/SPECS/` — especificações por funcionalidade.
- `docs/DECISIONS/` — decisões arquiteturais.

## Próximas fases

1. Camada de dados e configuração.
2. Shell, i18n, tema e menu.
3. Sidebar.
4. Painéis de bíblia.
5. Notas.
6. Importação de bíblias.
7. Resiliência e recarga.
8. Fechamento.
