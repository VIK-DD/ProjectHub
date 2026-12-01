import { test } from "node:test";
import assert from "node:assert/strict";
import { attachmentHeaders } from "../lib/attachment-headers";

test("raster images are shown inline with their own type", () => {
  const h = attachmentHeaders("image/png", "shot.png");
  assert.equal(h["Content-Type"], "image/png");
  assert.match(h["Content-Disposition"], /^inline;/);
});

test("SVG, HTML and unknown types are forced to download as octet-stream", () => {
  for (const type of ["image/svg+xml", "text/html", "application/xhtml+xml", "application/pdf", "IMAGE/SVG+XML", ""]) {
    const h = attachmentHeaders(type, "x");
    assert.equal(h["Content-Type"], "application/octet-stream", type);
    assert.match(h["Content-Disposition"], /^attachment;/, type);
  }
});

test("every download is nosniff and sandboxed", () => {
  for (const type of ["image/png", "image/svg+xml", "text/html"]) {
    const h = attachmentHeaders(type, "x");
    assert.equal(h["X-Content-Type-Options"], "nosniff");
    assert.match(h["Content-Security-Policy"], /sandbox/);
  }
});

test("filenames cannot break the Content-Disposition header", () => {
  const h = attachmentHeaders("text/plain", 'a"; filename="evil.html\r\nX-Injected: 1');
  assert.doesNotMatch(h["Content-Disposition"], /[\r\n]/);
  assert.equal((h["Content-Disposition"].match(/"/g) ?? []).length, 2);
  assert.match(h["Content-Disposition"], /filename\*=UTF-8''/);
});
