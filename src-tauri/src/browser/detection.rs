use std::path::{Path, PathBuf};
use std::env;
use super::Browser;

#[cfg(windows)]
use winreg::enums::*;
#[cfg(windows)]
use winreg::RegKey;

struct BrowserConfig {
    id: &'static str,
    name: &'static str,
    reg_names: &'static [&'static str],
    app_paths: &'static [&'static str],
    fallback_paths: &'static [&'static str],
}

fn get_browser_configs() -> Vec<BrowserConfig> {
    vec![
        BrowserConfig {
            id: "chrome",
            name: "Google Chrome",
            reg_names: &["Google Chrome", "Chrome"],
            app_paths: &["chrome.exe"],
            fallback_paths: &[
                "Google\\Chrome\\Application\\chrome.exe",
            ],
        },
        BrowserConfig {
            id: "edge",
            name: "Microsoft Edge",
            reg_names: &["Microsoft Edge", "Edge"],
            app_paths: &["msedge.exe"],
            fallback_paths: &[
                "Microsoft\\Edge\\Application\\msedge.exe",
            ],
        },
        BrowserConfig {
            id: "firefox",
            name: "Mozilla Firefox",
            reg_names: &["Mozilla Firefox", "Firefox"],
            app_paths: &["firefox.exe"],
            fallback_paths: &[
                "Mozilla Firefox\\firefox.exe",
            ],
        },
        BrowserConfig {
            id: "brave",
            name: "Brave",
            reg_names: &["Brave", "Brave-Browser"],
            app_paths: &["brave.exe"],
            fallback_paths: &[
                "BraveSoftware\\Brave-Browser\\Application\\brave.exe",
            ],
        },
        BrowserConfig {
            id: "opera",
            name: "Opera",
            reg_names: &["Opera", "Opera Stable"],
            app_paths: &["opera.exe"],
            fallback_paths: &[
                "Opera\\launcher.exe",
                "Programs\\Opera\\launcher.exe",
            ],
        },
    ]
}

#[cfg(windows)]
pub fn detect_browsers() -> Vec<Browser> {
    let mut detected = Vec::new();
    let configs = get_browser_configs();

    for config in configs {
        let mut path_found: Option<PathBuf> = None;

        // 1. Check HKEY_LOCAL_MACHINE and HKEY_CURRENT_USER for StartMenuInternet
        for hkey in &[HKEY_LOCAL_MACHINE, HKEY_CURRENT_USER] {
            if path_found.is_some() {
                break;
            }
            if let Ok(reg_key) = RegKey::predef(*hkey).open_subkey("SOFTWARE\\Clients\\StartMenuInternet") {
                for subkey_name in reg_key.enum_keys().map(|x| x.unwrap_or_default()) {
                    let matches_name = config.reg_names.iter().any(|name| {
                        subkey_name.to_lowercase().contains(&name.to_lowercase())
                    });

                    if matches_name {
                        if let Ok(cmd_key) = reg_key.open_subkey(format!("{}\\\\shell\\\\open\\\\command", subkey_name)) {
                            if let Ok(cmd_val) = cmd_key.get_value::<String, _>("") {
                                if let Some(extracted) = extract_executable_path(&cmd_val) {
                                    if Path::new(&extracted).exists() {
                                        path_found = Some(PathBuf::from(extracted));
                                        break;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // 2. Check App Paths
        if path_found.is_none() {
            for hkey in &[HKEY_LOCAL_MACHINE, HKEY_CURRENT_USER] {
                if path_found.is_some() {
                    break;
                }
                for app_exe in config.app_paths {
                    let subkey_path = format!("SOFTWARE\\\\Microsoft\\\\Windows\\\\CurrentVersion\\\\App Paths\\\\{}", app_exe);
                    if let Ok(app_key) = RegKey::predef(*hkey).open_subkey(&subkey_path) {
                        if let Ok(exec_path) = app_key.get_value::<String, _>("") {
                            let clean_path = exec_path.trim_matches('"');
                            if Path::new(clean_path).exists() {
                                path_found = Some(PathBuf::from(clean_path));
                                break;
                            }
                        }
                    }
                }
            }
        }

        // 3. Fallback to Program Files and Local App Data directories
        if path_found.is_none() {
            let mut search_roots = Vec::new();
            if let Ok(pf) = env::var("ProgramFiles") {
                search_roots.push(PathBuf::from(pf));
            }
            if let Ok(pf86) = env::var("ProgramFiles(x86)") {
                search_roots.push(PathBuf::from(pf86));
            }
            if let Ok(local_appdata) = env::var("LocalAppData") {
                search_roots.push(PathBuf::from(local_appdata));
            }
            if let Ok(appdata) = env::var("AppData") {
                search_roots.push(PathBuf::from(appdata));
            }

            for root in search_roots {
                if path_found.is_some() {
                    break;
                }
                for rel_path in config.fallback_paths {
                    let full_path = root.join(rel_path);
                    if full_path.exists() {
                        path_found = Some(full_path);
                        break;
                    }
                }
            }
        }

        if let Some(path) = path_found {
            detected.push(Browser {
                id: config.id.to_string(),
                name: config.name.to_string(),
                executable_path: path.to_string_lossy().to_string(),
            });
        }
    }

    detected
}

#[cfg(not(windows))]
pub fn detect_browsers() -> Vec<Browser> {
    // Return empty list on non-Windows platforms
    Vec::new()
}

fn extract_executable_path(cmd: &str) -> Option<String> {
    let trimmed = cmd.trim();
    if trimmed.is_empty() {
        return None;
    }

    if trimmed.starts_with('"') {
        if let Some(end_idx) = trimmed[1..].find('"') {
            return Some(trimmed[1..end_idx + 1].to_string());
        }
    }

    trimmed.split_whitespace().next().map(|s| s.to_string())
}
