import { useEffect, useState } from "react";
import { listBooks } from "../lib/api";
import { useBiblesRefresh } from "../lib/bibles";
import { useI18n } from "../lib/i18n";
import type { BookInfo } from "../lib/types";
import { NoteEditor } from "./NoteEditor";

interface NotesPanelProps {
  notesFolder: string;
  biblesFolder: string;
  middleVersion: string;
  middleBook: string;
  middleChapter: number;
  onOpenSettings: () => void;
  onOpenReference: (
    book: string,
    chapter: number,
    verse: number | null,
  ) => void;
}

export function NotesPanel({
  notesFolder,
  biblesFolder,
  middleVersion,
  middleBook,
  middleChapter,
  onOpenSettings,
  onOpenReference,
}: NotesPanelProps) {
  const { t } = useI18n();
  const { revision } = useBiblesRefresh();
  const [books, setBooks] = useState<BookInfo[]>([]);

  useEffect(() => {
    if (!biblesFolder || !middleVersion) {
      setBooks([]);
      return;
    }

    let active = true;

    void listBooks(biblesFolder, middleVersion)
      .then((result) => {
        if (active) {
          setBooks(result);
        }
      })
      .catch(() => {
        if (active) {
          setBooks([]);
        }
      });

    return () => {
      active = false;
    };
  }, [biblesFolder, middleVersion, revision]);

  if (!notesFolder) {
    return (
      <div className="column-body notes-panel">
        <div className="notes-message">
          <p className="status">
            {t("notes.emptyFolder")}{" "}
            <button
              type="button"
              className="button button-inline"
              onClick={onOpenSettings}
            >
              {t("notes.configure")}
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (!middleBook || middleChapter < 1) {
    return (
      <div className="column-body notes-panel">
        <div className="notes-message">
          <p className="status">{t("notes.emptySelection")}</p>
        </div>
      </div>
    );
  }

  const bookName =
    books.find((entry) => entry.abbrev === middleBook)?.name ?? middleBook;
  const bookChapterCount = books.find(
    (entry) => entry.abbrev === middleBook,
  )?.chapterCount;
  const chapterMissing =
    bookChapterCount !== undefined && middleChapter > bookChapterCount;

  if (chapterMissing) {
    return (
      <div className="column-body notes-panel">
        <div className="notes-message">
          <p className="status">{t("notes.emptySelection")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="column-body notes-panel">
      <header className="notes-header">
        <h2 className="bible-book">
          {bookName} {middleChapter}
        </h2>
      </header>
      <NoteEditor
        notesFolder={notesFolder}
        book={middleBook}
        chapter={middleChapter}
        books={books}
        onOpenReference={onOpenReference}
      />
    </div>
  );
}
