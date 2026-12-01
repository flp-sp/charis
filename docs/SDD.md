# SDD — Spec-Driven Development

Este documento define como as especificações do `χάρις` são escritas, mantidas e
usadas durante a implementação.

## Estrutura

```
CONTEXT.md                  visão, branding, glossário e decisões globais
docs/
  SDD.md                    este documento
  ROADMAP.md                fases de implementação e commits
  TEMPLATE-SPEC.md          modelo de spec
  SPECS/                    uma spec por funcionalidade
  DECISIONS/                decisões arquiteturais curtas (ADRs)
AGENTS.md                   instruções para agentes de código
```

## Fluxo de trabalho

1. Toda funcionalidade começa ou é corrigida em uma spec em `docs/SPECS/`.
2. Uma fase do `docs/ROADMAP.md` só começa quando as specs envolvidas estão
   `especificado`.
3. Ao implementar, a spec é a fonte da verdade. Lacunas devem ser perguntadas,
   não inferidas.
4. Ao concluir uma fase, atualize o `Status` das specs para `implementado` e
   marque a fase no roadmap.
5. Cada fase termina em um commit (o autor do projeto executa os commits).

## Status de uma spec

| Status | Significado |
|---|---|
| `rascunho` | Ideia inicial, ainda com lacunas |
| `especificado` | Requisitos e critérios de aceite fechados |
| `em implementação` | Sendo construída |
| `implementado` | Construída e conferida contra os critérios de aceite |

## Template

Use `docs/TEMPLATE-SPEC.md`. Seções obrigatórias:

- Contexto
- Objetivo
- Requisitos funcionais
- Requisitos não funcionais
- Design e decisões
- Critérios de aceite
- Tarefas
- Riscos

## Convenções de documentação

- Documentos em português.
- Identificadores de código, tipos e comandos em inglês.
- Nomes de arquivo em ASCII e minúsculas; use transliteração para termos gregos.
- Referencie outras specs por caminho relativo.

## Git

- Fluxo trunk-based: commits direto na `main`.
- Convenção Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
- Descrição do commit em português.
- Sem tags de versão nesta fase.
- Um commit por fase do roadmap.

## Decisões arquiteturais

Toda decisão que afeta mais de uma spec deve virar um arquivo em `docs/DECISIONS/`
com o formato:

```
# NNNN — Título

## Contexto
## Decisão
## Consequências
```
