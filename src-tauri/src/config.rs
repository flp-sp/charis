use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

const CONFIG_FILE: &str = "config.json";
const CONFIG_BACKUP: &str = "config.bak";
const SCHEMA_VERSION: u32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    #[serde(rename = "schemaVersion")]
    pub schema_version: u32,
    pub ui: UiConfig,
    pub paths: PathsConfig,
    pub middle: ColumnState,
    pub right: RightColumnState,
    pub window: WindowState,
    #[serde(rename = "sidebarCollapsed")]
    pub sidebar_collapsed: bool,
    #[serde(rename = "sidebarTarget", default)]
    pub sidebar_target: SidebarTarget,
    #[serde(rename = "rightInitialized", default)]
    pub right_initialized: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum SidebarTarget {
    #[default]
    Middle,
    Right,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UiConfig {
    pub language: Language,
    pub theme: Theme,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Language {
    #[serde(rename = "pt-BR")]
    PtBr,
    #[serde(rename = "en")]
    En,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Theme {
    Light,
    Dark,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PathsConfig {
    pub bibles: String,
    pub notes: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ColumnState {
    pub version: String,
    pub book: String,
    pub chapter: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RightColumnState {
    pub tab: RightTab,
    pub version: String,
    pub book: String,
    pub chapter: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum RightTab {
    Bible,
    Notes,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindowState {
    pub width: u32,
    pub height: u32,
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub maximized: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ConfigLoad {
    pub config: AppConfig,
    pub first_run: bool,
    pub recovered: bool,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            ui: UiConfig::default(),
            paths: PathsConfig::default(),
            middle: ColumnState {
                version: "en_kjv".to_string(),
                book: "jo".to_string(),
                chapter: 3,
            },
            right: RightColumnState {
                tab: RightTab::Notes,
                version: "en_kjv".to_string(),
                book: "jo".to_string(),
                chapter: 3,
            },
            window: WindowState::default(),
            sidebar_collapsed: false,
            sidebar_target: SidebarTarget::Middle,
            right_initialized: false,
        }
    }
}

impl Default for UiConfig {
    fn default() -> Self {
        Self {
            language: Language::PtBr,
            theme: Theme::Light,
        }
    }
}

impl Default for PathsConfig {
    fn default() -> Self {
        Self {
            bibles: String::new(),
            notes: String::new(),
        }
    }
}

impl Default for WindowState {
    fn default() -> Self {
        Self {
            width: 1280,
            height: 800,
            x: None,
            y: None,
            maximized: false,
        }
    }
}

fn config_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|error| format!("não foi possível resolver a pasta de configuração: {error}"))?;
    Ok(dir.join(CONFIG_FILE))
}

fn backup_corrupted(path: &Path) -> Result<(), String> {
    let backup = path.with_file_name(CONFIG_BACKUP);
    if backup.exists() {
        fs::remove_file(&backup)
            .map_err(|error| format!("não foi possível remover o backup antigo: {error}"))?;
    }
    fs::rename(path, &backup)
        .map_err(|error| format!("não foi possível preservar o config corrompido: {error}"))
}

fn write_config(app: &AppHandle, config: &AppConfig) -> Result<(), String> {
    let path = config_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("não foi possível criar a pasta de configuração: {error}"))?;
    }

    let serialized = serde_json::to_string_pretty(config)
        .map_err(|error| format!("não foi possível serializar o config: {error}"))?;

    let temporary = path.with_extension("json.tmp");
    fs::write(&temporary, serialized)
        .map_err(|error| format!("não foi possível gravar o config temporário: {error}"))?;
    fs::rename(&temporary, &path)
        .map_err(|error| format!("não foi possível concluir a gravação do config: {error}"))?;

    Ok(())
}

pub fn load_config(app: &AppHandle) -> Result<ConfigLoad, String> {
    let path = config_path(app)?;

    if !path.exists() {
        let config = AppConfig::default();
        write_config(app, &config)?;
        return Ok(ConfigLoad {
            config,
            first_run: true,
            recovered: false,
        });
    }

    let raw = fs::read_to_string(&path)
        .map_err(|error| format!("não foi possível ler o config: {error}"))?;

    match serde_json::from_str::<AppConfig>(&raw) {
        Ok(config) if config.schema_version == SCHEMA_VERSION => Ok(ConfigLoad {
            config,
            first_run: false,
            recovered: false,
        }),
        Ok(_) => {
            backup_corrupted(&path)?;
            let config = AppConfig::default();
            write_config(app, &config)?;
            Ok(ConfigLoad {
                config,
                first_run: true,
                recovered: true,
            })
        }
        Err(_) => {
            backup_corrupted(&path)?;
            let config = AppConfig::default();
            write_config(app, &config)?;
            Ok(ConfigLoad {
                config,
                first_run: true,
                recovered: true,
            })
        }
    }
}

#[tauri::command]
pub fn get_config(app: AppHandle) -> Result<ConfigLoad, String> {
    load_config(&app)
}

#[tauri::command]
pub fn check_folder(path: String) -> bool {
    if path.trim().is_empty() {
        return false;
    }
    let directory = PathBuf::from(path);
    directory.is_dir() && fs::read_dir(&directory).is_ok()
}

#[tauri::command]
pub fn save_config(app: AppHandle, config: AppConfig) -> Result<(), String> {
    if config.schema_version != SCHEMA_VERSION {
        return Err(format!(
            "schemaVersion não suportado: {}",
            config.schema_version
        ));
    }
    write_config(&app, &config)
}
