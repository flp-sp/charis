import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { readNote, writeNote } from "../lib/api";
import { useI18n } from "../lib/i18n";
import {
  hybridMarkdown,
  refreshNoteDecorations,
} from "../lib/markdownHybrid";
import { registerNoteFlush } from "../lib/notesFlush";
import type { BookInfo } from "../lib/types";

const AUTOSAVE_DELAY_MS = 700;

type SaveState = "saved" | "pending" | "saving" | "error";

interface NoteError {
  kind: "read" | "write";
  message: string;
}

interface ActiveNote {
  folder: string;
  book: string;
  chapter: number;
  content: string;
  savedContent: string;
  dirty: boolean;
  saving: boolean;
  savePromise: Promise<void> | null;
  pending: boolean;
}

interface NoteEditorProps {
  notesFolder: string;
  book: string;
  chapter: number;
  books: BookInfo[];
  onOpenReference: (
    book: string,
    chapter: number,
    verse: number | null,
  ) => void;
}

const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "transparent",
    color: "var(--text)",
  },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily: "inherit",
    lineHeight: "1.7",
  },
  ".cm-content": {
    padding: "0.35rem 0",
    caretColor: "var(--accent)",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "var(--accent)",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, .cm-content ::selection":
    {
      backgroundColor: "var(--focus)",
    },
});

function noteKey(note: ActiveNote): string {
  return `${note.folder}\u0000${note.book}\u0000${note.chapter}`;
}

