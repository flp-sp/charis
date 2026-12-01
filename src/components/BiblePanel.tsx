import { useEffect, useRef, useState } from "react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { readChapter } from "../lib/api";
import { useI18n } from "../lib/i18n";
import type { Chapter, ColumnState, VerseHighlight } from "../lib/types";

type ChapterState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; chapter: Chapter }
  | { kind: "error"; message: string };

interface BiblePanelProps {
  folder: string;
  column: ColumnState;
  onOpenSettings: () => void;
  highlight?: VerseHighlight | null;
}

export function BiblePanel({
  folder,
  column,
  onOpenSettings,
  highlight,
}: BiblePanelProps) {
  const { t } = useI18n();
  const [state, setState] = useState<ChapterState>({ kind: "idle" });
  const [copyError, setCopyError] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    if (!folder || !column.version || !column.book || !column.chapter) {
      setState({ kind: "idle" });
      return;
    }

    let active = true;
    setState({ kind: "loading" });
    setCopyError(null);

    void readChapter(folder, column.version, column.book, column.chapter)
      .then((chapter) => {
        if (active) {
          setState({ kind: "ready", chapter });
        }
      })
      .catch((cause) => {
        if (active) {
          setState({ kind: "error", message: String(cause) });
        }
      });

    return () => {
      active = false;
    };
  }, [column.book, column.chapter, column.version, folder]);

  useEffect(() => {
    if (!folder || !column.version || !column.book || !column.chapter) {
      return;
    }
    let active = true;
    const version = column.version;
    const book = column.book;
    const chapter = column.chapter;

    const handleFocus = () => {
      void readChapter(folder, version, book, chapter)
        .then((fresh) => {
          if (active) {
            setState({ kind: "ready", chapter: fresh });
          }
        })
        .catch(() => undefined);
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, [column.book, column.chapter, column.version, folder]);

  useEffect(() => {
    if (!highlight || state.kind !== "ready") {
      return;
    }
    if (
      highlight.book !== state.chapter.book ||
      highlight.chapter !== state.chapter.chapter
    ) {
      return;
    }
    const element = listRef.current?.querySelector<HTMLElement>(
      `[data-verse="${highlight.verse}"]`,
    );
    element?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlight, state]);

  async function copyReference(chapter: Chapter, verse: number) {
    const reference = `${chapter.bookName} ${chapter.chapter}:${verse} (${chapter.version})`;
    try {
      await writeText(reference);
      setCopyError(null);
    } catch (cause) {
      setCopyError(String(cause));
    }
  }

  if (!folder) {
    return (
      <div className="column-body bible-panel">
        <p className="status">
          {t("sidebar.emptyFolder")}{" "}
          <button
            type="button"
            className="button button-inline"
            onClick={onOpenSettings}
          >
            {t("sidebar.configure")}
          </button>
        </p>
      </div>
    );
  }

  if (state.kind === "idle") {
    return (
      <div className="column-body bible-panel">
        <p className="status">{t("bible.emptySelection")}</p>
      </div>
    );
  }

  if (state.kind === "loading") {
    return (
      <div className="column-body bible-panel">
        <p className="status">{t("bible.loadingChapter")}</p>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="column-body bible-panel">
        <p className="status status-error">
          {t("bible.chapterError", { message: state.message })}
        </p>
      </div>
    );
  }

  const { chapter } = state;

  return (
    <div className="column-body bible-panel">
      <header className="bible-meta">
        <h2 className="bible-book">
          {chapter.bookName} {chapter.chapter}
        </h2>
        <span className="bible-version">{chapter.version}</span>
      </header>

      <ol className="verse-list" ref={listRef}>
        {chapter.verses.map((verse, index) => {
          const number = index + 1;
          const reference = `${chapter.bookName} ${chapter.chapter}:${number} (${chapter.version})`;
          const highlighted =
            highlight !== undefined &&
            highlight !== null &&
            highlight.book === chapter.book &&
            highlight.chapter === chapter.chapter &&
            highlight.verse === number;
          return (
            <li
              key={number}
              className={`verse${highlighted ? " verse-highlight" : ""}`}
              data-verse={number}
            >
              <button
                type="button"
                className="verse-number"
                title={`${t("bible.copyReference")}: ${reference}`}
                aria-label={`${t("bible.copyReference")}: ${reference}`}
                onClick={() => void copyReference(chapter, number)}
              >
                {number}
              </button>
              <span className="verse-text">{verse}</span>
            </li>
          );
        })}
      </ol>

      {copyError && (
        <p className="status status-error" role="alert">
          {t("bible.copyError", { message: copyError })}
        </p>
      )}
    </div>
  );
}
