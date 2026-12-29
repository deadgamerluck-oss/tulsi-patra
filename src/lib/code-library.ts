/** Rules for the manager's private code library. Code is stored as text, never executed. */
export const MAX_CODE_FILE_BYTES = 1_000_000;
export const MAX_CODE_CHARS = 1_000_000;

export type CodeFileLike = { name: string; size: number; type: string };

export function codeFileError(file: CodeFileLike): string | null {
  if (!file.name.trim().toLowerCase().endsWith(".txt")) return "Choose a .txt file.";
  if (file.size > MAX_CODE_FILE_BYTES) return "The .txt file must be 1 MB or smaller.";
  if (file.type && file.type !== "text/plain" && file.type !== "application/octet-stream") return "Choose a plain-text .txt file.";
  return null;
}

export function codeDownloadName(title: string, sourceName?: string | null): string {
  const original = sourceName?.trim().replace(/[\\/]/g, "-");
  if (original && original.toLowerCase().endsWith(".txt")) return original;
  const base = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `${base || "code"}.txt`;
}
