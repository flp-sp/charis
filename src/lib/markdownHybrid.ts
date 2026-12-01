import { syntaxTree } from "@codemirror/language";
import {
  StateEffect,
  type EditorState,
  type Extension,
  type Range,
} from "@codemirror/state";
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from "@codemirror/view";
import type { BookInfo } from "./types";
import { parseReferences } from "./noteRefs";

interface HybridOptions {
  getBooks: () => BookInfo[];
  onOpenReference: (
    book: string,
    chapter: number,
    verse: number | null,
  ) => void;
}

export const refreshNoteDecorations = StateEffect.define<null>();

const hiddenMark = Decoration.replace({});
const markupMark = Decoration.mark({ class: "cm-md-markup" });
const strongMark = Decoration.mark({ class: "cm-md-strong" });
const emphasisMark = Decoration.mark({ class: "cm-md-emphasis" });
const strikethroughMark = Decoration.mark({ class: "cm-md-strike" });
const inlineCodeMark = Decoration.mark({ class: "cm-md-inline-code" });
const codeBlockMark = Decoration.mark({ class: "cm-md-code-block" });
const quoteMark = Decoration.mark({ class: "cm-md-quote" });
const ruleMark = Decoration.mark({ class: "cm-md-rule" });
const headingMarks = [
  Decoration.mark({ class: "cm-md-heading cm-md-h1" }),
  Decoration.mark({ class: "cm-md-heading cm-md-h2" }),
  Decoration.mark({ class: "cm-md-heading cm-md-h3" }),
  Decoration.mark({ class: "cm-md-heading cm-md-h4" }),
  Decoration.mark({ class: "cm-md-heading cm-md-h5" }),
  Decoration.mark({ class: "cm-md-heading cm-md-h6" }),
];

function lineNumbersForSelection(state: EditorState): Set<number> {
  const lines = new Set<number>();
  for (const range of state.selection.ranges) {
    const fromLine = state.doc.lineAt(range.from).number;
    const toLine = state.doc.lineAt(range.to).number;
    for (let line = fromLine; line <= toLine; line += 1) {
      lines.add(line);
    }
  }
  return lines;
}

function containsNewline(text: string): boolean {
  return text.includes("\n");
}

function buildDecorations(
  view: EditorView,
  options: HybridOptions,
): DecorationSet {
  const state = view.state;
  const cursorLines = lineNumbersForSelection(state);
  const text = state.doc.toString();
  const ranges: Range<Decoration>[] = [];
  const codeRanges: Array<{ from: number; to: number }> = [];

  const hideOrDim = (from: number, to: number) => {
    if (from === to) {
      return;
    }
    if (
      containsNewline(state.sliceDoc(from, to)) ||
      cursorLines.has(state.doc.lineAt(from).number)
    ) {
      ranges.push(markupMark.range(from, to));
      return;
    }
    ranges.push(hiddenMark.range(from, to));
  };

  syntaxTree(state).iterate({
    enter: (node) => {
      const { from, to } = node;
      if (from === to) {
        return;
      }

      switch (node.name) {
        case "StrongEmphasis":
          ranges.push(strongMark.range(from, to));
          break;
        case "Emphasis":
          ranges.push(emphasisMark.range(from, to));
          break;
        case "Strikethrough":
          ranges.push(strikethroughMark.range(from, to));
          break;
        case "InlineCode":
          ranges.push(inlineCodeMark.range(from, to));
          codeRanges.push({ from, to });
          break;
        case "FencedCode":
        case "CodeBlock":
          ranges.push(codeBlockMark.range(from, to));
          codeRanges.push({ from, to });
          break;
        case "Blockquote":
          ranges.push(quoteMark.range(from, to));
          break;
        case "HorizontalRule":
          ranges.push(ruleMark.range(from, to));
          break;
        case "ATXHeading1":
        case "SetextHeading1":
          ranges.push(headingMarks[0].range(from, to));
          break;
        case "ATXHeading2":
        case "SetextHeading2":
          ranges.push(headingMarks[1].range(from, to));
          break;
        case "ATXHeading3":
          ranges.push(headingMarks[2].range(from, to));
          break;
        case "ATXHeading4":
          ranges.push(headingMarks[3].range(from, to));
          break;
        case "ATXHeading5":
          ranges.push(headingMarks[4].range(from, to));
          break;
        case "ATXHeading6":
          ranges.push(headingMarks[5].range(from, to));
          break;
        case "HeaderMark": {
          const trailingSpace = state.sliceDoc(to, to + 1) === " " ? 1 : 0;
          hideOrDim(from, to + trailingSpace);
          break;
        }
        case "EmphasisMark":
        case "CodeMark":
        case "QuoteMark":
        case "StrikethroughMark":
        case "CodeInfo":
          hideOrDim(from, to);
          break;
        case "ListMark":
          ranges.push(markupMark.range(from, to));
          break;
        default:
          break;
      }
    },
  });

  const isInsideCode = (from: number, to: number) =>
    codeRanges.some((range) => from >= range.from && to <= range.to);

  for (const reference of parseReferences(text, options.getBooks())) {
    if (isInsideCode(reference.from, reference.to)) {
      continue;
    }

    ranges.push(
      Decoration.mark({
        class: "cm-note-ref",
        attributes: {
          "data-note-book": reference.book,
          "data-note-chapter": String(reference.chapter),
          "data-note-verse":
            reference.verse === null ? "" : String(reference.verse),
          title: reference.label,
        },
      }).range(reference.innerFrom, reference.innerTo),
    );

    const bracketStyle = cursorLines.has(
      state.doc.lineAt(reference.innerFrom).number,
    )
      ? markupMark
      : hiddenMark;
    ranges.push(bracketStyle.range(reference.from, reference.innerFrom));
    ranges.push(bracketStyle.range(reference.innerTo, reference.to));
  }

  return Decoration.set(ranges, true);
}

export function hybridMarkdown(options: HybridOptions): Extension {
  const plugin = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = buildDecorations(view, options);
      }

      update(update: ViewUpdate) {
        const refreshed = update.transactions.some((transaction) =>
          transaction.effects.some((effect) =>
            effect.is(refreshNoteDecorations),
          ),
        );
        if (
          refreshed ||
          update.docChanged ||
          update.selectionSet ||
          update.viewportChanged
        ) {
          this.decorations = buildDecorations(update.view, options);
        }
      }
    },
    {
      decorations: (value) => value.decorations,
    },
  );

  const clickHandler = EditorView.domEventHandlers({
    click(event) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return false;
      }
      const element = target.closest<HTMLElement>("[data-note-book]");
      if (!element) {
        return false;
      }

      const book = element.dataset.noteBook;
      const chapter = Number(element.dataset.noteChapter);
      const verseText = element.dataset.noteVerse ?? "";
      const verse = verseText === "" ? null : Number(verseText);
      if (!book || !Number.isInteger(chapter) || chapter < 1) {
        return false;
      }
      if (verse !== null && (!Number.isInteger(verse) || verse < 1)) {
        return false;
      }

      event.preventDefault();
      options.onOpenReference(book, chapter, verse);
      return true;
    },
  });

  return [plugin, clickHandler];
}
