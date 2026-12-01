import { invoke } from "@tauri-apps/api/core";
import type {
  AppConfig,
  BibleCatalog,
  BibleSummary,
  BookInfo,
  Chapter,
  ConfigLoad,
  ImportInspection,
  Language,
  NoteContent,
} from "./types";

export function getConfig(): Promise<ConfigLoad> {
  return invoke<ConfigLoad>("get_config");
}

export function saveConfig(config: AppConfig): Promise<void> {
  return invoke<void>("save_config", { config });
}

export function checkFolder(path: string): Promise<boolean> {
  return invoke<boolean>("check_folder", { path });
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

export function inspectBible(
  folder: string,
  source: string,
): Promise<ImportInspection> {
  return invoke<ImportInspection>("inspect_bible", { folder, source });
}

export function importBible(
  folder: string,
  source: string,
  overwrite: boolean,
): Promise<BibleSummary> {
  return invoke<BibleSummary>("import_bible", { folder, source, overwrite });
}

export function readNote(
  notesFolder: string,
  book: string,
  chapter: number,
): Promise<NoteContent> {
  return invoke<NoteContent>("read_note", { notesFolder, book, chapter });
}

export function writeNote(
  notesFolder: string,
  book: string,
  chapter: number,
  content: string,
): Promise<NoteContent> {
  return invoke<NoteContent>("write_note", {
    notesFolder,
    book,
    chapter,
    content,
  });
}

export function setMenuLanguage(language: Language): Promise<void> {
  return invoke<void>("set_menu_language", { language });
}
