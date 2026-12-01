# Especificação

- Nome: Notas
- Descrição: Descreve como as notas são editadas, armazenadas e referenciadas
- Status: implementado
- Documentos relacionados: `tela-principal.md`, `persistencia-e-config.md`, `parse-show-bible.md`

## Contexto

O usuário estuda um capítulo e escreve anotações em markdown. As notas precisam
continuar sendo arquivos `.md` legíveis fora do app e compartilhadas entre versões.

## Objetivo

Editar notas markdown por capítulo com renderização híbrida, autosave e referências
bíblicas clicáveis, sem perder o texto-fonte.

## Requisitos funcionais

- RF1: cada nota pertence a um capítulo, identificado por `abbrev` + número do capítulo.
- RF2: a nota é compartilhada entre todas as versões da bíblia.
- RF3: a nota é salva em `<pasta-de-notas>/<abbrev>/<capitulo>.md`.
- RF4: a pasta do livro e o arquivo são criados automaticamente ao salvar.
- RF5: a aba Notas exibe a nota do capítulo atualmente aberto na coluna do meio.
- RF6: trocar o capítulo do meio troca a nota exibida.
- RF7: o editor é markdown híbrido: exibe o texto formatado enquanto a sintaxe
  (`**`, `#`, `[[ ]]` etc.) fica oculta ou esmaecida nas linhas fora do cursor.
- RF8: ao posicionar o cursor em um trecho formatado, a sintaxe bruta reaparece
  para edição; ao sair, volta a ser renderizada.
- RF9: o arquivo salvo é markdown puro, sem formato proprietário.
- RF10: o salvamento é automático em tempo real, com debounce.
- RF11: `[[referência]]` aceita abbrev e nome do livro, por exemplo
  `[[jo 3:16]]` e `[[João 3:16]]`.
- RF12: clicar em uma referência abre o livro/capítulo na coluna do meio e
  destaca o versículo quando possível.
- RF13: referências inválidas permanecem como texto normal.
- RF14: se o arquivo for alterado no disco e o editor não tiver alterações
  pendentes, a recarga ao focar atualiza o conteúdo.
- RF15: se o editor tiver alterações pendentes, a versão local prevalece até o
  próximo salvamento.

## Requisitos não funcionais

- RNF1: o autosave não deve gravar a cada tecla; usar debounce.
- RNF2: falhas de escrita devem ser exibidas ao usuário e não descartar o texto em memória.
- RNF3: o editor deve funcionar com notas vazias e notas grandes.
- RNF4: o conteúdo do arquivo é a fonte da verdade.

## Design e decisões

- Notas em markdown puro (ADR 0003).
- Editor escolhido na implementação; a referência é CodeMirror 6 com decorações.
- O autosave usa debounce de 700 ms.
- Ao fechar a janela, uma gravação de nota pendente é concluída antes de destruir a
  janela.
- O parser de `[[ ]]` resolve o livro pelo `abbrev` ou pelo `name` da versão do meio,
  sem diferenciar maiúsculas/minúsculas.
- O caminho usa `abbrev` em minúsculas e o número do capítulo sem zero à esquerda.

## Critérios de aceite

- [x] CA1: escrever em uma nota cria o arquivo no caminho correto.
- [x] CA2: fechar e reabrir o app mantém o conteúdo da nota.
- [x] CA3: a mesma nota aparece ao trocar a versão da bíblia.
- [x] CA4: trocar o capítulo do meio mostra a nota do novo capítulo.
- [x] CA5: digitar formatação mostra o texto renderizado fora do cursor e a sintaxe
  no trecho em edição.
- [x] CA6: o arquivo `.md` aberto em um editor externo mostra o markdown puro.
- [x] CA7: `[[jo 3:16]]` e `[[João 3:16]]` abrem João 3 no meio.
- [x] CA8: uma referência inexistente não gera erro.
- [x] CA9: alteração externa com editor limpo é recarregada ao focar.
- [x] CA10: alteração externa com editor sujo não sobrescreve o texto local.

## Tarefas

- [x] T1: implementar resolução e criação do caminho da nota.
- [x] T2: implementar leitura/gravação de `.md`.
- [x] T3: implementar o editor híbrido.
- [x] T4: implementar autosave com debounce.
- [x] T5: implementar referências `[[ ]]` e navegação no meio.
- [x] T6: seguir o capítulo do meio.
- [x] T7: implementar recarga ao focar com proteção de edição suja.
- [x] T8: implementar mensagens de erro de escrita.

## Riscos

- R1: editor híbrido é a parte mais complexa; validar cedo na fase 6.
- R2: colisão entre autosave e recarga externa; a regra RF14/RF15 cobre o caso.
- R3: markdown puro precisa continuar válido fora do app.
