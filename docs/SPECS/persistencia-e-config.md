# Especificação

- Nome: Persistência e configuração
- Descrição: Descreve o arquivo de configuração, pastas externas e ciclo de vida do estado
- Status: implementado
- Documentos relacionados: `tela-principal.md`, `sidebar-esquerda.md`, `notas.md`, `parse-show-bible.md`, `distribuicao.md`

## Contexto

O app é 100% local e não usa `localStorage`. O estado precisa sobreviver a reinícios
e os dados do usuário ficam em pastas externas escolhidas por ele.

## Objetivo

Persistir configuração e estado em um JSON local, com gravação atômica, e definir o
comportamento para pastas ausentes e arquivos alterados fora do app.

## Requisitos funcionais

- RF1: a configuração fica em um arquivo `config.json` na pasta de dados do app
  (diretório de configuração do Tauri).
- RF2: o arquivo usa o schema abaixo, com `schemaVersion` para migrações futuras.
- RF3: a gravação é atômica (arquivo temporário + renomeação).
- RF4: na primeira execução, o app pergunta o idioma (`pt-BR` ou `en`) e pede
  confirmação das pastas de bíblias e de notas por diálogo.
- RF5: sem pastas configuradas, o app não tenta ler dados até que sejam escolhidas.
- RF6: a primeira execução grava: meio em `en_kjv/jo/3`, direita na aba `Notas`,
  tema claro, sidebar expandida.
- RF7: se uma pasta não existir ou não for legível na abertura, o app pede outra.
- RF8: se o usuário cancelar o diálogo, o app mostra um estado vazio e permite
  configurar as pastas pelo menu.
- RF9: alterações em `.json` e `.md` são recarregadas ao focar a janela.
- RF10: config corrompido é renomeado para `config.bak` e recriado com os padrões,
  com aviso ao usuário.
- RF11: mudanças de estado são gravadas com debounce para evitar escritas excessivas.
- RF12: sem `config.json`, o app copia as bíblias de exemplo para
  `<pasta-de-dados>/bibles`, cria `<pasta-de-dados>/notes` e grava os caminhos no
  config; a cópia não sobrescreve arquivos existentes.

## Schema

```json
{
  "schemaVersion": 1,
  "ui": {
    "language": "pt-BR",
    "theme": "light"
  },
  "paths": {
    "bibles": "caminho/absoluto",
    "notes": "caminho/absoluto"
  },
  "middle": {
    "version": "en_kjv",
    "book": "jo",
    "chapter": 3
  },
  "right": {
    "tab": "notes",
    "version": "en_kjv",
    "book": "jo",
    "chapter": 3
  },
  "window": {
    "width": 1280,
    "height": 800,
    "x": null,
    "y": null,
    "maximized": false
  },
  "sidebarCollapsed": false,
  "sidebarTarget": "middle",
  "rightInitialized": false
}
```

- `ui.language`: `pt-BR` ou `en`.
- `ui.theme`: `light` ou `dark`.
- `paths.*`: caminhos absolutos.
- `middle` e `right`: estado de cada coluna; `right.tab`: `bible` ou `notes`.
- `sidebarTarget`: coluna que recebe a seleção da sidebar (`middle` ou `right`).
- `rightInitialized`: indica se a coluna da direita já recebeu estado próprio de Bíblia.
- `window.x`/`y`: `null` quando o sistema decide a posição.

## Requisitos não funcionais

- RNF1: nenhum dado do usuário em `localStorage`, IndexedDB ou nuvem.
- RNF2: o config é legível e editável manualmente.
- RNF3: falhas de leitura/gravação não podem causar perda silenciosa de notas.

## Design e decisões

- Configuração local em JSON (ADR 0005).
- Pastas externas (ADR 0002).
- Bíblias de exemplo embarcadas e copiadas no primeiro uso (ADR 0006). Em builds de
  desenvolvimento a origem é `data/` no repositório; em builds empacotados é o
  diretório de recursos do app.
- Gravações do config usam debounce de 250 ms; o rastreamento da janela usa
  500 ms (notas têm debounce próprio de 700 ms).
- Configurações de tema, idioma e pastas ficam no menu do app, não na sidebar.
- A janela é restaurada pelo núcleo antes de ser exibida, com mínimo de 1024×600.
- Redimensionamento e movimento são gravados com debounce de 500 ms; o fechamento
  grava o estado medido antes de destruir a janela, preservando a geometria normal
  quando maximizada.
- `check_folder` valida existência, tipo diretório e legibilidade; o modal de
  recuperação usa esse comando para decidir quando fechar.
- Ao focar a janela, bíblias e a lista de livros são relidas; a nota só recarrega
  quando não há edição pendente.

## Critérios de aceite

- [x] CA1: fechar e reabrir restaura tema, idioma, caminhos, colunas, janela e sidebar.
- [x] CA2: o config é criado na primeira execução com os valores padrão e os
  caminhos das pastas de exemplo.
- [x] CA3: apagar uma pasta e reabrir dispara o diálogo de escolha.
- [x] CA4: cancelar o diálogo mostra estado vazio sem travar.
- [x] CA5: um config inválido vira `config.bak` e o app inicia com padrões.
- [x] CA6: alterar um `.json`/`.md` fora do app e focar a janela reflete a mudança.
- [x] CA7: gravações são atômicas e não deixam JSON pela metade.
- [x] CA8: uma instalação limpa já abre com as bíblias de exemplo e as pastas
  criadas, sem exigir cópia manual.

## Tarefas

- [x] T1: definir tipos e schema do config.
- [x] T2: implementar leitura/gravação atômica.
- [x] T3: implementar padrões e primeira execução.
- [x] T4: implementar fluxo de pasta inválida/cancelada.
- [x] T5: implementar backup de config corrompido.
- [x] T6: implementar debounce de gravação.
- [x] T7: implementar recarga ao focar.
- [x] T8: semear as bíblias de exemplo na primeira execução.

## Riscos

- R1: concorrência entre autosave de notas e gravação do config; arquivos separados.
- R2: perda de estado se o app fechar durante uma gravação; gravação atômica cobre.
- R3: caminhos inválidos em sistemas diferentes (Windows/Linux); normalizar na leitura.
