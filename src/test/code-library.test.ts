import { describe, expect, it } from "vitest";
import { MAX_CODE_FILE_BYTES, codeDownloadName, codeFileError } from "@/lib/code-library";

describe("Private code library", () => {
  it("accepts plain .txt files and rejects other files or oversized uploads", () => {
    expect(codeFileError({ name: "notes.TXT", size: 100, type: "text/plain" })).toBeNull();
    expect(codeFileError({ name: "notes.txt", size: 100, type: "" })).toBeNull();
    expect(codeFileError({ name: "page.html", size: 100, type: "text/html" })).toMatch(/\.txt/);
    expect(codeFileError({ name: "large.txt", size: MAX_CODE_FILE_BYTES + 1, type: "text/plain" })).toMatch(/1 MB/);
    expect(codeFileError({ name: "page.txt", size: 100, type: "text/html" })).toMatch(/plain-text/);
  });

  it("keeps a safe original file name or creates a .txt download name", () => {
    expect(codeDownloadName("Temple code", "my notes.txt")).toBe("my notes.txt");
    expect(codeDownloadName("Temple code", "folder/my-notes.txt")).toBe("folder-my-notes.txt");
    expect(codeDownloadName("My Code", null)).toBe("my-code.txt");
    expect(codeDownloadName("उदाहरण", null)).toBe("code.txt");
  });
});
