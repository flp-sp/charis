import type { BookInfo } from "./types";

export interface NoteReference {
  from: number;
  to: number;
  innerFrom: number;
  innerTo: number;
  book: string;
  chapter: number;
  verse: number | null;
  label: string;
}

const DIRECTIVE = /\[\[([^\[\]\n]+)\]\]/g;
const TARGET = /^(.+?)\s+(\d+)(?::(\d+))?(?:\s+\([^)]+\))?$/;

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function parseReferences(
  text: string,
  books: BookInfo[],
): NoteReference[] {
  if (books.length === 0) {
    return [];
  }

  const byAbbrev = new Map<string, BookInfo>();
  const byName = new Map<string, BookInfo>();
  for (const book of books) {
    byAbbrev.set(normalize(book.abbrev), book);
    byName.set(normalize(book.name), book);
  }

  const references: NoteReference[] = [];
  for (const match of text.matchAll(DIRECTIVE)) {
    const raw = match[1];
    const target = TARGET.exec(raw.trim());
    if (!target) {
      continue;
    }

    const [, rawBook, rawChapter, rawVerse] = target;
    const book =
      byAbbrev.get(normalize(rawBook)) ?? byName.get(normalize(rawBook));
    if (!book) {
      continue;
    }

    const chapter = Number(rawChapter);
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapterCount) {
      continue;
    }

    const verse = rawVerse ? Number(rawVerse) : null;
    if (verse !== null && (!Number.isInteger(verse) || verse < 1)) {
      continue;
    }

    const start = match.index ?? 0;
    const end = start + match[0].length;
    references.push({
      from: start,
      to: end,
      innerFrom: start + 2,
      innerTo: end - 2,
      book: book.abbrev,
      chapter,
      verse,
      label: raw.trim(),
    });
  }

  return references;
}
