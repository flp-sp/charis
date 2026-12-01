import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { BiblePanel } from "./components/BiblePanel";
import { FirstRunDialog } from "./components/FirstRunDialog";
import { FolderRecoveryDialog } from "./components/FolderRecoveryDialog";
import { RightColumn } from "./components/RightColumn";
import { Sidebar } from "./components/Sidebar";
import { SettingsDialog } from "./components/SettingsDialog";
import { checkFolder, saveConfig, setMenuLanguage } from "./lib/api";
import { BiblesRefreshProvider } from "./lib/bibles";
import { ConfigProvider, useConfig } from "./lib/config";
import { I18nProvider, useI18n } from "./lib/i18n";
import { flushNotes } from "./lib/notesFlush";
import type { VerseHighlight, WindowState } from "./lib/types";
import { useWindowTracking } from "./lib/window";

const DEFAULT_WINDOW: WindowState = {
  width: 1280,
  height: 800,
  x: null,
  y: null,
  maximized: false,
};

function App() {
  return (
    <ConfigProvider>
      <BiblesRefreshProvider>
        <ConfiguredApp />
      </BiblesRefreshProvider>
    </ConfigProvider>
  );
}

function ConfiguredApp() {
  const {
    config,
    loading,
    error,
    saveError,
    firstRun,
    recovered,
    dismissRecovered,
  } = useConfig();

  useEffect(() => {
    if (config) {
      document.documentElement.dataset.theme = config.ui.theme;
    }
  }, [config?.ui.theme]);

  useEffect(() => {
    if (config) {
      void setMenuLanguage(config.ui.language).catch(() => undefined);
    }
  }, [config?.ui.language]);

  if (loading) {
    return (
      <main className="boot">
        <h1 className="brand" lang="el">
          χάρις
        </h1>
        <p className="tagline">…</p>
      </main>
    );
  }

  if (error || !config) {
    return (
      <main className="boot">
        <h1 className="brand" lang="el">
          χάρις
        </h1>
        <p className="error-text">{error ?? "Falha ao carregar a configuração"}</p>
      </main>
    );
  }

  return (
    <I18nProvider language={config.ui.language}>
      <Shell
        firstRun={firstRun}
        recovered={recovered}
        saveError={saveError}
        dismissRecovered={dismissRecovered}
      />
    </I18nProvider>
  );
}

interface ShellProps {
  firstRun: boolean;
  recovered: boolean;
  saveError: string | null;
  dismissRecovered: () => void;
}

function Shell({
  firstRun,
  recovered,
  saveError,
  dismissRecovered,
}: ShellProps) {
  const { t } = useI18n();
  const { config, updateConfig } = useConfig();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [folderRecovery, setFolderRecovery] = useState(false);
  const [highlight, setHighlight] = useState<VerseHighlight | null>(null);
  const startupChecked = useRef(false);
  const sidebarCollapsed = config?.sidebarCollapsed ?? false;
  const middleBook = config?.middle.book ?? "";
  const middleChapter = config?.middle.chapter ?? 0;

  useWindowTracking({
    read: () => config?.window ?? DEFAULT_WINDOW,
    onChange: (windowState) =>
      updateConfig((current) => ({ ...current, window: windowState })),
    onClose: async (windowState) => {
      await flushNotes();
      if (config) {
        await saveConfig({ ...config, window: windowState });
      }
    },
  });

  useEffect(() => {
    if (!config || firstRun || startupChecked.current) {
      return;
    }
    startupChecked.current = true;

    let active = true;
    void Promise.all([
      checkFolder(config.paths.bibles),
      checkFolder(config.paths.notes),
    ])
      .then(([bibles, notes]) => {
        if (active && (!bibles || !notes)) {
          setFolderRecovery(true);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [config, firstRun]);

  const closeFolderRecovery = useCallback(() => setFolderRecovery(false), []);

  const openReference = useCallback(
    (book: string, chapter: number, verse: number | null) => {
      updateConfig((current) => ({
        ...current,
        middle: { ...current.middle, book, chapter },
      }));
      setHighlight(
        verse === null
          ? null
          : { book, chapter, verse, nonce: Date.now() },
      );
    },
    [updateConfig],
  );

  useEffect(() => {
    if (!highlight) {
      return;
    }
    if (highlight.book !== middleBook || highlight.chapter !== middleChapter) {
      setHighlight(null);
    }
  }, [highlight, middleBook, middleChapter]);

  useEffect(() => {
    if (!highlight) {
      return;
    }
    const timer = window.setTimeout(() => setHighlight(null), 4000);
    return () => window.clearTimeout(timer);
  }, [highlight]);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;

    void listen("open-settings", () => setSettingsOpen(true)).then((stop) => {
      if (disposed) {
        stop();
      } else {
        unlisten = stop;
      }
    });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  return (
    <div
      className={`app-shell${sidebarCollapsed ? " sidebar-collapsed" : ""}`}
    >
      <Sidebar onOpenSettings={() => setSettingsOpen(true)} />

      {sidebarCollapsed && (
        <button
          type="button"
          className="sidebar-expand"
          aria-label={t("sidebar.expand")}
          title={t("sidebar.expand")}
          onClick={() =>
            updateConfig((current) => ({
              ...current,
              sidebarCollapsed: false,
            }))
          }
        >
          »
        </button>
      )}

      <section className="column column-middle">
        <header
          className={`column-header${
            sidebarCollapsed ? " column-header-with-toggle" : ""
          }`}
        >
          {t("layout.middle")}
        </header>
        <BiblePanel
          folder={config?.paths.bibles ?? ""}
          column={config?.middle ?? { version: "", book: "", chapter: 1 }}
          onOpenSettings={() => setSettingsOpen(true)}
          highlight={highlight}
        />
      </section>

      <RightColumn
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenReference={openReference}
      />

      {firstRun && <FirstRunDialog />}
      {folderRecovery && (
        <FolderRecoveryDialog onClose={closeFolderRecovery} />
      )}
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <div className="banners">
        {recovered && (
          <div className="banner" role="status">
            <span>{t("common.recovered")}</span>
            <button
              type="button"
              className="button button-ghost"
              onClick={dismissRecovered}
            >
              {t("common.dismiss")}
            </button>
          </div>
        )}
        {saveError && (
          <div className="banner banner-error" role="alert">
            {t("common.saveError")}: {saveError}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
