export type Language = "pt-BR" | "en";
export type Theme = "light" | "dark";
export type RightTab = "bible" | "notes";
export type SidebarTarget = "middle" | "right";

export interface UiConfig {
  language: Language;
  theme: Theme;
}

export interface PathsConfig {
  bibles: string;
  notes: string;
}

export interface ColumnState {
  version: string;
  book: string;
  chapter: number;
}

export interface RightColumnState extends ColumnState {
  tab: RightTab;
}

export interface WindowState {
  width: number;
  height: number;
  x: number | null;
  y: number | null;
  maximized: boolean;
}

export interface AppConfig {
  schemaVersion: number;
  ui: UiConfig;
  paths: PathsConfig;
  middle: ColumnState;
  right: RightColumnState;
  window: WindowState;
  sidebarCollapsed: boolean;
  sidebarTarget: SidebarTarget;
  rightInitialized: boolean;
}

export interface ConfigLoad {
  config: AppConfig;
  firstRun: boolean;
  recovered: boolean;
}

export interface BibleSummary {
  version: string;
  fileName: string;
  path: string;
  bookCount: number;
}

export interface BibleIssue {
  fileName: string;
  message: string;
}

export interface BibleCatalog {
  folder: string;
  bibles: BibleSummary[];
  invalid: BibleIssue[];
}

export interface ImportInspection {
  fileName: string;
  version: string;
  bookCount: number;
  exists: boolean;
  sameFile: boolean;
}

export interface BookInfo {
  abbrev: string;
  name: string;
  chapterCount: number;
}

export interface Chapter {
  version: string;
  book: string;
  bookName: string;
  chapter: number;
  verses: string[];
}

export interface NoteContent {
  book: string;
  chapter: number;
  path: string;
  content: string;
  exists: boolean;
}

export interface VerseHighlight {
  book: string;
  chapter: number;
  verse: number;
  nonce: number;
}
