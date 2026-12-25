mod browser;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn get_installed_browsers() -> Vec<browser::Browser> {
    browser::detection::detect_browsers()
}

#[tauri::command]
fn open_urls(browser_id: String, urls: Vec<String>) -> Result<(), String> {
    browser::launch::launch_browser(&browser_id, &urls)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet, 
            get_installed_browsers, 
            open_urls
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
