import { useEffect, useMemo, useState } from "react";
import { listBibles, listBooks } from "../lib/api";
import { useBiblesRefresh } from "../lib/bibles";
import { useConfig } from "../lib/config";
import { useI18n } from "../lib/i18n";
import type { BibleCatalog, BookInfo, SidebarTarget } from "../lib/types";

type BibleState =
  | { kind: "loading" }
  | { kind: "ready"; catalog: BibleCatalog }
  | { kind: "error"; message: string };

type BookState =
  | { kind: "loading" }
  | { kind: "ready"; books: BookInfo[] }
  | { kind: "error"; message: string };

interface SidebarProps {
  onOpenSettings: () => void;
}

export function Sidebar({ onOpenSettings }: SidebarProps) {
  const { config, updateConfig } = useConfig();
  const { revision } = useBiblesRefresh();
  const { t } = useI18n();
  const [bibleState, setBibleState] = useState<BibleState>({ kind: "loading" });
  const [bookState, setBookState] = useState<BookState>({ kind: "loading" });

  const biblesPath = config?.paths.bibles ?? "";
  const target: SidebarTarget = config?.sidebarTarget ?? "middle";
  const column = target === "right" ? config?.right : config?.middle;
  const version = column?.version ?? "";
  const book = column?.book ?? "";
  const chapter = column?.chapter ?? 1;
  const middleVersion = config?.middle.version ?? "";

  useEffect(() => {
    if (!biblesPath) {
      setBibleState({
        kind: "ready",
        catalog: { folder: "", bibles: [], invalid: [] },
      });
      return;
    }

    let active = true;
    setBibleState({ kind: "loading" });

    void listBibles(biblesPath)
      .then((catalog) => {
        if (active) {
          setBibleState({ kind: "ready", catalog });
        }
      })
      .catch((cause) => {
        if (active) {
          setBibleState({ kind: "error", message: String(cause) });
        }
      });

    return () => {
      active = false;
    };
  }, [biblesPath, revision]);

  const catalog = bibleState.kind === "ready" ? bibleState.catalog : null;
  const versions = useMemo(
    () => catalog?.bibles.map((entry) => entry.version) ?? [],
    [catalog],
  );
  const middleMissing =
    versions.length > 0 &&
    middleVersion !== "" &&
    !versions.includes(middleVersion);

  useEffect(() => {
    if (!biblesPath || bibleState.kind === "loading") {
      setBookState({ kind: "loading" });
      return;
    }
    if (bibleState.kind === "error") {
      setBookState({ kind: "error", message: bibleState.message });
      return;
    }
    if (versions.length === 0 || !middleVersion || middleMissing) {
      setBookState({ kind: "ready", books: [] });
      return;
    }

    let active = true;
    setBookState({ kind: "loading" });

    void listBooks(biblesPath, middleVersion)
      .then((books) => {
        if (active) {
          setBookState({ kind: "ready", books });
        }
      })
      .catch((cause) => {
        if (active) {
          setBookState({ kind: "error", message: String(cause) });
        }
      });

    return () => {
      active = false;
    };
  }, [bibleState, biblesPath, middleMissing, middleVersion]);

  const books = bookState.kind === "ready" ? bookState.books : [];
  const selectedBook = books.find((entry) => entry.abbrev === book);
  const chapterCount = selectedBook?.chapterCount ?? 0;
  const chapterNumbers = useMemo(() => {
    const numbers = Array.from(
      { length: chapterCount },
      (_, index) => index + 1,
    );
    if (chapter > 0 && !numbers.includes(chapter)) {
      numbers.push(chapter);
      numbers.sort((a, b) => a - b);
    }
    return numbers;
  }, [chapter, chapterCount]);

  if (!config) {
    return null;
  }

  const updateColumn = (
    changes: Partial<{ version: string; book: string; chapter: number }>,
  ) => {
    updateConfig((current) => {
      if (current.sidebarTarget === "right") {
        return {
          ...current,
          right: {
            ...current.right,
            tab: "bible",
            ...changes,
          },
          rightInitialized: true,
        };
      }
      return { ...current, middle: { ...current.middle, ...changes } };
    });
  };

  const showFields = catalog !== null && catalog.bibles.length > 0;

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <div className="sidebar-head-row">
          <h1 className="brand" lang="el">
            χάρις
          </h1>
          <button
            type="button"
            className="button button-ghost sidebar-toggle"
            aria-label={t("sidebar.collapse")}
            title={t("sidebar.collapse")}
            onClick={() =>
              updateConfig((current) => ({
                ...current,
                sidebarCollapsed: true,
              }))
            }
          >
            «
          </button>
        </div>
        <p className="tagline">{t("brand.tagline")}</p>
      </div>

      <div className="sidebar-body">
        <h2 className="section-title">{t("layout.sidebar")}</h2>

        {!biblesPath && (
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
        )}

        {bibleState.kind === "loading" && (
          <p className="status">{t("sidebar.loading")}</p>
        )}
        {bibleState.kind === "error" && (
          <p className="status status-error">
            {t("sidebar.loadError", { message: bibleState.message })}
          </p>
        )}
        {catalog && biblesPath && catalog.bibles.length === 0 && (
          <p className="status">{t("sidebar.noVersions")}</p>
        )}
        {catalog && catalog.invalid.length > 0 && (
          <p className="status">
            {t("sidebar.invalidFiles", { count: catalog.invalid.length })}
          </p>
        )}

        {showFields && (
          <div className="sidebar-fields">
            <label className="field">
              <span className="field-label">{t("sidebar.target")}</span>
              <select
                className="select"
                value={target}
                onChange={(event) =>
                  updateConfig((current) => ({
                    ...current,
                    sidebarTarget: event.target.value as SidebarTarget,
                  }))
                }
              >
                <option value="middle">{t("sidebar.targetMiddle")}</option>
                <option value="right">{t("sidebar.targetRight")}</option>
              </select>
            </label>

            <label className="field">
              <span className="field-label">{t("sidebar.version")}</span>
              <select
                className="select"
                value={version}
                onChange={(event) =>
                  updateColumn({ version: event.target.value })
                }
              >
                {version === "" && <option value="">—</option>}
                {version !== "" && !versions.includes(version) && (
                  <option value={version}>{version}</option>
                )}
                {versions.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </select>
            </label>

            {middleMissing && (
              <p className="status status-error">
                {t("sidebar.middleVersionMissing", { version: middleVersion })}
              </p>
            )}

            {bookState.kind === "loading" && (
              <p className="status">{t("sidebar.loadingBooks")}</p>
            )}
            {bookState.kind === "error" && (
              <p className="status status-error">
                {t("sidebar.booksError", { message: bookState.message })}
              </p>
            )}

            {!middleMissing && books.length > 0 && (
              <>
                <label className="field">
                  <span className="field-label">{t("sidebar.book")}</span>
                  <select
                    className="select"
                    value={book}
                    onChange={(event) =>
                      updateColumn({ book: event.target.value, chapter: 1 })
                    }
                  >
                    {book === "" && <option value="">—</option>}
                    {book !== "" && !selectedBook && (
                      <option value={book}>{book}</option>
                    )}
                    {books.map((entry) => (
                      <option key={entry.abbrev} value={entry.abbrev}>
                        {entry.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">{t("sidebar.chapter")}</span>
                  <select
                    className="select"
                    value={String(chapter)}
                    disabled={chapterNumbers.length === 0}
                    onChange={(event) =>
                      updateColumn({ chapter: Number(event.target.value) })
                    }
                  >
                    {chapterNumbers.map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
