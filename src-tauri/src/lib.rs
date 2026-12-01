mod bible;
mod config;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            bible::list_bibles,
            bible::list_books,
            bible::read_chapter,
            config::get_config,
            config::save_config
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o χάρις");
}
