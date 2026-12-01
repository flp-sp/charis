# 0001 — Tauri + React + TypeScript

## Contexto

O app é desktop, local e precisa ler/escrever arquivos do sistema com uma interface
reactiva. As opções consideradas foram Electron e Tauri.

## Decisão

Usar Tauri com React + TypeScript. O núcleo de acesso a arquivos, diálogos e
configuração fica em Rust (`src-tauri/`); a interface fica em React (`src/`).

## Consequências

- Pré-requisitos de desenvolvimento incluem Rust e o CLI do Tauri.
- Windows e Linux são os alvos; macOS não é suportado nesta fase.
- A comunicação entre UI e sistema passa por comandos Tauri (IPC).
- Executável menor que Electron, ao custo de exigir toolchain Rust.
