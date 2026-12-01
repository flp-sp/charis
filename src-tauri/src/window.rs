use crate::config::load_config;
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager};

const MIN_WIDTH: f64 = 1024.0;
const MIN_HEIGHT: f64 = 600.0;

pub fn restore(app: &AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "janela principal não encontrada".to_string())?;

    if let Ok(load) = load_config(app) {
        let state = load.config.window;
        let width = (state.width as f64).max(MIN_WIDTH);
        let height = (state.height as f64).max(MIN_HEIGHT);
        let _ = window.set_size(LogicalSize::new(width, height));
        if let (Some(x), Some(y)) = (state.x, state.y) {
            let _ = window.set_position(LogicalPosition::new(x as f64, y as f64));
        }
        if state.maximized {
            let _ = window.maximize();
        }
    }

    window
        .show()
        .map_err(|error| format!("não foi possível mostrar a janela: {error}"))
}
