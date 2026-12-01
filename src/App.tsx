import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { FirstRunDialog } from "./components/FirstRunDialog";
import { Sidebar } from "./components/Sidebar";
import { SettingsDialog } from "./components/SettingsDialog";
import { setMenuLanguage } from "./lib/api";
import { ConfigProvider, useConfig } from "./lib/config";
import { I18nProvider, useI18n } from "./lib/i18n";

function App() {
  return (
    <ConfigProvider>
      <ConfiguredApp />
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
  const sidebarCollapsed = config?.sidebarCollapsed ?? false;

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
        <div className="column-body">
          <p className="placeholder">{t("layout.biblePlaceholder")}</p>
        </div>
      </section>

      <section className="column column-right">
        <header className="column-header">{t("layout.right")}</header>
        <div className="column-body">
          <p className="placeholder">{t("layout.rightPlaceholder")}</p>
        </div>
      </section>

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
