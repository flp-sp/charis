# 0003 — Notas em markdown

## Contexto

As notas precisam de formatação rica durante a edição, mas devem continuar
portáveis e legíveis sem o app.

## Decisão

Cada nota é um arquivo `.md` puro, por capítulo, compartilhado entre versões.
A renderização híbrida (WYSIWYG com sintaxe esmaecida) é apenas uma camada visual
sobre o texto-fonte. Referências bíblicas usam `[[livro cap:vers]]`.

## Consequências

- O arquivo pode ser editado em qualquer editor externo.
- O editor precisa preservar o markdown exato, sem converter para formato proprietário.
- O parser de `[[ ]]` é uma extensão do app e deve degradar para texto quando inválido.
- Autosave grava o texto-fonte com debounce.
