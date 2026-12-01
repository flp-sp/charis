# Contexto do sistema

O `χάρις` é um sistema desktop de estudo bíblico com notas e múltiplas versões da bíblia.
O projeto está com o MVP e a distribuição implementados: fases 0 a 10 do
`docs/ROADMAP.md`.

## Branding

`χάρις` é uma palavra grega traduzida biblicamente como Graça.

Aqui segue uma descrição do biblehub:

```
Original Word: χάρις
Part of Speech: Noun, Feminine
Transliteration: charis
Pronunciation: khar'-ece
Phonetic Spelling: (khar'-ece)
KJV: acceptable, benefit, favour, gift, grace(-ious), joy, liberality, pleasure, thank(-s, -worthy)
NASB: grace, favor, thanks, credit, gracious work, thank, gracious
Word Origin: [from G5463 (χαίρω - rejoice)]
```

> Onde os caracteres gregos podem ser um problema, use a transliteração `charis`.
> Isso vale principalmente para caminhos de arquivo, nomes de pacote e identificadores.

## Visão

Ler a bíblia em duas colunas independentes, com uma barra lateral de navegação e um
editor de notas em markdown por capítulo.

## Público e uso

- Uso individual e local.
- Sem contas, sem servidor e sem sincronização entre dispositivos.
- Desktop para Windows e Linux.

## Fonte de dados

As bíblias em formato `.json` ficam em `data/` e são lidas de uma pasta externa
configurável pelo usuário.

Formato:

```json
[
  {
    "abbrev": "gn",
    "name": "Gênesis",
    "chapters": [
      ["versículo 1", "versículo 2"]
    ]
  }
]
```

- 66 livros.
- Sem numeração de versículos no arquivo: o número é o índice + 1.
- Sem metadados de versão: o nome da versão é o nome do arquivo.

## Princípios

1. **Local-first**: todo dado do usuário vive no computador dele.
2. **Markdown puro**: as notas continuam sendo arquivos `.md` legíveis fora do app.
3. **Specs antes de código**: cada funcionalidade tem uma spec em `docs/SPECS/`.
4. **Sem inferência**: decisões não documentadas devem ser perguntadas, não assumidas.

## Decisões globais

Registradas em `docs/DECISIONS/`:

- `0001-tauri-react-ts.md` — Tauri + React + TypeScript.
- `0002-pastas-externas.md` — bíblias e notas em pastas externas.
- `0003-notas-em-markdown.md` — notas em `.md` por capítulo.
- `0004-colunas-independentes.md` — colunas sem sincronização.
- `0005-config-local.md` — configuração local em JSON.
- `0006-dados-exemplo-no-instalador.md` — bíblias de exemplo copiadas no primeiro uso.

## Glossário

| Termo | Significado |
|---|---|
| Versão | Um arquivo `.json` de bíblia; o label é o nome do arquivo sem extensão |
| Coluna do meio | Coluna central, sempre exibindo uma bíblia |
| Coluna da direita | Coluna que alterna entre bíblia e notas |
| Nota | Arquivo `.md` de um capítulo, compartilhado entre versões |
| Coluna de destino | Coluna que recebe a seleção feita na sidebar (meio por padrão) |

## Fora de escopo

- Busca, exportação, backup e atalhos de teclado.
- Sincronização de scroll, seleção ou capítulo entre colunas.
- Multiusuário, nuvem, sincronização entre dispositivos e atualização automática.
- Assinatura de código e instaladores para outras arquiteturas.
