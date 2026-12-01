import { open } from "@tauri-apps/plugin-dialog";
import { useI18n } from "../lib/i18n";

interface FolderFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function FolderField({ label, value, onChange }: FolderFieldProps) {
  const { t } = useI18n();

  async function chooseFolder() {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: label,
      });
      if (typeof selected === "string") {
        onChange(selected);
      }
    } catch {
      // O diálogo pode ser cancelado ou indisponível; o estado atual é mantido.
    }
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="field-row">
        <code className="field-value" title={value || undefined}>
          {value || t("settings.notSet")}
        </code>
        <button type="button" className="button" onClick={chooseFolder}>
          {t("settings.choose")}
        </button>
      </div>
    </div>
  );
}
