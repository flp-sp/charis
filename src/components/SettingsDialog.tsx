import { useEffect, useState } from "react";
import { listBibles } from "../lib/api";
import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import { FolderField } from "./FolderField";

type BibleStatus =
  | { kind: "ok"; valid: number; invalid: number }
  | { kind: "error"; message: string }
  | null;

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { config, updateConfig } = useConfig();
  const { t } = useI18n();
  const [bibleStatus, setBibleStatus] = useState<BibleStatus>(null);
  const biblesPath = config?.paths.bibles ?? "";

  useEffect(() => {
    if (!open || !biblesPath) {
      setBibleStatus(null);
      return;
    }

    let active = true;
    setBibleStatus(null);

    void listBibles(biblesPath)
      .then((catalog) => {
        if (active) {
          setBibleStatus({
            kind: "ok",
            valid: catalog.bibles.length,
            invalid: catalog.invalid.length,
          });
        }
      })
      .catch((cause) => {
        if (active) {
          setBibleStatus({ kind: "error", message: String(cause) });
        }
      });

    return () => {
      active = false;
    };
  }, [open, biblesPath]);

  if (!open || !config) {
    return null;
  }

  const setLanguage = (language: "pt-BR" | "en") =>
    updateConfig(
      (current) => ({ ...current, ui: { ...current.ui, language } }),
    );

  const setTheme = (theme: "light" | "dark") =>
    updateConfig(
      (current) => ({ ...current, ui: { ...current.ui, theme } }),
    );

  return (
    <div className="modal-backdrop">
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="modal-header">
          <h2 id="settings-title">{t("settings.title")}</h2>
          <button
            type="button"
            className="button button-ghost"
            onClick={onClose}
            aria-label={t("settings.close")}
          >
            ✕
          </button>
        </header>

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
          <span className="field-label">{t("settings.theme")}</span>
          <div className="segmented">
            <button
              type="button"
              className={config.ui.theme === "light" ? "active" : ""}
              onClick={() => setTheme("light")}
            >
              {t("theme.light")}
            </button>
            <button
              type="button"
              className={config.ui.theme === "dark" ? "active" : ""}
              onClick={() => setTheme("dark")}
            >
              {t("theme.dark")}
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
          {bibleStatus && bibleStatus.kind === "ok" && (
            <p className="status">
              {t("settings.biblesOk", { count: bibleStatus.valid })}
              {bibleStatus.invalid > 0
                ? ` · ${t("settings.biblesBad", { count: bibleStatus.invalid })}`
                : ""}
            </p>
          )}
          {bibleStatus && bibleStatus.kind === "error" && (
            <p className="status status-error">
              {t("settings.biblesError", { message: bibleStatus.message })}
            </p>
          )}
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
        </div>

        <footer className="modal-footer">
          <span className="hint">{t("settings.hint")}</span>
          <button type="button" className="button" onClick={onClose}>
            {t("settings.close")}
          </button>
        </footer>
      </section>
    </div>
  );
}
