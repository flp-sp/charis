# Especificação

- Nome: Importação de bíblias
- Descrição: Descreve como uma nova bíblia entra no sistema pela interface
- Status: especificado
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

## Critérios de aceite

- [ ] CA1: importar `data/pt_naa.json` para uma pasta vazia disponibiliza `pt_naa`.
- [ ] CA2: um JSON inválido é rejeitado com mensagem e não aparece na lista.
- [ ] CA3: importar um arquivo com nome existente pede confirmação.
- [ ] CA4: recusar a sobrescrita mantém o arquivo antigo intacto.
- [ ] CA5: a versão importada aparece na sidebar sem reiniciar.
- [ ] CA6: o arquivo original permanece inalterado.

## Tarefas

- [ ] T1: adicionar a ação e o seletor de arquivo.
- [ ] T2: reutilizar a validação de bíblia.
- [ ] T3: implementar cópia e confirmação de sobrescrita.
- [ ] T4: atualizar a lista de versões após importar.
- [ ] T5: implementar mensagens de erro.

## Riscos

- R1: arquivos grandes podem demorar; validar em background e mostrar progresso.
- R2: permissões de escrita na pasta configurada; mensagem clara.
- R3: nomes de arquivo com caracteres inválidos no sistema; validar ao copiar.
