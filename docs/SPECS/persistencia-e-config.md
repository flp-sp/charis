# Especificação

- Nome: Persistência e configuração
- Descrição: Descreve o arquivo de configuração, pastas externas e ciclo de vida do estado
- Status: especificado
- Documentos relacionados: `tela-principal.md`, `sidebar-esquerda.md`, `notas.md`, `parse-show-bible.md`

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
- RF4: na primeira execução, o app pergunta o idioma (`pt-BR` ou `en`) e solicita
  as pastas de bíblias e de notas por diálogo.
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
- O debounce exato fica na implementação (notas usam debounce próprio).
- Configurações de tema, idioma e pastas ficam no menu do app, não na sidebar.

## Critérios de aceite

- [ ] CA1: fechar e reabrir restaura tema, idioma, caminhos, colunas, janela e sidebar.
- [ ] CA2: o config é criado na primeira execução com os valores padrão.
- [ ] CA3: apagar uma pasta e reabrir dispara o diálogo de escolha.
- [ ] CA4: cancelar o diálogo mostra estado vazio sem travar.
- [ ] CA5: um config inválido vira `config.bak` e o app inicia com padrões.
- [ ] CA6: alterar um `.json`/`.md` fora do app e focar a janela reflete a mudança.
- [ ] CA7: gravações são atômicas e não deixam JSON pela metade.

## Tarefas

- [ ] T1: definir tipos e schema do config.
- [ ] T2: implementar leitura/gravação atômica.
- [ ] T3: implementar padrões e primeira execução.
- [ ] T4: implementar fluxo de pasta inválida/cancelada.
- [ ] T5: implementar backup de config corrompido.
- [ ] T6: implementar debounce de gravação.
- [ ] T7: implementar recarga ao focar.

## Riscos

- R1: concorrência entre autosave de notas e gravação do config; arquivos separados.
- R2: perda de estado se o app fechar durante uma gravação; gravação atômica cobre.
- R3: caminhos inválidos em sistemas diferentes (Windows/Linux); normalizar na leitura.
