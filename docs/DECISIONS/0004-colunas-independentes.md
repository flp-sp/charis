# 0004 — Colunas independentes

## Contexto

A tela tem duas colunas de conteúdo e o usuário pode querer comparar versões ou
estudar um capítulo enquanto consulta outro.

## Decisão

As colunas do meio e da direita têm versão, livro, capítulo, scroll e seleção
independentes. Não há sincronização de scroll, versículo selecionado ou capítulo.
A seleção da sidebar escolhe explicitamente a coluna de destino, com o meio como
padrão.

## Consequências

- O estado é salvo separadamente por coluna no config.
- A sidebar precisa indicar claramente a coluna de destino.
- A coluna da direita alterna entre Bíblia e Notas sem afetar o meio.
- Não implementar qualquer sincronização automática entre colunas.
