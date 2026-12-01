import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import { FolderField } from "./FolderField";

export function FirstRunDialog() {
  const { config, updateConfig, finishFirstRun } = useConfig();
  const { t } = useI18n();

  if (!config) {
    return null;
  }

  const setLanguage = (language: "pt-BR" | "en") =>
    updateConfig(
      (current) => ({ ...current, ui: { ...current.ui, language } }),
    );

  return (
    <div className="modal-backdrop">
      <section
        className="modal modal-first-run"
        role="dialog"
        aria-modal="true"
        aria-labelledby="first-run-title"
      >
        <header className="modal-header">
          <h1 className="brand brand-small" lang="el">
            χάρις
          </h1>
        </header>

        <div className="modal-section">
          <h2 id="first-run-title">{t("firstRun.title")}</h2>
          <p className="hint">{t("firstRun.description")}</p>
        </div>

        <div className="modal-section">
          <span className="field-label">{t("settings.language")}</span>
          <div className="segmented">
            <button
              type="button"
              className={config.ui.language === "pt-BR" ? "active" : ""}
              onClick={() => setLanguage("pt-BR")}
            >
              Português
            </button>
            <button
              type="button"
              className={config.ui.language === "en" ? "active" : ""}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
          </div>
        </div>

        <div className="modal-section">
          <FolderField
            label={t("settings.biblesFolder")}
            value={config.paths.bibles}
            onChange={(value) =>
              updateConfig(
                (current) => ({
                  ...current,
                  paths: { ...current.paths, bibles: value },
                }),
              )
            }
          />
        </div>

        <div className="modal-section">
          <FolderField
            label={t("settings.notesFolder")}
            value={config.paths.notes}
            onChange={(value) =>
              updateConfig(
                (current) => ({
                  ...current,
                  paths: { ...current.paths, notes: value },
                }),
              )
            }
          />
          <p className="hint">{t("firstRun.pathsHint")}</p>
        </div>

        <footer className="modal-footer">
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              updateConfig((current) => current, true);
              finishFirstRun();
            }}
          >
            {t("firstRun.start")}
          </button>
        </footer>
      </section>
    </div>
  );
}
