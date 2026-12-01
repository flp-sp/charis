# Roadmap de implementação

Cada fase termina em um commit na `main` (trunk-based, Conventional Commits).
O autor do projeto executa os commits. Sem tags e sem testes automatizados nesta fase.

## Fase 0 — Documentação SDD

- [x] Criar `docs/SDD.md`, `docs/ROADMAP.md` e `docs/TEMPLATE-SPEC.md`.
- [x] Expandir specs existentes e criar `persistencia-e-config.md` e `importacao-de-biblias.md`.
- [x] Criar ADRs em `docs/DECISIONS/`.
- [x] Atualizar `CONTEXT.md`.
- [x] Criar `AGENTS.md`.

Commit: `docs: estrutura SDD média e specs preenchidas`

## Fase 1 — Scaffold Tauri + React + TS

- [x] `package.json`, Vite, `tsconfig` e scripts de desenvolvimento.
- [x] `src/` (React + TypeScript) e `src-tauri/` (Rust).
- [x] Janela básica abrindo o app React.
- [x] README de desenvolvimento com pré-requisitos.

Commit: `chore: scaffold do app Tauri com React e TypeScript`

## Fase 2 — Camada de dados e configuração

- [x] Comandos Tauri para listar e ler os `.json` da pasta de bíblias.
- [x] Validação do formato de bíblia.
- [x] Leitura e gravação atômica do config JSON na pasta de dados do app.
- [x] Tipos compartilhados entre Rust e TypeScript.

Commit: `feat: leitura de bíblias e configuração local`

## Fase 3 — Shell, i18n, tema e menu

- [x] Layout base com as três colunas.
- [x] i18n pt-BR/en com escolha na primeira execução.
- [x] Tema claro/escuro alternável e persistido.
- [x] Menu do app com configuração das pastas de bíblias e notas.

Commit: `feat: shell do app com i18n, tema e menu de configurações`

## Fase 4 — Sidebar

- [x] Recolher/expandir, expandida na primeira execução.
- [x] Seleção de coluna de destino (meio por padrão), versão, livro e capítulo.
- [x] Nomes dos livros vindos da versão da coluna do meio.
- [x] Estado persistido no config.

Commit: `feat: sidebar de seleção com estado persistido`

## Fase 5 — Painéis de bíblia

- [x] Colunas do meio e da direita independentes.
- [x] Navbar da direita alternando Bíblia/Notas.
- [x] Números de versículo clicáveis copiando `Livro Cap:Vers (versão)`.
- [x] Sem sincronização entre colunas.

Commit: `feat: painéis de bíblia independentes`

## Fase 6 — Notas

- [x] Resolver `<pasta-notas>/<abbrev>/<capitulo>.md`.
- [x] Criar pastas e arquivo ao salvar.
- [x] Editor markdown híbrido com autosave em tempo real.
- [x] `[[ ]]` abre a referência na coluna do meio.
- [x] Aba Notas exibe a nota do capítulo da coluna do meio.

Commit: `feat: notas markdown por capítulo com autosave`

## Fase 7 — Importação de bíblias

- [x] Botão de importação com seletor de arquivo.
- [x] Validação antes de copiar.
- [x] Cópia para a pasta configurada, com confirmação de sobrescrita.
- [x] Atualização da lista de versões.

Commit: `feat: importação de novas bíblias pela interface`

## Fase 8 — Resiliência e recarga

- [x] Pasta ausente/inválida pede outra pasta.
- [x] Recarga de `.json` e `.md` ao focar a janela.
- [x] Restauração de janela, sidebar e colunas.

Commit: `feat: resiliência de pastas e recarga ao focar`

## Fase 9 — Fechamento

- [x] README final de desenvolvimento.
- [x] Revisão das specs contra a implementação.
- [x] Limpeza de código e configurações.

Commit: `docs: instruções de desenvolvimento e revisão final`

## Fase 10 — Distribuição

- [x] Ativar o bundle: `.deb`, `.rpm`, `.AppImage`, NSIS e MSI.
- [x] Gerar o conjunto completo de ícones, inclusive os exigidos pelo MSI.
- [x] Empacotar `data/` e copiar as bíblias de exemplo no primeiro uso.
- [x] Workflow manual no GitHub Actions para Linux e Windows.
- [x] Documentar build, artefatos e instalação.

Commit: `feat: distribuição com instaladores Linux/Windows e bíblias de exemplo`
