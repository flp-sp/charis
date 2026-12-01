# 0006 — Dados de exemplo no instalador

## Contexto

Até a fase 9, as bíblias de exemplo existiam apenas em `data/` no repositório e o
primeiro uso sempre pedia ao usuário que escolhesse as pastas de bíblias e de notas.
Com instaladores, uma instalação limpa não teria nenhuma bíblia para abrir antes de o
usuário encontrar ou importar um arquivo.

## Decisão

Os `.json` de `data/` são embarcados como recursos do app (`bundle.resources`). No
primeiro uso, quando ainda não existe `config.json`, o app copia os exemplos para
`<pasta-de-dados>/bibles`, cria `<pasta-de-dados>/notes` e grava os dois caminhos no
config antes de exibir o diálogo.

O diálogo de primeira execução continua existindo, com as pastas preenchidas e
editáveis. A cópia não sobrescreve arquivos existentes, e configs já existentes não
são tocados.

## Consequências

- Uma instalação nova já abre `en_kjv`, João 3, com a aba Notas.
- As pastas copiadas continuam sendo pastas externas normais: o usuário pode
  importar versões, trocar os caminhos em Configurações e editar as notas.
- Se a cópia falhar, o app mantém os caminhos vazios e volta ao fluxo de escolha de
  pastas, sem bloquear o uso.
- O instalador cresce aproximadamente 12 MB por causa das bíblias; o `data/` do
  repositório continua somente leitura.
- Builds de desenvolvimento leem `data/` diretamente do repositório.
