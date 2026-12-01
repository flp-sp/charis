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
pub struct ImportInspection {
    pub file_name: String,
    pub version: String,
    pub book_count: usize,
    pub exists: bool,
    pub same_file: bool,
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

fn require_json_file(source: &str) -> Result<PathBuf, String> {
    if source.trim().is_empty() {
        return Err("nenhum arquivo selecionado".to_string());
    }
    let path = PathBuf::from(source);
    if !path.is_file() {
        return Err("arquivo de origem não encontrado".to_string());
    }
    let is_json = path
        .extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| extension.eq_ignore_ascii_case("json"))
        .unwrap_or(false);
    if !is_json {
        return Err("o arquivo selecionado não é um .json".to_string());
    }
    Ok(path)
}

fn inspect_source(folder: &str, source: &Path) -> Result<(PathBuf, ImportInspection), String> {
    let directory = require_folder(folder)?;
    let books = parse_bible(source)?;
    let file_name = source
        .file_name()
        .map(|name| name.to_string_lossy().to_string())
        .unwrap_or_default();
    if file_name.is_empty() {
        return Err("nome de arquivo inválido".to_string());
    }
    let version = version_id(source);
    safe_version(&version)?;
    let destination = directory.join(&file_name);
    let same_destination = same_file(source, &destination);
    Ok((
        destination.clone(),
        ImportInspection {
            file_name,
            version,
            book_count: books.len(),
            exists: destination.is_file(),
            same_file: same_destination,
        },
    ))
}

fn same_file(left: &Path, right: &Path) -> bool {
    match (fs::canonicalize(left), fs::canonicalize(right)) {
        (Ok(left), Ok(right)) => left == right,
        _ => false,
    }
}

fn copy_bible(source: &Path, destination: &Path) -> Result<(), String> {
    let directory = destination
        .parent()
        .ok_or_else(|| "pasta de destino inválida".to_string())?;
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let token = format!("{}-{stamp}", std::process::id());
    let temporary = directory.join(format!(".charis-import-{token}.tmp"));
    let backup = directory.join(format!(".charis-import-{token}.bak"));

    if let Err(error) = fs::copy(source, &temporary) {
        let _ = fs::remove_file(&temporary);
        return Err(format!("não foi possível copiar o arquivo: {error}"));
    }

    let had_existing = destination.exists();
    if had_existing {
        fs::rename(destination, &backup).map_err(|error| {
            let _ = fs::remove_file(&temporary);
            format!("não foi possível preparar a sobrescrita: {error}")
        })?;
    }

    match fs::rename(&temporary, destination) {
        Ok(()) => {
            if had_existing {
                let _ = fs::remove_file(&backup);
            }
            Ok(())
        }
        Err(error) => {
            let _ = fs::remove_file(&temporary);
            if had_existing {
                let _ = fs::rename(&backup, destination);
            }
            Err(format!(
                "não foi possível gravar o arquivo na pasta de bíblias: {error}"
            ))
        }
    }
}

#[tauri::command]
pub async fn inspect_bible(folder: String, source: String) -> Result<ImportInspection, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let source = require_json_file(&source)?;
        let (_, inspection) = inspect_source(&folder, &source)?;
        Ok(inspection)
    })
    .await
    .map_err(|error| format!("falha ao validar a bíblia: {error}"))?
}

#[tauri::command]
pub async fn import_bible(
    folder: String,
    source: String,
    overwrite: bool,
) -> Result<BibleSummary, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let source = require_json_file(&source)?;
        let (destination, inspection) = inspect_source(&folder, &source)?;

        if inspection.same_file {
            return Ok(BibleSummary {
                version: inspection.version,
                file_name: inspection.file_name,
                path: destination.to_string_lossy().to_string(),
                book_count: inspection.book_count,
            });
        }

        if inspection.exists && !overwrite {
            return Err("já existe um arquivo com esse nome na pasta de bíblias".to_string());
        }

        copy_bible(&source, &destination)?;

        Ok(BibleSummary {
            version: inspection.version,
            file_name: inspection.file_name,
            path: destination.to_string_lossy().to_string(),
            book_count: inspection.book_count,
        })
    })
    .await
    .map_err(|error| format!("falha ao importar a bíblia: {error}"))?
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
