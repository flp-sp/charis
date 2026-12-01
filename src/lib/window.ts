import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useRef } from "react";
import type { WindowState } from "./types";

interface WindowTrackingOptions {
  read: () => WindowState;
  onChange: (state: WindowState) => void;
  onClose: (state: WindowState) => Promise<void>;
}

const DEBOUNCE_MS = 500;

export function useWindowTracking(options: WindowTrackingOptions) {
  const readRef = useRef(options.read);
  const changeRef = useRef(options.onChange);
  const closeRef = useRef(options.onClose);
  readRef.current = options.read;
  changeRef.current = options.onChange;
  closeRef.current = options.onClose;

  useEffect(() => {
    const appWindow = getCurrentWindow();
    const unlisteners: Array<() => void> = [];
    let disposed = false;
    let closing = false;
    let timer: number | null = null;

    async function capture(): Promise<WindowState | null> {
      try {
        const [size, position, scale, maximized] = await Promise.all([
          appWindow.innerSize(),
          appWindow.outerPosition(),
          appWindow.scaleFactor(),
          appWindow.isMaximized(),
        ]);
        const logicalSize = size.toLogical(scale);
        const logicalPosition = position.toLogical(scale);
        return {
          width: Math.max(1, Math.round(logicalSize.width)),
          height: Math.max(1, Math.round(logicalSize.height)),
          x: Math.round(logicalPosition.x),
          y: Math.round(logicalPosition.y),
          maximized,
        };
      } catch {
        return null;
      }
    }

    async function persistCapture(): Promise<void> {
      const measured = await capture();
      if (!measured || disposed || closing) {
        return;
      }
      const current = readRef.current();
      const next = measured.maximized
        ? { ...current, maximized: true }
        : measured;
      if (
        next.width === current.width &&
        next.height === current.height &&
        next.x === current.x &&
        next.y === current.y &&
        next.maximized === current.maximized
      ) {
        return;
      }
      changeRef.current(next);
    }

    function schedule() {
      if (disposed || closing) {
        return;
      }
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      timer = window.setTimeout(() => {
        timer = null;
        void persistCapture();
      }, DEBOUNCE_MS);
    }

    void Promise.all([
      appWindow.onResized(schedule),
      appWindow.onMoved(schedule),
      appWindow.onCloseRequested(async (event) => {
        event.preventDefault();
        if (closing) {
          return;
        }
        closing = true;
        if (timer !== null) {
          window.clearTimeout(timer);
          timer = null;
        }
        try {
          const measured = await capture();
          if (measured) {
            const current = readRef.current();
            await closeRef.current(
              measured.maximized ? { ...current, maximized: true } : measured,
            );
          }
        } catch {
          // Falha ao gravar o estado da janela não pode impedir o fechamento.
        } finally {
          await appWindow.destroy();
        }
      }),
    ]).then((listeners) => {
      if (disposed) {
        listeners.forEach((stop) => stop());
      } else {
        unlisteners.push(...listeners);
      }
    });

    return () => {
      disposed = true;
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      unlisteners.forEach((stop) => stop());
    };
  }, []);
}
