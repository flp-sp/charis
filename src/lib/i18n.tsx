import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import type { Language } from "./types";

const pt = {
  "brand.tagline": "Estudo bíblico com notas e versões",
  "layout.sidebar": "Navegação",
  "layout.middle": "Bíblia",
  "layout.right": "Bíblia / Notas",
  "tabs.bible": "Bíblia",
  "tabs.notes": "Notas",
  "bible.emptySelection": "Selecione versão, livro e capítulo na sidebar.",
  "bible.loadingChapter": "Carregando capítulo…",
  "bible.chapterError": "Não foi possível carregar o capítulo: {message}",
  "bible.copyReference": "Copiar referência",
  "bible.copyError": "Não foi possível copiar a referência: {message}",
  "notes.emptyFolder": "Nenhuma pasta de notas configurada.",
  "notes.configure": "Configurar pastas",
  "notes.emptySelection": "Selecione um livro e capítulo na sidebar.",
  "notes.loading": "Carregando nota…",
  "notes.saving": "Salvando…",
  "notes.saved": "Salvo",
  "notes.pending": "Alterações pendentes",
  "notes.readError": "Não foi possível ler a nota: {message}",
  "notes.writeError": "Não foi possível salvar a nota: {message}",
  "sidebar.target": "Abrir em",
  "sidebar.targetMiddle": "Coluna do meio",
  "sidebar.targetRight": "Coluna da direita",
  "sidebar.version": "Versão",
  "sidebar.book": "Livro",
  "sidebar.chapter": "Capítulo",
  "sidebar.collapse": "Recolher sidebar",
  "sidebar.expand": "Expandir sidebar",
  "sidebar.loading": "Carregando bíblias…",
  "sidebar.loadingBooks": "Carregando livros…",
  "sidebar.emptyFolder": "Nenhuma pasta de bíblias configurada.",
  "sidebar.configure": "Configurar pastas",
  "sidebar.loadError": "Não foi possível carregar as bíblias: {message}",
  "sidebar.booksError": "Não foi possível carregar os livros: {message}",
  "sidebar.noVersions": "Nenhuma versão válida encontrada.",
  "sidebar.invalidFiles": "{count} arquivo(s) inválido(s) na pasta.",
  "sidebar.middleVersionMissing":
    "A versão {version} da coluna do meio não está disponível.",
  "settings.title": "Configurações",
  "settings.language": "Idioma",
  "settings.theme": "Tema",
  "theme.light": "Claro",
  "theme.dark": "Escuro",
  "settings.biblesFolder": "Pasta de bíblias",
  "settings.notesFolder": "Pasta de notas",
  "settings.choose": "Escolher pasta",
  "settings.notSet": "Não configurada",
  "settings.biblesOk": "{count} versões válidas",
  "settings.biblesBad": "{count} arquivos inválidos",
  "settings.biblesError": "Não foi possível ler a pasta: {message}",
  "import.action": "Importar bíblia",
  "import.pickTitle": "Escolher arquivo de bíblia",
  "import.validating": "Validando…",
  "import.importing": "Importando…",
  "import.success": "Bíblia {version} importada.",
  "import.error": "Não foi possível importar: {message}",
  "import.confirmTitle": "Sobrescrever arquivo?",
  "import.confirmBody":
    "Já existe {fileName} na pasta de bíblias. Deseja sobrescrevê-lo?",
  "import.confirm": "Sobrescrever",
  "import.cancel": "Cancelar",
  "recovery.title": "Pastas indisponíveis",
  "recovery.description":
    "Não foi possível acessar as pastas configuradas. Escolha outras pastas ou continue sem elas.",
  "recovery.biblesMissing": "A pasta de bíblias está ausente ou inacessível.",
  "recovery.notesMissing": "A pasta de notas está ausente ou inacessível.",
  "recovery.continue": "Continuar",
  "settings.hint": "As alterações são salvas automaticamente.",
  "settings.close": "Fechar",
  "firstRun.title": "Bem-vindo ao χάρις",
  "firstRun.description":
    "Escolha o idioma e confirme as pastas. As bíblias de exemplo já vêm incluídas.",
  "firstRun.pathsHint":
    "As bíblias de exemplo foram copiadas para a pasta de dados do app. Você pode trocar as pastas depois no menu Configurações.",
  "firstRun.start": "Começar",
  "common.loading": "Carregando…",
  "common.startupError": "Não foi possível carregar a configuração: {message}",
  "common.recovered":
    "O config anterior era inválido. Uma cópia foi salva em config.bak e os padrões foram restaurados.",
  "common.saveError": "Não foi possível salvar a configuração",
  "common.dismiss": "Dispensar",
} as const;

