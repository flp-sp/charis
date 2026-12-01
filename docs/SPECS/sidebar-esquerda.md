# Especificação

- Nome: Sidebar esquerda
- Descrição: Descreve a sidebar de navegação e suas funções
- Status: especificado
- Documentos relacionados: `tela-principal.md`, `parse-show-bible.md`, `persistencia-e-config.md`

## Contexto

A sidebar concentra a navegação: escolher a versão, o livro, o capítulo e em qual
coluna a seleção será aplicada. Configurações do app não ficam aqui.

## Objetivo

Permitir que o usuário abra qualquer livro/capítulo em qualquer uma das duas colunas
de conteúdo, com o meio como destino padrão, e que a sidebar possa ser recolhida.

## Requisitos funcionais

- RF1: a sidebar pode ser recolhida e expandida.
- RF2: na primeira execução ela abre expandida.
- RF3: o estado recolhida/expandida persiste no config.
- RF4: a sidebar contém, nesta ordem: seletor de coluna de destino, seletor de
  versão, seletor de livro e seletor de capítulo.
- RF5: o seletor de coluna de destino oferece `Meio` e `Direita`, com `Meio` como padrão.
- RF6: a lista de livros usa os nomes da versão atualmente carregada na coluna do meio.
- RF7: a lista de capítulos corresponde ao livro selecionado na versão do meio.
- RF8: o seletor de versão lista todas as bíblias válidas da pasta configurada.
- RF9: aplicar uma seleção atualiza imediatamente a coluna de destino.
- RF10: se a coluna de destino for a direita e ela estiver na aba Notas, aplicar a
  seleção muda a direita para a aba Bíblia.
- RF11: versão, livro, capítulo e coluna de destino da última seleção persistem no config.
- RF12: a sidebar não contém tema, idioma ou caminhos; isso fica no menu do app.

## Requisitos não funcionais

- RNF1: a sidebar não deve ocupar a largura das colunas de conteúdo quando recolhida.
- RNF2: a seleção deve refletir o estado real da coluna de destino ao reabrir o app.
- RNF3: a interface da sidebar é traduzida em pt-BR e en.

## Design e decisões

- A seleção é identificada por `abbrev` do livro e índice do capítulo (base 1).
- Os nomes exibidos vêm da versão do meio; a versão de destino pode ser diferente.
- Se a versão de destino não tiver o capítulo escolhido, a coluna exibe uma mensagem
  de capítulo indisponível em vez de quebrar.
- O estado fica em `persistencia-e-config.md`.

## Critérios de aceite

- [ ] CA1: na primeira execução a sidebar abre expandida com destino `Meio`.
- [ ] CA2: escolher livro/capítulo com destino `Meio` atualiza apenas a coluna do meio.
- [ ] CA3: escolher com destino `Direita` atualiza a coluna da direita e a coloca na aba Bíblia.
- [ ] CA4: a lista de livros acompanha a versão da coluna do meio.
- [ ] CA5: recolher a sidebar e reabrir o app mantém o estado recolhido.
- [ ] CA6: a última seleção é restaurada ao reabrir o app.
- [ ] CA7: trocar a versão de destino não altera a versão do meio.

## Tarefas

- [ ] T1: implementar os quatro seletores.
- [ ] T2: implementar o destino padrão `Meio`.
- [ ] T3: sincronizar listas de livros/capítulos com a versão do meio.
- [ ] T4: persistir e restaurar o estado.
- [ ] T5: implementar recolher/expandir.
- [ ] T6: implementar a troca para a aba Bíblia ao aplicar na direita.

## Riscos

- R1: versões importadas com nomes de livros diferentes podem confundir; os nomes
  do meio são a referência visual.
- R2: capítulo inexistente na versão de destino precisa de tratamento explícito.
