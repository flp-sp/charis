use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteContent {
    pub book: String,
    pub chapter: u32,
    pub path: String,
    pub content: String,
    pub exists: bool,
}

fn safe_book(book: &str) -> Result<String, String> {
    let trimmed = book.trim();
    if trimmed.is_empty()
        || trimmed.contains('/')
        || trimmed.contains('\\')
        || trimmed.contains("..")
        || trimmed.ends_with('.')
        || Path::new(trimmed).components().count() != 1
        || trimmed
            .chars()
            .any(|c| c.is_control() || matches!(c, '<' | '>' | ':' | '"' | '|' | '?' | '*'))
    {
        return Err("abreviação de livro inválida para a nota".to_string());
    }
    Ok(trimmed.to_lowercase())
}

fn note_path(notes_folder: &str, book: &str, chapter: u32) -> Result<PathBuf, String> {
    if notes_folder.trim().is_empty() {
        return Err("pasta de notas não configurada".to_string());
    }
    if chapter == 0 {
        return Err("capítulo inválido: use numeração a partir de 1".to_string());
    }
    let book = safe_book(book)?;
    Ok(Path::new(notes_folder)
        .join(book)
        .join(format!("{chapter}.md")))
}

#[tauri::command]
pub fn read_note(notes_folder: String, book: String, chapter: u32) -> Result<NoteContent, String> {
    let path = note_path(&notes_folder, &book, chapter)?;
    let (content, exists) = match fs::read_to_string(&path) {
        Ok(content) => (content, true),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => (String::new(), false),
        Err(error) => {
            return Err(format!("não foi possível ler a nota: {error}"));
        }
    };

    Ok(NoteContent {
        book: safe_book(&book)?,
        chapter,
        path: path.to_string_lossy().to_string(),
        content,
        exists,
    })
}

#[tauri::command]
pub fn write_note(
    notes_folder: String,
    book: String,
    chapter: u32,
    content: String,
) -> Result<NoteContent, String> {
    let path = note_path(&notes_folder, &book, chapter)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("não foi possível criar a pasta da nota: {error}"))?;
    }
    fs::write(&path, &content)
        .map_err(|error| format!("não foi possível gravar a nota: {error}"))?;

    Ok(NoteContent {
        book: safe_book(&book)?,
        chapter,
        path: path.to_string_lossy().to_string(),
        content,
        exists: true,
    })
}