export type TranslationKey = keyof typeof pt;

const en: Record<TranslationKey, string> = {
  "brand.tagline": "Bible study with notes and versions",
  "layout.sidebar": "Navigation",
  "layout.middle": "Bible",
  "layout.right": "Bible / Notes",
  "tabs.bible": "Bible",
  "tabs.notes": "Notes",
  "bible.emptySelection": "Select a version, book and chapter in the sidebar.",
  "bible.loadingChapter": "Loading chapter…",
  "bible.chapterError": "Could not load the chapter: {message}",
  "bible.copyReference": "Copy reference",
  "bible.copyError": "Could not copy the reference: {message}",
  "notes.emptyFolder": "No notes folder configured.",
  "notes.configure": "Configure folders",
  "notes.emptySelection": "Select a book and chapter in the sidebar.",
  "notes.loading": "Loading note…",
  "notes.saving": "Saving…",
  "notes.saved": "Saved",
  "notes.pending": "Unsaved changes",
  "notes.readError": "Could not read the note: {message}",
  "notes.writeError": "Could not save the note: {message}",
  "sidebar.target": "Open in",
  "sidebar.targetMiddle": "Middle column",
  "sidebar.targetRight": "Right column",
  "sidebar.version": "Version",
  "sidebar.book": "Book",
  "sidebar.chapter": "Chapter",
  "sidebar.collapse": "Collapse sidebar",
  "sidebar.expand": "Expand sidebar",
  "sidebar.loading": "Loading bibles…",
  "sidebar.loadingBooks": "Loading books…",
  "sidebar.emptyFolder": "No bibles folder configured.",
  "sidebar.configure": "Configure folders",
  "sidebar.loadError": "Could not load bibles: {message}",
  "sidebar.booksError": "Could not load books: {message}",
  "sidebar.noVersions": "No valid version found.",
  "sidebar.invalidFiles": "{count} invalid file(s) in the folder.",
  "sidebar.middleVersionMissing":
    "Version {version} of the middle column is not available.",
  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.theme": "Theme",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "settings.biblesFolder": "Bibles folder",
  "settings.notesFolder": "Notes folder",
  "settings.choose": "Choose folder",
  "settings.notSet": "Not configured",
  "settings.biblesOk": "{count} valid versions",
  "settings.biblesBad": "{count} invalid files",
  "settings.biblesError": "Could not read the folder: {message}",
  "import.action": "Import bible",
  "import.pickTitle": "Choose bible file",
  "import.validating": "Validating…",
  "import.importing": "Importing…",
  "import.success": "Bible {version} imported.",
  "import.error": "Could not import: {message}",
  "import.confirmTitle": "Overwrite file?",
  "import.confirmBody":
    "{fileName} already exists in the bibles folder. Do you want to overwrite it?",
  "import.confirm": "Overwrite",
  "import.cancel": "Cancel",
  "recovery.title": "Folders unavailable",
  "recovery.description":
    "The configured folders could not be accessed. Choose other folders or continue without them.",
  "recovery.biblesMissing": "The bibles folder is missing or inaccessible.",
  "recovery.notesMissing": "The notes folder is missing or inaccessible.",
  "recovery.continue": "Continue",
  "settings.hint": "Changes are saved automatically.",
  "settings.close": "Close",
  "firstRun.title": "Welcome to χάρις",
  "firstRun.description":
    "Choose the language and confirm the folders. Sample bibles are already included.",
  "firstRun.pathsHint":
    "The sample bibles were copied to the app data folder. You can change the folders later in the Settings menu.",
  "firstRun.start": "Start",
  "common.loading": "Loading…",
  "common.startupError": "Could not load the configuration: {message}",
  "common.recovered":
    "The previous config was invalid. A copy was saved as config.bak and defaults were restored.",
  "common.saveError": "Could not save the configuration",
  "common.dismiss": "Dismiss",
};

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  "pt-BR": pt,
  en,
};

type Vars = Record<string, string | number>;

function interpolate(template: string, vars: Vars): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    vars[key] === undefined ? match : String(vars[key]),
  );
}

interface I18nContextValue {
  language: Language;
  t: (key: TranslationKey, vars?: Vars) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  language,
  children,
}: {
  language: Language;
  children: ReactNode;
}) {
  const t = useCallback(
    (key: TranslationKey, vars: Vars = {}) =>
      interpolate(dictionaries[language][key], vars),
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({ language, t }), [language, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n deve ser usado dentro de I18nProvider");
  }
  return value;
}
