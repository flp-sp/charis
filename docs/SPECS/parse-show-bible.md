# Especificação

- Nome: Montar capítulo
- Descrição: Descreve como as bíblias são carregadas, validadas e renderizadas
- Status: implementado
- Documentos relacionados: `tela-principal.md`, `sidebar-esquerda.md`, `importacao-de-biblias.md`, `persistencia-e-config.md`

## Contexto

As bíblias vêm de arquivos `.json` em uma pasta externa. O app precisa listar as
versões disponíveis, validar o formato e renderizar um capítulo por coluna.

## Objetivo

Ler qualquer bíblia válida da pasta configurada e exibir livro/capítulo em cada
coluna de conteúdo, com versículos numerados e referência copiável.

## Requisitos funcionais

- RF1: a pasta de bíblias é externa e escolhida por diálogo; o caminho fica no config.
- RF2: o app lista todos os arquivos `.json` válidos da pasta.
- RF3: o label da versão é o nome do arquivo sem `.json`.
- RF4: o formato esperado é um array de 66 livros:
  `{ "abbrev": string, "name": string, "chapters": string[][] }`.
- RF5: uma bíblia inválida é ignorada na listagem e reportada ao usuário.
- RF6: cada coluna de conteúdo exibe um livro e um capítulo por vez.
- RF7: o número do versículo é o índice do array + 1.
- RF8: o número do versículo é clicável.
- RF9: clicar no número copia a referência no formato
  `Livro Cap:Vers (versão)`, por exemplo `João 3:16 (pt_naa)`.
- RF10: o nome do livro e o label da versão usados na cópia são os da coluna clicada.
- RF11: as colunas do meio e da direita têm versão, livro, capítulo, scroll e
  seleção independentes; não há sincronização.
- RF12: a primeira execução abre `en_kjv`, livro `jo`, capítulo 3 no meio.
- RF13: se a coluna da direita for alternada para Bíblia pela primeira vez, ela
  copia versão, livro e capítulo do meio e passa a ter estado próprio.
- RF14: o capítulo e o livro de cada coluna persistem no config.
- RF15: se o capítulo não existir na versão da coluna, exibir mensagem de
  capítulo indisponível.

## Requisitos não funcionais

- RNF1: carregar apenas o capítulo necessário para renderizar, sem bloquear a UI.
- RNF2: não manter os JSONs em `localStorage`.
- RNF3: bíblias são somente leitura; o app não altera os arquivos originais.
- RNF4: a renderização deve suportar capítulos longos com scroll próprio.

## Design e decisões

- Bíblias e notas em pastas externas (ADR 0002).
- Colunas independentes (ADR 0004).
- O config guarda `{ version, book, chapter }` por coluna.
- A validação exige 66 livros, `abbrev` e `name` não vazios e `chapters` como
  arrays de strings.
- O app não reordena nem traduz os livros; usa a ordem e os nomes do arquivo.
- O config guarda `rightInitialized`; enquanto falso, a primeira troca da direita para
  a aba Bíblia copia o estado do meio. Seleções feitas pela sidebar na direita também
  marcam o estado como inicializado.

## Critérios de aceite

- [x] CA1: as três bíblias de `data/` aparecem com labels `en_kjv`, `pt_bkj` e `pt_naa`.
- [x] CA2: João 3 renderiza 36 versículos numerados em `pt_naa`.
- [x] CA3: clicar em um versículo copia no formato definido.
- [x] CA4: rolar a coluna do meio não move a coluna da direita.
- [x] CA5: trocar o capítulo do meio não altera a direita.
- [x] CA6: as colunas podem usar versões diferentes.
- [x] CA7: um JSON inválido na pasta não quebra o app e gera aviso.
- [x] CA8: o livro/capítulo de cada coluna é restaurado ao reabrir.
- [x] CA9: a direita vira Bíblia pela primeira vez com o estado do meio.

## Tarefas

- [x] T1: implementar listagem e leitura dos JSONs.
- [x] T2: implementar validação.
- [x] T3: implementar renderização do capítulo.
- [x] T4: implementar numeração e cópia de referência.
- [x] T5: implementar estado independente por coluna.
- [x] T6: implementar o estado inicial da direita.
- [x] T7: persistir e restaurar livro/capítulo/versão.

## Riscos

- R1: JSONs grandes; carregar por capítulo e cachear o necessário.
- R2: versões com estruturas divergentes; validação e mensagens claras.
- R3: nomes de livros diferentes entre versões ao copiar referência.
