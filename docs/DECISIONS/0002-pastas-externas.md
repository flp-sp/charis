# 0002 — Pastas externas

## Contexto

As bíblias somam vários megabytes e as notas devem ser arquivos legíveis fora do
app. Guardar tudo no armazenamento interno do navegador não atende.

## Decisão

Bíblias e notas ficam em pastas externas escolhidas pelo usuário por diálogo. Os
caminhos absolutos são salvos no arquivo de configuração. O app lê e grava
diretamente nessas pastas.

## Consequências

- Sem `localStorage`/IndexedDB para bíblias ou notas.
- O usuário controla backup e organização dos arquivos.
- O app precisa tratar pasta ausente, sem permissão e alterações externas.
- Notas usam `<pasta-de-notas>/<abbrev>/<capitulo>.md`.
