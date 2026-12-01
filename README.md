# χάρις (charis)

App desktop de estudo bíblico com duas colunas de bíblia independentes, navegação
lateral e notas em markdown por capítulo.

![Imagen da tela](assets/tela.png)

> Outras bilblias compatíveis [aqui](https://github.com/thiagobodruk/bible/tree/master/json)

- **Stack:** Tauri 2 + React 19 + TypeScript + Vite.
- **Alvos:** Windows e Linux (sem macOS nesta fase).
- **Dados:** 100% locais, em pastas escolhidas pelo usuário.
- **Status:** MVP e distribuição concluídos — fases 0 a 10 do `docs/ROADMAP.md`
  implementadas.

## Funcionalidades

- Duas colunas de bíblia independentes (meio e direita), sem sincronização de
  livro, capítulo, versão, seleção ou scroll.
- Sidebar com coluna de destino, versão, livro e capítulo; recolhível e
  persistida entre sessões.
- Aba `Notas` na coluna da direita, sempre exibindo a nota do capítulo aberto no
  meio.
- Notas markdown puras em `<pasta-de-notas>/<abbrev>/<capitulo>.md`, compartilhadas
  entre versões, com autosave, renderização híbrida e referências `[[jo 3:16]]`.
- Clique no número do versículo copia `Livro Cap:Vers (versão)` da coluna clicada.
- Importação de bíblias pela interface, com validação e confirmação de sobrescrita.
- Recarga de bíblias e notas ao focar a janela e recuperação de pastas ausentes.
- Tema claro/escuro e interface em pt-BR/en, com escolha na primeira execução.
- Instaladores para Linux (`.deb`, `.rpm`, `.AppImage`) e Windows (`.exe`, `.msi`),
  com as bíblias de exemplo já incluídas no primeiro uso.

## Pré-requisitos

### Comum

- Node.js 22 ou superior.
- Rust stable (via `rustup`).
- Git.

### Linux (Fedora)

```bash
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file \
  libappindicator-gtk3-devel librsvg2-devel libxdo-devel patchelf
sudo dnf group install "C Development Tools and Libraries"
```

Para gerar `.rpm`, o próprio CLI do Tauri monta o pacote; não é necessário
`rpm-build`. O `.AppImage` baixa o `linuxdeploy` durante o build.

### Windows

- Microsoft C++ Build Tools.
- WebView2 Runtime (o instalador também instala quando ausente).
- Rust stable com toolchain MSVC.

O NSIS e o WiX, usados nos instaladores, são baixados automaticamente pelo CLI do
Tauri.

## Desenvolvimento

```bash
npm install
npm run tauri dev
```

O comando sobe o Vite em `http://localhost:1420` e abre a janela do Tauri.

### Somente frontend

```bash
npm run dev
```

A UI abre sem o núcleo Rust; os comandos Tauri falham e o app não carrega os dados.

### Verificações

```bash
npm run build                         # TypeScript + build do Vite
cd src-tauri && cargo check           # checagem do núcleo Rust
cd src-tauri && cargo fmt --check     # formatação do Rust
npx tauri build --debug --no-bundle   # compila o binário sem instalador
git diff --check                      # espaços em branco acidentais
```

Não há testes automatizados nesta fase.

## Build e instaladores

Os instaladores são nativos: o Linux é compilado no Linux e o Windows no Windows.
Não há cross-compile.

### Linux

```bash
npm run tauri build
```

Artefatos em `src-tauri/target/release/bundle/`:

| Formato | Caminho | Instalação |
|---|---|---|
| `.deb` | `bundle/deb/` | `sudo apt install ./charis_0.1.0_amd64.deb` |
| `.rpm` | `bundle/rpm/` | `sudo dnf install ./charis-0.1.0-1.x86_64.rpm` |
| `.AppImage` | `bundle/appimage/` | `chmod +x` e executar |

Para gerar só alguns formatos: `npx tauri build --bundles deb,rpm`.

### Windows

```powershell
npm run tauri build
```

Artefatos em `src-tauri\target\release\bundle\`:

| Formato | Caminho |
|---|---|
| NSIS | `bundle\nsis\charis_0.1.0_x64-setup.exe` |
| MSI | `bundle\msi\charis_0.1.0_x64_en-US.msi` |

Sem certificado de assinatura, o Windows mostra o aviso do SmartScreen.

### GitHub Actions

O workflow `.github/workflows/release.yml` compila Linux e Windows manualmente
(`workflow_dispatch`) e publica os instaladores como artefatos baixáveis. Ele não
cria tags nem releases.

Os instaladores carregam `data/` como recurso do app. No primeiro uso, o app copia
as bíblias de exemplo para a pasta de dados do app e cria a pasta de notas.

## Primeira execução

1. Escolher o idioma (pt-BR ou en) e confirmar as pastas de bíblias e de notas,
   já preenchidas com as bíblias de exemplo copiadas para a pasta de dados do app.
2. A sidebar abre expandida, com destino `Meio`.
3. A coluna do meio abre `en_kjv`, livro `jo`, capítulo 3.
4. A coluna da direita abre na aba `Notas`, exibindo a nota de João 3.
5. Tema claro, janela de 1280×800.

As pastas podem ser trocadas depois em `Configurações…`, no menu do app. A sidebar
não contém configurações de tema, idioma ou caminhos.

## Formatos de dados

### Bíblia

Arquivos `.json` em uma pasta externa, somente leitura para o app. O label da
versão é o nome do arquivo sem `.json` (por exemplo, `en_kjv.json` → `en_kjv`).
O arquivo deve conter um array de 66 livros:

```json
[
  {
    "abbrev": "gn",
    "name": "Gênesis",
    "chapters": [["versículo 1", "versículo 2"]]
  }
]
```

- `chapters` é uma lista de capítulos e cada capítulo é uma lista de versículos.
- O número do versículo é o índice + 1; não há numeração no arquivo.
- Bíblias inválidas são ignoradas na listagem e reportadas ao usuário.

As bíblias de exemplo em `data/` são somente leitura e não devem ser alteradas.
No primeiro uso, elas são copiadas para `<pasta-de-dados>/bibles`; use
`Configurações…` para apontar para outra pasta.

### Notas

Markdown puro, um arquivo por capítulo:

```
<pasta-de-notas>/<abbrev>/<capitulo>.md
```

- O `abbrev` é gravado em minúsculas e o capítulo sem zero à esquerda.
- A pasta do livro e o arquivo são criados automaticamente ao salvar.
- A nota é compartilhada entre todas as versões da bíblia.
- `[[abbrev cap[:vers]]]` e `[[Nome do livro cap[:vers]]]` abrem a referência na
  coluna do meio, sem diferenciar maiúsculas/minúsculas.
- Alterações externas recarregam ao focar a janela quando o editor está limpo; com
  edição pendente, o texto local prevalece.

## Configuração

O `config.json` fica na pasta de configuração do app resolvida pelo Tauri
(`com.charis.app`). No Linux, por exemplo:
`~/.config/com.charis.app/config.json`.

O arquivo guarda `schemaVersion`, `ui`, `paths`, `middle`, `right`, `window`,
`sidebarCollapsed`, `sidebarTarget` e `rightInitialized`. A gravação é atômica; um
arquivo corrompido ou com `schemaVersion` incompatível é preservado como
`config.bak` e o app recomeça com os padrões.

Se uma pasta configurada estiver ausente ou inacessível na abertura, o app mostra um
modal para escolher outra pasta. Se uma pasta for alterada durante o uso, a lista é
recarregada ao focar a janela.

No primeiro uso, as pastas de exemplo ficam em `bibles/` e `notes/` dentro da pasta
de dados do app:

- Linux: `~/.local/share/com.charis.app/`
- Windows: `%APPDATA%\com.charis.app\`

## Estrutura

```
src/                 interface React + TypeScript
src/main.tsx         entrada da UI
src/App.tsx          shell, colunas, recuperação de pastas e banners
src/styles.css       estilos e temas claro/escuro
src/components/      sidebar, painéis, editor de notas e diálogos
src/lib/api.ts       comandos Tauri tipados
src/lib/config.tsx   carregamento e persistência do config
src/lib/bibles.tsx   revisão compartilhada da lista de bíblias
src/lib/i18n.tsx     traduções pt-BR/en
src/lib/types.ts     tipos compartilhados com o Rust
src/lib/window.ts    restauração/persistência da janela no frontend
src-tauri/           núcleo Rust e configuração do Tauri
src-tauri/src/       comandos, menu, notas, config e janela
src-tauri/icons/     ícones do app
data/                bíblias de exemplo (somente leitura, embarcadas no app)
docs/                SDD, specs, decisões e roadmap
.github/workflows/   build manual de instaladores Linux e Windows
CONTEXT.md           visão e glossário
AGENTS.md            instruções para agentes de código
```

## Documentação

- `docs/SDD.md` — fluxo de specs e convenções.
- `docs/ROADMAP.md` — fases e commits.
- `docs/SPECS/` — especificações por funcionalidade.
- `docs/DECISIONS/` — decisões arquiteturais (ADRs).

## Fora de escopo

- Sincronização de scroll, seleção, livro, capítulo ou versão entre as colunas.
- Busca, exportação, backup, atalhos de teclado e múltiplos usuários.
- Nuvem, contas e sincronização entre dispositivos.
- Assinatura de código, atualização automática e instaladores para outras
  arquiteturas.
