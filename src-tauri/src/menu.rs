use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::{AppHandle, Emitter};

fn settings_label(language: &str) -> &'static str {
    match language {
        "en" => "Settings…",
        _ => "Configurações…",
    }
}

pub fn build_menu(app: &AppHandle, language: &str) -> Result<(), String> {
    let settings = MenuItemBuilder::with_id("open-settings", settings_label(language))
        .build(app)
        .map_err(|error| format!("não foi possível criar o item de menu: {error}"))?;

    let menu = MenuBuilder::new(app)
        .items(&[&settings])
        .build()
        .map_err(|error| format!("não foi possível montar o menu: {error}"))?;

    app.set_menu(menu)
        .map_err(|error| format!("não foi possível aplicar o menu: {error}"))?;

    Ok(())
}

#[tauri::command]
pub fn set_menu_language(app: AppHandle, language: String) -> Result<(), String> {
    build_menu(&app, &language)
}

pub fn handle_menu_event(app: &AppHandle, id: &str) {
    if id == "open-settings" {
        let _ = app.emit("open-settings", ());
    }
}
