import assert from "node:assert/strict";
import { test } from "node:test";
import { formatBytes, validateFile } from "../lib/documents";

test("accepts the allowed types and rejects the rest", () => {
  for (const name of ["a.pdf", "b.JPG", "c.jpeg", "d.png", "e.webp", "IMG_0001.HEIC", "f.heif", "cv.docx", "old.DOC", "deck.pptx", "old.ppt", "notes.txt"]) assert.equal(validateFile({ name, size: 1000 }), "");
  for (const name of ["a.exe", "b.html", "c.zip", "noextension", "d.pdf.exe", "macro.docm", "deck.pptm", "sheet.xlsx"]) assert.notEqual(validateFile({ name, size: 1000 }), "");
});

test("enforces the size limit and rejects empty files", () => {
  assert.equal(validateFile({ name: "ok.pdf", size: 10 * 1024 * 1024 }), "");
  assert.match(validateFile({ name: "big.pdf", size: 10 * 1024 * 1024 + 1 }), /too large/);
  assert.match(validateFile({ name: "empty.pdf", size: 0 }), /empty/);
});

test("formats sizes for people", () => {
  assert.equal(formatBytes(500), "500 B");
  assert.equal(formatBytes(2048), "2 KB");
  assert.equal(formatBytes(3 * 1024 * 1024), "3.0 MB");
});
