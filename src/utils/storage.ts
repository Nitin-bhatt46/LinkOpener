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
