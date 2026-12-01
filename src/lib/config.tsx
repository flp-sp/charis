import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getConfig, saveConfig } from "./api";
import type { AppConfig } from "./types";

interface ConfigContextValue {
  config: AppConfig | null;
  loading: boolean;
  error: string | null;
  saveError: string | null;
  firstRun: boolean;
  recovered: boolean;
  updateConfig: (
    updater: (current: AppConfig) => AppConfig,
    immediate?: boolean,
  ) => void;
  finishFirstRun: () => void;
  dismissRecovered: () => void;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [firstRun, setFirstRun] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const timer = useRef<number | null>(null);
  const latest = useRef<AppConfig | null>(null);

  const persist = useCallback((value: AppConfig) => {
    void saveConfig(value)
      .then(() => setSaveError(null))
      .catch((cause) => setSaveError(String(cause)));
  }, []);

  const scheduleSave = useCallback(
    (value: AppConfig, immediate: boolean) => {
      latest.current = value;
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
      if (immediate) {
        persist(value);
        return;
      }
      timer.current = window.setTimeout(() => {
        timer.current = null;
        const pending = latest.current;
        if (pending) {
          persist(pending);
        }
      }, 250);
    },
    [persist],
  );

  useEffect(() => {
    let active = true;

    void getConfig()
      .then((result) => {
        if (!active) {
          return;
        }
        setConfig(result.config);
        latest.current = result.config;
        setFirstRun(result.firstRun);
        setRecovered(result.recovered);
      })
      .catch((cause) => {
        if (active) {
          setError(String(cause));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
      if (latest.current) {
        void saveConfig(latest.current).catch(() => undefined);
      }
    };
  }, []);

  const updateConfig = useCallback(
    (updater: (current: AppConfig) => AppConfig, immediate = false) => {
      if (!config) {
        return;
      }
      const next = updater(config);
      setConfig(next);
      scheduleSave(next, immediate);
    },
    [config, scheduleSave],
  );

  const finishFirstRun = useCallback(() => setFirstRun(false), []);
  const dismissRecovered = useCallback(() => setRecovered(false), []);

  return (
    <ConfigContext.Provider
      value={{
        config,
        loading,
        error,
        saveError,
        firstRun,
        recovered,
        updateConfig,
        finishFirstRun,
        dismissRecovered,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig(): ConfigContextValue {
  const value = useContext(ConfigContext);
  if (!value) {
    throw new Error("useConfig deve ser usado dentro de ConfigProvider");
  }
  return value;
}
