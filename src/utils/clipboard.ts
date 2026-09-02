export async function readUrlsFromClipboard(): Promise<string[]> {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    throw new Error("Clipboard API is not supported in this environment.");
  }
  
  try {
    const text = await navigator.clipboard.readText();
    if (!text || text.trim() === "") {
      throw new Error("Clipboard is empty.");
    }
    
    const urls = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line !== "");
      
    if (urls.length === 0) {
      throw new Error("Clipboard contains no text entries.");
    }
    
    return urls;
  } catch (error: any) {
    if (
      error.message === "Clipboard is empty." || 
      error.message === "Clipboard contains no text entries."
    ) {
      throw error;
    }
    throw new Error("Could not access clipboard. Please grant permission when prompted.");
  }
}
