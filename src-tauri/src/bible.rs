use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Deserialize)]
pub struct BibleBook {
    pub abbrev: String,
    pub name: String,
    pub chapters: Vec<Vec<String>>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BibleSummary {
    pub version: String,
    pub file_name: String,
    pub path: String,
    pub book_count: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BibleIssue {
    pub file_name: String,
    pub message: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BibleCatalog {
    pub folder: String,
    pub bibles: Vec<BibleSummary>,
    pub invalid: Vec<BibleIssue>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BookInfo {
    pub abbrev: String,
    pub name: String,
    pub chapter_count: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Chapter {
    pub version: String,
    pub book: String,
    pub book_name: String,
    pub chapter: u32,
    pub verses: Vec<String>,
}

fn validate_bible(books: &[BibleBook]) -> Result<(), String> {
    const EXPECTED_BOOKS: usize = 66;
    if books.len() != EXPECTED_BOOKS {
        return Err(format!(
            "esperados {EXPECTED_BOOKS} livros, encontrados {}",
            books.len()
        ));
    }

    for (index, book) in books.iter().enumerate() {
        if book.abbrev.trim().is_empty() {
            return Err(format!("livro {} sem abbrev", index + 1));
        }
        if book.name.trim().is_empty() {
            return Err(format!("livro '{}' sem nome", book.abbrev));
        }
    }

    Ok(())
}

fn parse_bible(path: &Path) -> Result<Vec<BibleBook>, String> {
    let raw = fs::read_to_string(path)
        .map_err(|error| format!("não foi possível ler o arquivo: {error}"))?;
    let books: Vec<BibleBook> = serde_json::from_str(&raw)
        .map_err(|error| format!("JSON inválido ou fora do formato esperado: {error}"))?;
    validate_bible(&books)?;
    Ok(books)
}

fn version_id(path: &Path) -> String {
    path.file_stem()
        .map(|stem| stem.to_string_lossy().to_string())
        .unwrap_or_default()
}

fn safe_version(version: &str) -> Result<&str, String> {
    if version.is_empty()
        || version.contains('/')
        || version.contains('\\')
        || version.contains("..")
        || Path::new(version).components().count() != 1
    {
        return Err("nome de versão inválido".to_string());
    }
    Ok(version)
}

fn bible_path(folder: &str, version: &str) -> Result<PathBuf, String> {
    safe_version(version)?;
    Ok(Path::new(folder).join(format!("{version}.json")))
}

fn require_folder(folder: &str) -> Result<PathBuf, String> {
    if folder.trim().is_empty() {
        return Err("pasta de bíblias não configurada".to_string());
    }
    let path = PathBuf::from(folder);
    if !path.is_dir() {
        return Err("pasta de bíblias não encontrada".to_string());
    }
    Ok(path)
}

#[tauri::command]
pub fn list_bibles(folder: String) -> Result<BibleCatalog, String> {
    let directory = require_folder(&folder)?;
    let mut bibles = Vec::new();
    let mut invalid = Vec::new();

    let entries = fs::read_dir(&directory)
        .map_err(|error| format!("não foi possível listar a pasta de bíblias: {error}"))?;

    for entry in entries {
        let entry = entry.map_err(|error| format!("erro ao ler a pasta: {error}"))?;
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let is_json = path
            .extension()
            .and_then(|extension| extension.to_str())
            .map(|extension| extension.eq_ignore_ascii_case("json"))
            .unwrap_or(false);
        if !is_json {
            continue;
        }

        let file_name = path
            .file_name()
            .map(|name| name.to_string_lossy().to_string())
            .unwrap_or_default();

        match parse_bible(&path) {
            Ok(books) => bibles.push(BibleSummary {
                version: version_id(&path),
                file_name,
                path: path.to_string_lossy().to_string(),
                book_count: books.len(),
            }),
            Err(message) => invalid.push(BibleIssue { file_name, message }),
        }
    }

    bibles.sort_by(|left, right| left.version.cmp(&right.version));

    Ok(BibleCatalog {
        folder: directory.to_string_lossy().to_string(),
        bibles,
        invalid,
    })
}

#[tauri::command]
pub fn list_books(folder: String, version: String) -> Result<Vec<BookInfo>, String> {
    require_folder(&folder)?;
    let path = bible_path(&folder, &version)?;
    let books = parse_bible(&path)?;
    Ok(books
        .into_iter()
        .map(|book| BookInfo {
            abbrev: book.abbrev,
            name: book.name,
            chapter_count: book.chapters.len(),
        })
        .collect())
}

#[tauri::command]
pub fn read_chapter(
    folder: String,
    version: String,
    book: String,
    chapter: u32,
) -> Result<Chapter, String> {
    require_folder(&folder)?;
    let path = bible_path(&folder, &version)?;
    let books = parse_bible(&path)?;

    let selected = books
        .iter()
        .find(|candidate| candidate.abbrev.eq_ignore_ascii_case(&book))
        .ok_or_else(|| format!("livro '{book}' não encontrado na versão '{version}'"))?;

    if chapter == 0 {
        return Err("capítulo inválido: use numeração a partir de 1".to_string());
    }
    let index = (chapter - 1) as usize;
    let verses = selected
        .chapters
        .get(index)
        .ok_or_else(|| format!("capítulo {chapter} indisponível em '{version}'"))?;

    Ok(Chapter {
        version,
        book: selected.abbrev.clone(),
        book_name: selected.name.clone(),
        chapter,
        verses: verses.clone(),
    })
}
