import { UrlGroup } from "../types";

const GROUPS_STORAGE_KEY = "multi_browser_launcher_groups";

export function loadGroups(): UrlGroup[] {
  try {
    const data = localStorage.getItem(GROUPS_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Failed to load groups from local storage", error);
  }
  return [];
}

export function saveGroups(groups: UrlGroup[]): void {
  try {
    localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
  } catch (error) {
    console.error("Failed to save groups to local storage", error);
  }
}

const DEFAULT_BROWSER_KEY = "multi_browser_launcher_default_browser";

export function loadDefaultBrowser(): string | null {
  try {
    return localStorage.getItem(DEFAULT_BROWSER_KEY);
  } catch (error) {
    console.error("Failed to load default browser from local storage", error);
    return null;
  }
}

export function saveDefaultBrowser(browserId: string): void {
  try {
    localStorage.setItem(DEFAULT_BROWSER_KEY, browserId);
  } catch (error) {
    console.error("Failed to save default browser to local storage", error);
  }
}
