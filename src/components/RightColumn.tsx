import { useEffect } from "react";
import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import type { RightTab } from "../lib/types";
import { BiblePanel } from "./BiblePanel";

interface RightColumnProps {
  onOpenSettings: () => void;
}

export function RightColumn({ onOpenSettings }: RightColumnProps) {
  const { config, updateConfig } = useConfig();
  const { t } = useI18n();
  const tab: RightTab = config?.right.tab ?? "notes";
  const initialized = config?.rightInitialized ?? false;

  useEffect(() => {
    if (tab === "bible" && !initialized) {
      updateConfig((current) => ({ ...current, rightInitialized: true }));
    }
  }, [initialized, tab, updateConfig]);

  if (!config) {
    return null;
  }

  const openTab = (next: RightTab) => {
    updateConfig((current) => {
      if (next === "bible" && !current.rightInitialized) {
        if (current.right.tab === "notes") {
          return {
            ...current,
            right: {
              ...current.right,
              tab: "bible",
              version: current.middle.version,
              book: current.middle.book,
              chapter: current.middle.chapter,
            },
            rightInitialized: true,
          };
        }
        return { ...current, rightInitialized: true };
      }
      return { ...current, right: { ...current.right, tab: next } };
    });
  };

  return (
    <section className="column column-right">
      <header
        className="column-header right-navbar"
        role="tablist"
        aria-label={t("layout.right")}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "bible"}
          className={`tab-button${tab === "bible" ? " active" : ""}`}
          onClick={() => openTab("bible")}
        >
          {t("tabs.bible")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "notes"}
          className={`tab-button${tab === "notes" ? " active" : ""}`}
          onClick={() => openTab("notes")}
        >
          {t("tabs.notes")}
        </button>
      </header>

      {tab === "bible" ? (
        <BiblePanel
          folder={config.paths.bibles}
          column={config.right}
          onOpenSettings={onOpenSettings}
        />
      ) : (
        <div className="column-body notes-placeholder">
          <p className="placeholder">{t("notes.placeholder")}</p>
        </div>
      )}
    </section>
  );
}
