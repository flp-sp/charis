# Especificação

- Nome: Distribuição
- Descrição: Instaladores para Linux e Windows e bíblias de exemplo no primeiro uso
- Status: implementado
- Documentos relacionados: `persistencia-e-config.md`, `tela-principal.md`

## Contexto

O app precisa ser instalável fora do ambiente de desenvolvimento, sem exigir Node,
Rust ou o repositório. Os alvos são Linux e Windows em x86_64. Hoje `data/` só existe
no repositório, então uma instalação limpa não teria bíblias para abrir.

## Objetivo

Gerar instaladores nativos por sistema operacional e entregar, no primeiro uso, as
bíblias de exemplo já disponíveis em uma pasta do usuário, mantendo o diálogo de
primeira execução.

## Requisitos funcionais

- RF1: `npm run tauri build` no Linux gera `.deb`, `.rpm` e `.AppImage`.
- RF2: `npm run tauri build` no Windows gera instalador NSIS (`.exe`) e MSI (`.msi`).
- RF3: um workflow manual no GitHub Actions compila Linux e Windows e publica os
  artefatos, sem criar tags ou releases.
- RF4: os instaladores carregam os `.json` de `data/` como recursos do app.
- RF5: no primeiro uso (sem `config.json`), o app cria `<pasta-de-dados>/bibles` e
  `<pasta-de-dados>/notes`, copia as bíblias de exemplo e grava os dois caminhos no
  config.
- RF6: a cópia não sobrescreve arquivos existentes.
- RF7: o diálogo de primeira execução continua pedindo o idioma e confirmando as
  pastas, já preenchidas.
- RF8: se a cópia falhar, o app mantém os caminhos vazios e o diálogo pede as pastas
  como antes.
- RF9: builds de desenvolvimento leem `data/` do repositório; builds empacotados leem
  os recursos do app.
- RF10: configs existentes não são alterados pelo empacotamento.

## Requisitos não funcionais

- RNF1: artefatos x86_64; outras arquiteturas ficam fora desta fase.
- RNF2: o workflow não cria tags, releases nem altera a versão do projeto.
- RNF3: a versão fica sincronizada entre `package.json`, `src-tauri/Cargo.toml` e
  `src-tauri/tauri.conf.json`.
- RNF4: `data/` permanece somente leitura e não é alterado pelo build.
- RNF5: o WebView2 é instalado pelo próprio instalador quando ausente.

## Design e decisões

- Empacotamento via bundle nativo do Tauri 2 (`bundle.active`) com os alvos
  `deb`, `rpm`, `appimage`, `nsis` e `msi`; o Tauri filtra os formatos por sistema.
- Bíblias de exemplo como `bundle.resources`, mapeando `../data/` para `data/`
  (ADR 0006).
- No Linux, a pasta de dados do app é `~/.local/share/com.charis.app`; no Windows,
  `%APPDATA%\com.charis.app`.
- Em builds de desenvolvimento, a origem é `CARGO_MANIFEST_DIR/../data`; em builds
  empacotados, é `resource_dir()/data`.
- Workflow em `.github/workflows/release.yml`, com matrix `ubuntu-22.04` e
  `windows-latest`, disparado por `workflow_dispatch`.
- No Linux o runner instala as dependências do WebKitGTK e usa `patchelf`; no Windows
  o NSIS e o WiX são baixados pelo CLI do Tauri.

## Critérios de aceite

- [x] CA1: `npm run tauri build` no Fedora gera `.deb`, `.rpm` e `.AppImage`.
- [x] CA2: em uma instalação limpa, o primeiro uso já abre `en_kjv`, `Jo 3`, com a
  aba Notas e sem exigir a escolha manual das pastas.
- [x] CA3: as pastas `bibles/` e `notes/` são criadas e gravadas no `config.json`.
- [x] CA4: um arquivo de bíblia existente na pasta de dados não é sobrescrito.
- [x] CA5: remover a pasta de dados de bíblias continua disparando o diálogo de
  recuperação.
- [x] CA6: `data/` permanece inalterado após o build.
- [ ] CA7: o workflow manual gera `.exe`, `.msi`, `.deb`, `.rpm` e `.AppImage` como
  artefatos baixáveis (depende de executar o workflow após o commit).

## Tarefas

- [x] T1: ativar o bundle e configurar os formatos.
- [x] T2: gerar o conjunto completo de ícones.
- [x] T3: empacotar `data/` como recurso.
- [x] T4: semear bíblias e notas no primeiro uso.
- [x] T5: atualizar os textos de primeira execução.
- [x] T6: criar o workflow manual de build.
- [x] T7: documentar build, artefatos e instalação.

## Riscos

- R1: o instalador Windows sem assinatura mostra o aviso do SmartScreen.
- R2: o AppImage depende de rede no runner para baixar o `linuxdeploy`.
- R3: a cópia de exemplo pode falhar por permissão; nesse caso o app cai no fluxo
  atual de escolha de pastas.
- R4: versões futuras do WebKitGTK podem exigir runner mais novo que o Ubuntu 22.04.
