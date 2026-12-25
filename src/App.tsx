import { useState, useEffect } from "react";
import { UrlList } from "./components/UrlList";
import { BrowserSelect, Browser } from "./components/BrowserSelect";
import { ActionButtons } from "./components/ActionButtons";
import { readUrlsFromClipboard } from "./utils/clipboard";
import { validateUrl } from "./utils/validation";
import { invoke } from "@tauri-apps/api/core";
import { UrlGroup } from "./types";
import { loadGroups, saveGroups, loadDefaultBrowser, saveDefaultBrowser } from "./utils/storage";
import { enableTauriClipboardFallback } from "./utils/clipboard";
import { Settings, Sun, Moon, Monitor } from "lucide-react";
import { GroupsSidebar } from "./components/GroupsSidebar";
import "./App.css";

interface Notification {
  message: string;
  type: "success" | "error" | "info";
}

function App() {
  const [urls, setUrls] = useState<string[]>([""]);
  const [errors, setErrors] = useState<(string | null)[]>([null]);
  const [browsers, setBrowsers] = useState<Browser[]>([]);
  const [selectedBrowser, setSelectedBrowser] = useState<string>("");
  const [addedRowIndex, setAddedRowIndex] = useState<number>(-1);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isLoadingBrowsers, setIsLoadingBrowsers] = useState<boolean>(true);
  const [launchStatus, setLaunchStatus] = useState<{count: number, browserName: string} | null>(null);
  
  // Groups State
  const [groups, setGroups] = useState<UrlGroup[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [tempDefaultBrowser, setTempDefaultBrowser] = useState<string>("");
  const [clipboardPermission, setClipboardPermission] = useState<string>("Unknown");

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('app-theme') as 'light' | 'dark' | 'system') || 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem('app-theme', theme);
  }, [theme]);
  
  const cycleTheme = () => {
    if (theme === 'system') setTheme('light');
    else if (theme === 'light') setTheme('dark');
    else setTheme('system');
  };

  // Load installed browsers and groups on application mount
  useEffect(() => {
    setGroups(loadGroups());
    async function loadBrowsers() {
      try {
        const detected: Browser[] = await invoke("get_installed_browsers");
        setBrowsers(detected);
        const savedDefault = loadDefaultBrowser();
        if (savedDefault && detected.some(b => b.id === savedDefault)) {
          setSelectedBrowser(savedDefault);
          setTempDefaultBrowser(savedDefault);
        } else if (detected.length > 0) {
          setSelectedBrowser(detected[0].id);
          setTempDefaultBrowser(detected[0].id);
        } else {
          setSelectedBrowser("");
        }
      } catch (error) {
        console.warn("Tauri API get_installed_browsers not found, using fallbacks:", error);
        // Fallback mockup list for browser/testing environment
        const mock: Browser[] = [
          {
            id: "chrome",
            name: "Google Chrome",
            executable_path: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          },
          {
            id: "edge",
            name: "Microsoft Edge",
            executable_path: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          },
        ];
        setBrowsers(mock);
        setSelectedBrowser("chrome");
      } finally {
        setIsLoadingBrowsers(false);
      }
    }
    loadBrowsers();
  }, []);

  // Auto-hide notifications after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Check clipboard permission when settings open
  useEffect(() => {
    if (isSettingsOpen) {
      navigator.permissions.query({ name: "clipboard-read" as any })
        .then(result => {
          if (result.state === "denied") {
            setClipboardPermission("Blocked");
          } else {
            setClipboardPermission("Allowed");
          }
        })
        .catch(() => setClipboardPermission("Unknown"));
    }
  }, [isSettingsOpen]);

  const handleApplySettings = () => {
    if (tempDefaultBrowser) {
      saveDefaultBrowser(tempDefaultBrowser);
      setSelectedBrowser(tempDefaultBrowser);
    }
    setIsSettingsOpen(false);
    showToast("Settings applied.", "success");
  };

  const handleReenableClipboard = () => {
    enableTauriClipboardFallback();
    setClipboardPermission("Allowed (Fallback Enabled)");
    showToast("Clipboard access restored.", "success");
  };

  const showToast = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
  };

  const handleUrlChange = (index: number, value: string) => {
    const updatedUrls = [...urls];
    updatedUrls[index] = value;
    setUrls(updatedUrls);

    // Clear error dynamically as the user types to avoid keystroke annoyance
    if (errors[index] !== null) {
      const updatedErrors = [...errors];
      updatedErrors[index] = null;
      setErrors(updatedErrors);
    }
    setLaunchStatus(null);
  };

  const handleUrlBlur = (index: number) => {
    const value = urls[index];
    const trimmed = value.trim();

    if (trimmed === "") {
      // Empty fields do not display errors when blurred normally
      if (errors[index] !== null) {
        const updatedErrors = [...errors];
        updatedErrors[index] = null;
        setErrors(updatedErrors);
      }
    } else {
      const result = validateUrl(trimmed);
      const updatedErrors = [...errors];
      updatedErrors[index] = result.isValid ? null : result.errorMessage;
      setErrors(updatedErrors);
    }
  };

  const handleAddUrl = () => {
    setUrls([...urls, ""]);
    setErrors([...errors, null]);
    setAddedRowIndex(urls.length); // Focus the newly added row
  };

  const handleRemoveUrl = (index: number) => {
    // Safeguard: keep at least 1 URL row so the UI is never unusable
    if (urls.length === 1) {
      setUrls([""]);
      setErrors([null]);
      setAddedRowIndex(-1);
    } else {
      const updatedUrls = urls.filter((_, idx) => idx !== index);
      const updatedErrors = errors.filter((_, idx) => idx !== index);
      setUrls(updatedUrls);
      setErrors(updatedErrors);
      setAddedRowIndex(-1);
    }
  };

  const handleClearAll = () => {
    setUrls([""]);
    setErrors([null]);
    setAddedRowIndex(-1);
  };

  const handlePasteLinks = async () => {
    try {
      const pasted = await readUrlsFromClipboard();
      const allEmpty = urls.every((u) => u.trim() === "");

      // Validate all pasted URLs immediately
      const pastedErrors = pasted.map((url) => {
        const res = validateUrl(url);
        return res.isValid ? null : res.errorMessage;
      });

      if (allEmpty) {
        setUrls(pasted);
        setErrors(pastedErrors);
        showToast(`Successfully pasted ${pasted.length} link(s) from clipboard.`, "success");
      } else {
        const nonEmptiesIndices = urls
          .map((u, i) => (u.trim() !== "" ? i : -1))
          .filter((i) => i !== -1);
        const nonEmptyUrls = nonEmptiesIndices.map((i) => urls[i]);
        const nonEmptyErrors = nonEmptiesIndices.map((i) => errors[i]);

        setUrls([...nonEmptyUrls, ...pasted]);
        setErrors([...nonEmptyErrors, ...pastedErrors]);
        showToast(`Appended ${pasted.length} link(s) from clipboard.`, "success");
      }
      setAddedRowIndex(-1);
    } catch (error: any) {
      const errorMsg = error?.message || error?.toString() || "Failed to read clipboard.";
      showToast(errorMsg, "error");
    }
  };

  const handleLaunch = async () => {
    // 1. Validate that a browser is selected
    if (!selectedBrowser) {
      showToast("Please select an installed browser.", "error");
      return;
    }

    // 2. Validate that the selected browser is actually detected
    const matchedBrowser = browsers.find((b) => b.id === selectedBrowser);
    if (!matchedBrowser) {
      showToast("Selected browser is not detected on this system.", "error");
      return;
    }

    // 3. Validate that at least 1 URL is entered
    const activeUrls = urls.filter((u) => u.trim() !== "");
    if (activeUrls.length < 1) {
      showToast("Please enter at least one valid URL to launch.", "error");
      return;
    }

    // 4. Validate all entered URL fields
    const nextErrors = urls.map((url) => {
      const trimmed = url.trim();
      if (trimmed === "") {
        return null;
      }
      const res = validateUrl(trimmed);
      return res.isValid ? null : res.errorMessage;
    });

    const hasErrors = nextErrors.some((err) => err !== null);
    setErrors(nextErrors);

    if (hasErrors) {
      showToast("Please correct the invalid URL(s) before launching.", "error");
      return;
    }

    // 5. Trigger launching
    try {
      await invoke("open_urls", { browserId: selectedBrowser, urls: activeUrls });
      showToast(`Successfully launched ${activeUrls.length} tab(s) in ${matchedBrowser.name}.`, "success");
      setLaunchStatus({ count: activeUrls.length, browserName: matchedBrowser.name });
    } catch (error: any) {
      console.warn("Tauri launch failed, using fallback display:", error);
      const errorStr = error?.message || error?.toString() || "";
      if (errorStr.includes("not found") || errorStr.includes("window.__tauri_ipc__")) {
        // Fallback for browser simulation environment
        showToast(`Simulated: Spawning ${matchedBrowser.name} with ${activeUrls.length} tabs.`, "info");
        setLaunchStatus({ count: activeUrls.length, browserName: matchedBrowser.name });
      } else {
        showToast(errorStr || "Launch process failed in Rust backend.", "error");
      }
    }
  };

  const handleSaveGroup = () => {
    const name = prompt("Enter a name for this group:");
    if (!name || name.trim() === "") return;
    
    const activeUrls = urls.map(u => u.trim()).filter(u => u !== "");
    if (activeUrls.length === 0) {
      showToast("Cannot save an empty group.", "error");
      return;
    }

    const newGroup: UrlGroup = {
      id: Date.now().toString(),
      name: name.trim(),
      urls: activeUrls
    };

    const nextGroups = [...groups, newGroup];
    setGroups(nextGroups);
    saveGroups(nextGroups);
    setActiveGroupId(newGroup.id);
    showToast(`Group '${newGroup.name}' saved.`, "success");
  };

  const handleUpdateGroup = () => {
    if (!activeGroupId) return;
    
    const activeUrls = urls.map(u => u.trim()).filter(u => u !== "");
    if (activeUrls.length === 0) {
      showToast("Cannot update group with empty URLs.", "error");
      return;
    }

    const nextGroups = groups.map(g => {
      if (g.id === activeGroupId) {
        return { ...g, urls: activeUrls };
      }
      return g;
    });

    setGroups(nextGroups);
    saveGroups(nextGroups);
    const updatedGroup = nextGroups.find(g => g.id === activeGroupId);
    showToast(`Group '${updatedGroup?.name}' updated.`, "success");
  };

  const handleLoadGroup = (group: UrlGroup) => {
    const newUrls = [...group.urls];
    if (newUrls.length === 0) {
      newUrls.push("");
    }
    setUrls(newUrls);
    setErrors(newUrls.map(() => null));
    setActiveGroupId(group.id);
    setIsSidebarOpen(false);
    showToast(`Loaded group '${group.name}'.`, "success");
  };

  const handleDeleteGroup = (groupId: string) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    const nextGroups = groups.filter(g => g.id !== groupId);
    setGroups(nextGroups);
    saveGroups(nextGroups);
    if (activeGroupId === groupId) {
      setActiveGroupId(null);
    }
    showToast("Group deleted.", "info");
  };

  const handleRenameGroup = (groupId: string, newName: string) => {
    const nextGroups = groups.map(g => {
      if (g.id === groupId) {
        return { ...g, name: newName };
      }
      return g;
    });
    setGroups(nextGroups);
    saveGroups(nextGroups);
    showToast(`Group renamed to '${newName}'.`, "success");
  };

  const handleLaunchGroupDirectly = async (group: UrlGroup) => {
    if (!selectedBrowser) {
      showToast("Please select an installed browser first.", "error");
      return;
    }
    const matchedBrowser = browsers.find((b) => b.id === selectedBrowser);
    if (!matchedBrowser) {
      showToast("Selected browser is not detected on this system.", "error");
      return;
    }

    try {
      await invoke("open_urls", { browserId: selectedBrowser, urls: group.urls });
      showToast(`Successfully launched ${group.name} (${group.urls.length} tabs) in ${matchedBrowser.name}.`, "success");
    } catch (error: any) {
      console.warn("Tauri launch failed, using fallback display:", error);
      showToast(`Simulated Launch: ${group.name} (${group.urls.length} tabs) in ${matchedBrowser.name}.`, "info");
    }
  };

  const isLaunchDisabled = isLoadingBrowsers || browsers.length === 0;
  const validUrlCount = urls.filter(u => u.trim() !== "" && validateUrl(u.trim()).isValid).length;

  return (
    <div className="app-container">
      
      {notification && (
        <div className={`toast-notification ${notification.type}`}>
          <span className="toast-icon">
            {notification.type === "success" && "✓"}
            {notification.type === "error" && "⚠"}
            {notification.type === "info" && "ℹ"}
          </span>
          <span className="toast-message">{notification.message}</span>
          <button 
            className="toast-close" 
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      {!isLoadingBrowsers && browsers.length === 0 && (
        <div className="no-browsers-banner">
          <span>⚠ No supported browsers detected. Please install Google Chrome, Microsoft Edge, or Mozilla Firefox.</span>
        </div>
      )}

      <div className="main-utility-card">
        <header className="app-header flex-header">
          <div className="header-text">
            <h1 className="title">Multi Browser Launcher</h1>
            <p className="subtitle">Paste your links, choose a browser, and open them together.</p>
          </div>
          <div className="header-controls">
            <button className="btn-secondary theme-btn" onClick={cycleTheme} aria-label="Toggle Theme">
              {theme === 'system' ? <Monitor size={18} /> : theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="btn-secondary groups-btn" onClick={() => setIsSidebarOpen(true)}>
              📁 Saved Groups
            </button>
            <button className="btn-secondary settings-btn" onClick={() => {
              setTempDefaultBrowser(selectedBrowser);
              setIsSettingsOpen(true);
            }} aria-label="Settings">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <main className="app-content">
          <div className="browser-launch-row">
            <BrowserSelect
              browsers={browsers}
              selectedBrowser={selectedBrowser}
              onChange={setSelectedBrowser}
              isLoading={isLoadingBrowsers}
            />
            <ActionButtons 
              onLaunch={handleLaunch} 
              disabled={isLaunchDisabled}
              validUrlCount={validUrlCount}
              launchStatus={launchStatus}
            />
          </div>

          <UrlList
            urls={urls}
            errors={errors}
            addedRowIndex={addedRowIndex}
            onUrlChange={handleUrlChange}
            onRemoveUrl={handleRemoveUrl}
            onAddUrl={handleAddUrl}
            onPasteLinks={handlePasteLinks}
            onUrlBlur={handleUrlBlur}
            onSaveGroup={handleSaveGroup}
            onUpdateGroup={handleUpdateGroup}
            onClearAll={handleClearAll}
            activeGroupName={groups.find(g => g.id === activeGroupId)?.name || null}
          />
        </main>
      </div>
      
      <GroupsSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        groups={groups}
        activeGroupId={activeGroupId}
        onLoadGroup={handleLoadGroup}
        onLaunchGroup={handleLaunchGroupDirectly}
        onDeleteGroup={handleDeleteGroup}
        onRenameGroup={handleRenameGroup}
      />

      {isSettingsOpen && (
        <div className="settings-overlay">
          <div className="settings-modal">
            <div className="settings-header">
              <div className="settings-header-text">
                <h2>Settings</h2>
                <p>Manage your launcher preferences.</p>
              </div>
              <button 
                className="settings-close-btn" 
                onClick={() => setIsSettingsOpen(false)} 
                aria-label="Close Settings"
              >
                ×
              </button>
            </div>
            
            <div className="settings-section">
              <div className="settings-section-title">CLIPBOARD</div>
              <label>Clipboard Access</label>
              <p className="settings-desc">Allow clipboard access for Paste Multiple Links.</p>
              
              <div className="settings-status-row">
                <div className="settings-status">
                  <span className={`status-dot ${clipboardPermission.includes("Allowed") ? "status-allowed" : "status-blocked"}`}></span>
                  {clipboardPermission.includes("Allowed") ? "Allowed" : "Blocked"}
                </div>
                <button 
                  className="btn-secondary"
                  onClick={handleReenableClipboard}
                >
                  Re-enable Clipboard Access
                </button>
              </div>
            </div>

            <hr className="settings-divider" />

            <div className="settings-section">
              <div className="settings-section-title">DEFAULT BROWSER</div>
              <label>Default Browser</label>
              <p className="settings-desc">Choose the browser used by default when the app starts.</p>
              <select 
                className="browser-select-dropdown settings-dropdown"
                value={tempDefaultBrowser}
                onChange={(e) => setTempDefaultBrowser(e.target.value)}
              >
                {browsers.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="settings-actions">
              <button className="btn-secondary" onClick={() => setIsSettingsOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleApplySettings}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
