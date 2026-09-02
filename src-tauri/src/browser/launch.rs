use std::process::Command;
use std::path::Path;
use super::detection::detect_browsers;

pub fn launch_browser(browser_id: &str, urls: &[String]) -> Result<(), String> {
    // 1. Find the detected browser by ID to get the path
    let detected = detect_browsers();
    let browser = detected
        .iter()
        .find(|b| b.id == browser_id)
        .ok_or_else(|| format!("Browser '{}' is not installed or detected on this system.", browser_id))?;

    let exec_path = &browser.executable_path;
    if !Path::new(exec_path).exists() {
        return Err(format!("The detected path for '{}' does not exist on disk: {}", browser.name, exec_path));
    }

    match browser_id {
        "chrome" | "edge" | "brave" | "opera" => {
            // Spawns Chromium-based browsers with arguments to open in a single new window as separate tabs
            let mut args = vec!["--new-window".to_string()];
            args.extend(urls.iter().cloned());

            Command::new(exec_path)
                .args(&args)
                .spawn()
                .map_err(|e| format!("Failed to launch {} process: {}", browser.name, e))?;

            Ok(())
        }
        "firefox" => {
            // Firefox supports opening multiple URLs in tabs in a new window using the same arguments
            // We keep it in a separate match arm to isolate browser-specific logic as requested
            let mut args = vec!["--new-window".to_string()];
            args.extend(urls.iter().cloned());

            Command::new(exec_path)
                .args(&args)
                .spawn()
                .map_err(|e| format!("Failed to launch {} process: {}", browser.name, e))?;

            Ok(())
        }
        _ => Err(format!(
            "Launching is not supported for browser '{}' in this phase.",
            browser_id
        )),
    }
}