export function NoteEditor({
  notesFolder,
  book,
  chapter,
  books,
  onOpenReference,
}: NoteEditorProps) {
  const { t } = useI18n();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const booksRef = useRef<BookInfo[]>(books);
  const onOpenReferenceRef = useRef(onOpenReference);
  const activeNoteRef = useRef<ActiveNote | null>(null);
  const timerRef = useRef<number | null>(null);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);
  const editableCompartment = useMemo(() => new Compartment(), []);

  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [error, setError] = useState<NoteError | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    booksRef.current = books;
    viewRef.current?.dispatch({ effects: refreshNoteDecorations.of(null) });
  }, [books]);

  useEffect(() => {
    onOpenReferenceRef.current = onOpenReference;
  }, [onOpenReference]);

  const cancelScheduledSave = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const persist = useCallback(
    async (note: ActiveNote) => {
      if (note.saving) {
        note.pending = true;
        return;
      }

      const content = note.content;
      note.saving = true;
      if (mountedRef.current && activeNoteRef.current === note) {
        setSaveState("saving");
      }

      const work = (async () => {
        try {
          await writeNote(note.folder, note.book, note.chapter, content);
          note.savedContent = content;
          note.dirty = note.content !== content;
          if (mountedRef.current && activeNoteRef.current === note) {
            setDirty(note.dirty);
            setSaveState(note.dirty ? "pending" : "saved");
            setError(null);
          }
        } catch (cause) {
          note.dirty = true;
          if (mountedRef.current && activeNoteRef.current === note) {
            setDirty(true);
            setSaveState("error");
            setError({ kind: "write", message: String(cause) });
          }
        } finally {
          note.saving = false;
          note.savePromise = null;
          if (note.pending) {
            note.pending = false;
            if (note.dirty) {
              void persist(note);
            }
          }
        }
      })();

      note.savePromise = work;
      await work;
    },
    [],
  );

  const scheduleSave = useCallback(() => {
    cancelScheduledSave();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const note = activeNoteRef.current;
      if (note && note.dirty) {
        void persist(note);
      }
    }, AUTOSAVE_DELAY_MS);
  }, [cancelScheduledSave, persist]);

  const flush = useCallback(
    async (note: ActiveNote | null = activeNoteRef.current) => {
      cancelScheduledSave();
      if (!note) {
        return;
      }
      while (note.saving && note.savePromise) {
        await note.savePromise;
      }
      if (note.dirty) {
        await persist(note);
      }
      while (note.saving && note.savePromise) {
        await note.savePromise;
      }
    },
    [cancelScheduledSave, persist],
  );

  const extensions = useMemo(
    () => [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
      markdown(),
      EditorView.lineWrapping,
      editableCompartment.of(EditorView.editable.of(true)),
      hybridMarkdown({
        getBooks: () => booksRef.current,
        onOpenReference: (targetBook, targetChapter, verse) =>
          onOpenReferenceRef.current(targetBook, targetChapter, verse),
      }),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged) {
          return;
        }
        const note = activeNoteRef.current;
        if (!note) {
          return;
        }
        note.content = update.state.doc.toString();
        note.dirty = note.content !== note.savedContent;
        if (mountedRef.current) {
          setDirty(note.dirty);
          setError(null);
        }
        if (note.dirty) {
          scheduleSave();
        } else {
          cancelScheduledSave();
          if (mountedRef.current) {
            setSaveState("saved");
          }
        }
      }),
      editorTheme,
      EditorView.contentAttributes.of({ spellcheck: "true" }),
    ],
    [cancelScheduledSave, editableCompartment, scheduleSave],
  );

  const applyContent = useCallback(
    (content: string, keepSelection: boolean) => {
      const view = viewRef.current;
      if (!view) {
        return;
      }

      if (view.state.doc.toString() === content) {
        if (!keepSelection) {
          view.dispatch({ selection: { anchor: 0 } });
        }
        return;
      }

      const anchor = keepSelection
        ? Math.min(view.state.selection.main.anchor, content.length)
        : 0;
      view.setState(
        EditorState.create({
          doc: content,
          extensions,
          selection: { anchor },
        }),
      );
    },
    [extensions],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    const view = new EditorView({
      state: EditorState.create({ doc: "", extensions }),
      parent: host,
    });

    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [extensions]);

  useEffect(() => {
    let cancelled = false;
    const nextKey = `${notesFolder}\u0000${book}\u0000${chapter}`;
    const previous = activeNoteRef.current;
    const previousKey = previous ? noteKey(previous) : null;

    loadingRef.current = true;
    setLoading(true);
    setError(null);
    const view = viewRef.current;
    view?.dispatch({
      effects: editableCompartment.reconfigure(EditorView.editable.of(false)),
    });

    void (async () => {
      if (previous && previousKey !== nextKey) {
        await flush(previous);
      }
      if (cancelled) {
        return;
      }

      try {
        const note = await readNote(notesFolder, book, chapter);
        if (cancelled) {
          return;
        }
        activeNoteRef.current = {
          folder: notesFolder,
          book,
          chapter,
          content: note.content,
          savedContent: note.content,
          dirty: false,
          saving: false,
          savePromise: null,
          pending: false,
        };
        applyContent(note.content, false);
        setDirty(false);
        setSaveState("saved");
      } catch (cause) {
        if (!cancelled) {
          activeNoteRef.current = null;
          setSaveState("error");
          setError({ kind: "read", message: String(cause) });
        }
      } finally {
        if (!cancelled) {
          loadingRef.current = false;
          setLoading(false);
          viewRef.current?.dispatch({
            effects: editableCompartment.reconfigure(EditorView.editable.of(true)),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    applyContent,
    book,
    chapter,
    editableCompartment,
    flush,
    notesFolder,
  ]);

  useEffect(() => {
    const handleFocus = () => {
      const note = activeNoteRef.current;
      if (!note || note.dirty || note.saving || loadingRef.current) {
        return;
      }

      void readNote(note.folder, note.book, note.chapter)
        .then((fresh) => {
          const current = activeNoteRef.current;
          if (
            !current ||
            current !== note ||
            current.dirty ||
            current.saving ||
            loadingRef.current ||
            fresh.content === current.content
          ) {
            return;
          }

          current.content = fresh.content;
          current.savedContent = fresh.content;
          current.dirty = false;
          applyContent(fresh.content, true);
          if (mountedRef.current) {
            setDirty(false);
            setSaveState("saved");
            setError(null);
          }
        })
        .catch((cause) => {
          if (mountedRef.current && activeNoteRef.current === note) {
            setSaveState("error");
            setError({ kind: "read", message: String(cause) });
          }
        });
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [applyContent]);

  useEffect(() => registerNoteFlush(() => flush()), [flush]);

  useEffect(() => {
    return () => {
      void flush();
    };
  }, [flush]);

  return (
    <div className="notes-editor">
      <div className="notes-editor-host" ref={hostRef} />
      <footer className="notes-footer">
        {loading ? (
          <span className="status">{t("notes.loading")}</span>
        ) : error ? (
          <span className="status status-error" role="alert">
            {t(
              error.kind === "read"
                ? "notes.readError"
                : "notes.writeError",
              { message: error.message },
            )}
          </span>
        ) : saveState === "saving" ? (
          <span className="status">{t("notes.saving")}</span>
        ) : dirty || saveState === "pending" ? (
          <span className="status">{t("notes.pending")}</span>
        ) : (
          <span className="status">{t("notes.saved")}</span>
        )}
      </footer>
    </div>
  );
}
