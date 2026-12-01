type NoteFlush = () => Promise<void>;

const pendingFlushes = new Set<NoteFlush>();

export function registerNoteFlush(flush: NoteFlush): () => void {
  pendingFlushes.add(flush);
  return () => {
    pendingFlushes.delete(flush);
  };
}

export async function flushNotes(): Promise<void> {
  await Promise.allSettled(Array.from(pendingFlushes, (flush) => flush()));
}
