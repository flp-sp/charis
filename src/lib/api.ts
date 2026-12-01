import { invoke } from "@tauri-apps/api/core";
import type {
  AppConfig,
  BibleCatalog,
  BookInfo,
  Chapter,
  ConfigLoad,
} from "./types";

export function getConfig(): Promise<ConfigLoad> {
  return invoke<ConfigLoad>("get_config");
}

export function saveConfig(config: AppConfig): Promise<void> {
  return invoke<void>("save_config", { config });
}

export function listBibles(folder: string): Promise<BibleCatalog> {
  return invoke<BibleCatalog>("list_bibles", { folder });
}

export function listBooks(
  folder: string,
  version: string,
): Promise<BookInfo[]> {
  return invoke<BookInfo[]>("list_books", { folder, version });
}

export function readChapter(
  folder: string,
  version: string,
  book: string,
  chapter: number,
): Promise<Chapter> {
  return invoke<Chapter>("read_chapter", { folder, version, book, chapter });
}
