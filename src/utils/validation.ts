export interface ValidationResult {
  isValid: boolean;
  errorType: "empty" | "invalid" | null;
  errorMessage: string | null;
}

export function validateUrl(url: string): ValidationResult {
  const trimmed = url.trim();
  if (trimmed === "") {
    return {
      isValid: false,
      errorType: "empty",
      errorMessage: "URL is empty.",
    };
  }

  try {
    const parsed = new URL(trimmed);
    const hasHttp = parsed.protocol === "http:" || parsed.protocol === "https:";
    if (!hasHttp) {
      return {
        isValid: false,
        errorType: "invalid",
        errorMessage: "Protocol must be http:// or https://",
      };
    }
    return {
      isValid: true,
      errorType: null,
      errorMessage: null,
    };
  } catch (error) {
    return {
      isValid: false,
      errorType: "invalid",
      errorMessage: "Invalid URL structure (e.g. missing http:// or https://)",
    };
  }
}
