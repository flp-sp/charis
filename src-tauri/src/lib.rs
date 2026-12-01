mod bible;
mod config;
mod menu;
mod notes;
mod window;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .setup(|app| {
            if let Err(error) = window::restore(app.handle()) {
                eprintln!("erro ao restaurar a janela: {error}");
            }
            if let Err(error) = menu::build_menu(app.handle(), "pt-BR") {
                eprintln!("erro ao montar o menu: {error}");
            }
            Ok(())
        })
        .on_menu_event(|app, event| {
            menu::handle_menu_event(app, event.id().as_ref());
        })
        .invoke_handler(tauri::generate_handler![
            bible::list_bibles,
            bible::list_books,
            bible::read_chapter,
            bible::inspect_bible,
            bible::import_bible,
            notes::read_note,
            notes::write_note,
            config::get_config,
            config::save_config,
            config::check_folder,
            menu::set_menu_language
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o χάρις");
}
