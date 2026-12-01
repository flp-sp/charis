# Especificação

- Nome: Tela principal
- Descrição: Descreve a tela principal do sistema e suas três colunas
- Status: implementado
- Documentos relacionados: `sidebar-esquerda.md`, `notas.md`, `parse-show-bible.md`, `persistencia-e-config.md`

## Contexto

A leitura e o estudo acontecem em uma única tela, com navegação à esquerda e duas
colunas de conteúdo. A tela precisa acomodar duas versões da bíblia e as notas sem
trocar de rota.

## Objetivo

Ao abrir o app, o usuário vê a sidebar, a coluna do meio com uma bíblia e a coluna
da direita com a aba escolhida, mantendo o estado entre sessões.

## Requisitos funcionais

- RF1: a tela é dividida horizontalmente em três colunas: sidebar (esquerda),
  coluna do meio e coluna da direita.
- RF2: a sidebar é retrátil e pode ser recolhida ou expandida.
- RF3: a coluna do meio sempre exibe uma bíblia; nunca exibe notas.
- RF4: a coluna da direita tem uma navbar no topo com as abas `Bíblia` e `Notas`.
- RF5: a aba ativa da coluna da direita é indicada visualmente e persiste entre sessões.
- RF6: a primeira execução abre a coluna do meio em `en_kjv`, livro `jo`, capítulo 3.
- RF7: a primeira execução abre a coluna da direita na aba `Notas`, exibindo a nota
  do capítulo da coluna do meio.
- RF8: a primeira execução abre a sidebar expandida.
- RF9: o tema claro/escuro é alternável e persiste.
- RF10: as configurações de tema, idioma e pastas ficam no menu do app, não na sidebar.
- RF11: a janela tem tamanho, posição e estado maximizado restaurados na abertura.
- RF12: as três colunas rolam de forma independente.
- RF13: ao focar a janela, o app recarrega bíblias e notas alteradas no disco.
- RF14: se uma pasta configurada estiver ausente ou inválida na abertura, o app
  pede que o usuário escolha outra.

## Requisitos não funcionais

- RNF1: desktop para Windows e Linux, sem servidor e sem conta.
- RNF2: todo o estado do usuário fica no computador local.
- RNF3: a renderização de um capítulo não deve bloquear a interface.
- RNF4: a interface é traduzida em português (pt-BR) e inglês (en).

## Design e decisões

- Shell desktop em Tauri com React + TypeScript (ADR 0001).
- Layout em grid horizontal com três colunas; a sidebar tem largura própria e as
  colunas de conteúdo dividem o restante.
- A navbar da direita pertence somente à coluna da direita.
- O estado de cada coluna é independente (ADR 0004).
- Configuração e caminhos vêm de `persistencia-e-config.md`.
- A janela nasce oculta; o núcleo Rust restaura tamanho, posição e maximizado
  antes de exibi-la, com mínimo de 1024×600.
- Redimensionamento e movimento são acompanhados com debounce de 500 ms; ao
  fechar, o estado medido é gravado antes de destruir a janela.
- Ao receber foco, o app relê os capítulos das duas colunas de Bíblia e a lista
  de livros das notas; o editor recarrega a nota apenas quando está limpo.
- Pasta ausente/inválida abre um modal com um campo para cada pasta com problema;
  quando as pastas voltam a ser válidas, o modal fecha sozinho. `Continuar`
  dispensa o modal e mantém o estado vazio correspondente.

## Critérios de aceite

- [x] CA1: o app abre com três colunas visíveis e a sidebar expandida na primeira execução.
- [x] CA2: a coluna do meio exibe `en_kjv`, João 3 na primeira execução.
- [x] CA3: a coluna da direita inicia na aba Notas com a nota de João 3.
- [x] CA4: alternar a aba da direita não altera a coluna do meio.
- [x] CA5: recolher a sidebar libera espaço para as colunas de conteúdo.
- [x] CA6: tema, idioma, janela e estado das colunas sobrevivem ao fechar e abrir o app.
- [x] CA7: alterar um `.json` ou `.md` fora do app e focar a janela reflete a mudança.
- [x] CA8: pasta ausente na abertura dispara o diálogo de escolha de pasta.

## Tarefas

- [x] T1: implementar o shell de três colunas.
- [x] T2: implementar a navbar Bíblia/Notas da coluna da direita.
- [x] T3: implementar alternância e persistência de tema.
- [x] T4: restaurar estado da janela.
- [x] T5: implementar recarga ao focar.
- [x] T6: implementar o fluxo de pasta inválida.

## Riscos

- R1: três colunas em telas pequenas podem ficar apertadas; validar com a janela
  mínima definida na implementação.
- R2: recarregar ao focar pode conflitar com edição de nota não salva; a regra está
  em `notas.md`.
