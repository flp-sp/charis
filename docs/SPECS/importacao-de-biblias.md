# Especificação

- Nome: Importação de bíblias
- Descrição: Descreve como uma nova bíblia entra no sistema pela interface
- Status: implementado
- Documentos relacionados: `parse-show-bible.md`, `persistencia-e-config.md`

## Contexto

O usuário pode adicionar versões além das que já estão em `data/`. A pasta de
bíblias é externa e o app não deve depender de edição manual para importar.

## Objetivo

Permitir importar um `.json` de bíblia pela UI, validar, copiar para a pasta
configurada e disponibilizar a versão imediatamente na sidebar.

## Requisitos funcionais

- RF1: existe uma ação `Importar bíblia` acessível na interface.
- RF2: a ação abre um seletor de arquivo restrito a `.json`.
- RF3: o arquivo escolhido é validado antes de qualquer cópia, seguindo o formato
  de `parse-show-bible.md`.
- RF4: se inválido, o app exibe o motivo e não copia nada.
- RF5: se válido, o arquivo é copiado para a pasta de bíblias configurada,
  mantendo o nome original.
- RF6: se já existir um arquivo com o mesmo nome, o app pede confirmação antes de
  sobrescrever.
- RF7: se o usuário recusar a sobrescrita, nada é alterado.
- RF8: após copiar, a lista de versões é atualizada sem reiniciar o app.
- RF9: o label da nova versão é o nome do arquivo sem `.json`.
- RF10: não há arquivo de metadados; o nome do arquivo é a única identificação.
- RF11: erros de leitura/escrita são exibidos ao usuário.

## Requisitos não funcionais

- RNF1: a importação não modifica o arquivo de origem.
- RNF2: a validação não deve bloquear a UI em arquivos grandes.
- RNF3: a cópia deve ser segura contra interrupções (copiar e só então disponibilizar).

## Design e decisões

- Importação por cópia, não por referência (decisão registrada na conversa de specs).
- Sem metadados externos; label = nome do arquivo.
- Reutiliza a validação da camada de dados de `parse-show-bible.md`.
- A ação fica no diálogo de Configurações, na seção da pasta de bíblias.
- A confirmação de sobrescrita é um modal do próprio app, traduzido como o resto da UI.
- A inspeção valida e informa nome, versão, quantidade de livros, se já existe
  arquivo com o mesmo nome e se o arquivo selecionado já é o próprio destino,
  antes de qualquer cópia.
- A gravação copia para um arquivo temporário na pasta de destino e só então o
  renomeia para o nome final; em caso de falha, o arquivo anterior é preservado.
- Selecionar um arquivo que já está na pasta de bíblias não copia nem apaga nada;
  a importação apenas confirma o estado atual.
- A UI mantém uma revisão compartilhada da lista de bíblias; após importar, a
  sidebar e o próprio diálogo recarregam a pasta sem reiniciar o app.

## Critérios de aceite

- [x] CA1: importar `data/pt_naa.json` para uma pasta vazia disponibiliza `pt_naa`.
- [x] CA2: um JSON inválido é rejeitado com mensagem e não aparece na lista.
- [x] CA3: importar um arquivo com nome existente pede confirmação.
- [x] CA4: recusar a sobrescrita mantém o arquivo antigo intacto.
- [x] CA5: a versão importada aparece na sidebar sem reiniciar.
- [x] CA6: o arquivo original permanece inalterado.

## Tarefas

- [x] T1: adicionar a ação e o seletor de arquivo.
- [x] T2: reutilizar a validação de bíblia.
- [x] T3: implementar cópia e confirmação de sobrescrita.
- [x] T4: atualizar a lista de versões após importar.
- [x] T5: implementar mensagens de erro.

## Riscos

- R1: arquivos grandes podem demorar; validar em background e mostrar progresso.
- R2: permissões de escrita na pasta configurada; mensagem clara.
- R3: nomes de arquivo com caracteres inválidos no sistema; validar ao copiar.
