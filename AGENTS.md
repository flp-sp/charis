# AGENTS.md

Instruções para agentes de código que trabalharem no `χάρις`.

## O que é o projeto

App desktop de estudo bíblico com duas colunas de bíblia, uma sidebar de navegação e
notas em markdown por capítulo. Nome exibido `χάρις`; pacote e pastas `charis`.

## Leia antes de implementar

1. `CONTEXT.md` — visão, branding, glossário e fora de escopo.
2. `docs/SDD.md` — fluxo de specs e convenções.
3. `docs/ROADMAP.md` — fase atual e commit correspondente.
4. A spec da funcionalidade em `docs/SPECS/`.
5. `docs/DECISIONS/` — decisões arquiteturais.

A spec é a fonte da verdade. **Não infira requisitos**: se algo não estiver
documentado, pergunte ao usuário antes de implementar.

## Stack e estrutura

- Tauri (Rust) + React + TypeScript.
- Alvos: Windows e Linux. Sem macOS nesta fase.
- Código na raiz: `src/` (UI) e `src-tauri/` (núcleo).
- Documentação em português; identificadores de código em inglês.
- Arquivos em ASCII minúsculo; use `charis` onde o grego for problema.

Estrutura planejada após a Fase 1:

```
src/                 React + TypeScript
src-tauri/           Rust, comandos e configuração
docs/                SDD, specs, decisões e roadmap
data/                bíblias de exemplo (somente leitura)
CONTEXT.md
AGENTS.md
```

## Regras invioláveis

- **Sem `localStorage`/IndexedDB** para bíblias, notas ou estado (ADR 0002/0005).
- **Bíblias**: pasta externa; label = nome do arquivo sem `.json`; somente leitura.
- **Notas**: `<pasta-de-notas>/<abbrev>/<capitulo>.md`, markdown puro, por capítulo,
  compartilhadas entre versões.
- **Sem sincronização** entre as colunas (ADR 0004).
- **Configurações** de tema, idioma e pastas no menu do app, não na sidebar.
- **Não altere** os arquivos em `data/`.
- **Sem testes automatizados** nesta fase; sem tags de versão.
- **Não faça commits** por conta própria; o autor do projeto executa os commits.

## Dados da bíblia

Formato esperado (array de 66 livros):

```json
[
  {
    "abbrev": "gn",
    "name": "Gênesis",
    "chapters": [["versículo 1", "versículo 2"]]
  }
]
```

- Número do versículo = índice + 1.
- Validação: 66 livros, `abbrev`/`name` não vazios, `chapters` como `string[][]`.
- A primeira execução abre `en_kjv`, `jo`, capítulo 3 no meio e a direita em Notas.

## Comportamento esperado

- Sidebar expandida na primeira execução; destino padrão `Meio`.
- Livros/capítulos da sidebar usam a versão do meio.
- Clicar no número do versículo copia `Livro Cap:Vers (versão)`.
- `[[jo 3:16]]` e `[[João 3:16]]` abrem a referência no meio.
- Aba Notas mostra a nota do capítulo do meio.
- Alterações externas recarregam ao focar; edição suja prevalece.
- Pasta ausente/inválida pede outra pasta.

## Config

Arquivo `config.json` na pasta de dados do app, com `schemaVersion`, `ui`, `paths`,
`middle`, `right`, `window` e `sidebarCollapsed`. Ver
`docs/SPECS/persistencia-e-config.md`. Gravação atômica e backup `config.bak` para
arquivo corrompido.

## Git

- Trunk-based: commits direto na `main`.
- Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
- Descrição em português.
- Um commit por fase do `docs/ROADMAP.md`.
- Sem tags.

## Ao concluir uma fase

1. Conferir os critérios de aceite da spec.
2. Atualizar `Status` das specs para `implementado`.
3. Marcar a fase no `docs/ROADMAP.md`.
4. Informar o comando de commit sugerido ao usuário.
