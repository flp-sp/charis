import { useCallback, useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { BiblePanel } from "./components/BiblePanel";
import { FirstRunDialog } from "./components/FirstRunDialog";
import { RightColumn } from "./components/RightColumn";
import { Sidebar } from "./components/Sidebar";
import { SettingsDialog } from "./components/SettingsDialog";
import { setMenuLanguage } from "./lib/api";
import { BiblesRefreshProvider } from "./lib/bibles";
import { ConfigProvider, useConfig } from "./lib/config";
import { I18nProvider, useI18n } from "./lib/i18n";
import type { VerseHighlight } from "./lib/types";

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
  const [highlight, setHighlight] = useState<VerseHighlight | null>(null);
  const sidebarCollapsed = config?.sidebarCollapsed ?? false;
  const middleBook = config?.middle.book ?? "";
  const middleChapter = config?.middle.chapter ?? 0;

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
