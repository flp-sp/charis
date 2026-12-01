import { useCallback, useEffect, useState } from "react";
import { checkFolder } from "../lib/api";
import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import { FolderField } from "./FolderField";

interface FolderRecoveryDialogProps {
  onClose: () => void;
}

interface FolderIssues {
  bibles: boolean;
  notes: boolean;
}

export function FolderRecoveryDialog({ onClose }: FolderRecoveryDialogProps) {
  const { config, updateConfig } = useConfig();
  const { t } = useI18n();
  const [issues, setIssues] = useState<FolderIssues>({
    bibles: true,
    notes: true,
  });
  const bibles = config?.paths.bibles ?? "";
  const notes = config?.paths.notes ?? "";

  const dismiss = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    let active = true;

    void Promise.all([checkFolder(bibles), checkFolder(notes)])
      .then(([biblesOk, notesOk]) => {
        if (!active) {
          return;
        }
        if (biblesOk && notesOk) {
          dismiss();
          return;
        }
        setIssues({ bibles: !biblesOk, notes: !notesOk });
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [bibles, notes, dismiss]);

  if (!config) {
    return null;
  }

  return (
    <div className="modal-backdrop">
      <section
        className="modal modal-first-run"
        role="dialog"
        aria-modal="true"
        aria-labelledby="folder-recovery-title"
      >
        <header className="modal-header">
          <h2 id="folder-recovery-title">{t("recovery.title")}</h2>
        </header>

        <div className="modal-section">
          <p className="hint">{t("recovery.description")}</p>
        </div>

        {issues.bibles && (
          <div className="modal-section">
            <FolderField
              label={t("settings.biblesFolder")}
              value={bibles}
              onChange={(value) =>
                updateConfig((current) => ({
                  ...current,
                  paths: { ...current.paths, bibles: value },
                }))
              }
            />
            <p className="status status-error">{t("recovery.biblesMissing")}</p>
          </div>
        )}

        {issues.notes && (
          <div className="modal-section">
            <FolderField
              label={t("settings.notesFolder")}
              value={notes}
              onChange={(value) =>
                updateConfig((current) => ({
                  ...current,
                  paths: { ...current.paths, notes: value },
                }))
              }
            />
            <p className="status status-error">{t("recovery.notesMissing")}</p>
          </div>
        )}

        <footer className="modal-footer modal-footer-actions">
          <button type="button" className="button" onClick={dismiss}>
            {t("recovery.continue")}
          </button>
        </footer>
      </section>
    </div>
  );
}
