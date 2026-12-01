# 0005 — Configuração local em JSON

## Contexto

O app precisa persistir tema, idioma, caminhos, estado das colunas, janela e sidebar
sem servidor e sem `localStorage`.

## Decisão

Usar um único `config.json` na pasta de dados do app (diretório de configuração do
Tauri), com `schemaVersion` e gravação atômica. Configurações de tema, idioma e
pastas ficam no menu do app.

## Consequências

- O arquivo é legível e editável manualmente.
- Mudanças de schema exigem migração a partir de `schemaVersion`.
- Config corrompido é preservado como `config.bak` e recriado com padrões.
- O estado é gravado com debounce para evitar escritas excessivas.
