import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { useEffect, useState } from "react";
import { importBible, inspectBible, listBibles } from "../lib/api";
import { useBiblesRefresh } from "../lib/bibles";
import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import type { ImportInspection } from "../lib/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { FolderField } from "./FolderField";

type BibleStatus =
  | { kind: "ok"; valid: number; invalid: number }
  | { kind: "error"; message: string }
  | null;

type ImportState =
  | { kind: "idle" }
  | { kind: "working"; phase: "validating" | "copying" }
  | { kind: "success"; version: string }
  | { kind: "error"; message: string };

interface PendingImport {
  source: string;
  inspection: ImportInspection;
}

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const { config, updateConfig } = useConfig();
  const { revision, refresh } = useBiblesRefresh();
  const { t } = useI18n();
  const [bibleStatus, setBibleStatus] = useState<BibleStatus>(null);
  const [importState, setImportState] = useState<ImportState>({ kind: "idle" });
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null,
  );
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
  }, [open, biblesPath, revision]);

  useEffect(() => {
    if (!open) {
      setImportState({ kind: "idle" });
      setPendingImport(null);
    }
  }, [open]);

  if (!open || !config) {
    return null;
  }

  async function runImport(
    source: string,
    inspection: ImportInspection,
    overwrite: boolean,
  ) {
    setImportState({ kind: "working", phase: "copying" });
    try {
      await importBible(biblesPath, source, overwrite);
      setImportState({ kind: "success", version: inspection.version });
      refresh();
    } catch (cause) {
      setImportState({ kind: "error", message: String(cause) });
    }
  }

  async function chooseBibleFile() {
    let selected: string | string[] | null;
    try {
      selected = await openDialog({
        directory: false,
        multiple: false,
        filters: [{ name: "JSON", extensions: ["json"] }],
        title: t("import.pickTitle"),
      });
    } catch (cause) {
      setImportState({ kind: "error", message: String(cause) });
      return;
    }
    if (typeof selected !== "string") {
      return;
    }

    setImportState({ kind: "working", phase: "validating" });
    try {
      const inspection = await inspectBible(biblesPath, selected);
      if (inspection.exists && !inspection.sameFile) {
        setImportState({ kind: "idle" });
        setPendingImport({ source: selected, inspection });
        return;
      }
      await runImport(selected, inspection, false);
    } catch (cause) {
      setImportState({ kind: "error", message: String(cause) });
    }
  }

  const setLanguage = (language: "pt-BR" | "en") =>
    updateConfig(
      (current) => ({ ...current, ui: { ...current.ui, language } }),
    );

  const setTheme = (theme: "light" | "dark") =>
    updateConfig(
      (current) => ({ ...current, ui: { ...current.ui, theme } }),
    );

  const importBusy = importState.kind === "working";
  const importLabel = importBusy
    ? importState.phase === "validating"
      ? t("import.validating")
      : t("import.importing")
    : t("import.action");

  return (
    <>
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
            <div className="field-row">
              <button
                type="button"
                className="button"
                onClick={chooseBibleFile}
                disabled={!biblesPath || importBusy}
                aria-busy={importBusy}
              >
                {importLabel}
              </button>
            </div>
            {importState.kind === "success" && (
              <p className="status">
                {t("import.success", { version: importState.version })}
              </p>
            )}
            {importState.kind === "error" && (
              <p className="status status-error">
                {t("import.error", { message: importState.message })}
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

      {pendingImport && (
        <ConfirmDialog
          title={t("import.confirmTitle")}
          message={t("import.confirmBody", {
            fileName: pendingImport.inspection.fileName,
          })}
          confirmLabel={t("import.confirm")}
          cancelLabel={t("import.cancel")}
          onCancel={() => setPendingImport(null)}
          onConfirm={() => {
            const pending = pendingImport;
            setPendingImport(null);
            void runImport(pending.source, pending.inspection, true);
          }}
        />
      )}
    </>
  );
}
