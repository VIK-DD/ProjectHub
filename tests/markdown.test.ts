import { test } from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown } from "../lib/markdown";

// Every attribute name the renderer emits, parsed the way a browser tokenises
// a start tag: attributes may follow a quoted value with no whitespace, so
// `src="a"onerror="x"` is two attributes. An injected handler shows up as an
// extra name such as `onerror`.
function attributeNames(html: string): string[] {
  const names: string[] = [];
  for (const tag of html.matchAll(/<([a-z][a-z0-9]*)([^>]*)>/gi)) {
    const rest = tag[2];
    const attr = /\s*\/?\s*([^\s"'=<>\/]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gy;
    let m: RegExpExecArray | null;
    while ((m = attr.exec(rest)) !== null && m[0] !== "") names.push(m[1].toLowerCase());
  }
  return names;
}

const ALLOWED = new Set(["src", "alt", "loading", "href", "target", "rel", "class", "type", "data-task-index"]);

test("image alt text cannot break out of its attribute", () => {
  const html = renderMarkdown('![x" onerror="alert(1)](https://example.com/i.png)');
  assert.deepEqual(attributeNames(html).filter((a) => !ALLOWED.has(a)), [], html);
});

test("image and link URLs cannot break out of their attribute", () => {
  for (const md of [
    '![x](https://example.com/"onerror="alert(1))',
    '[click](https://example.com/"onmouseover="alert(1))',
    "[click](https://example.com/'onmouseover='alert(1))",
  ]) {
    const html = renderMarkdown(md);
    assert.deepEqual(attributeNames(html).filter((a) => !ALLOWED.has(a)), [], html);
  }
});

test("raw HTML and non-http links are not rendered", () => {
  const html = renderMarkdown('<script>alert(1)</script>\n[x](javascript:alert(1))');
  assert.ok(!html.includes("<script"), html);
  assert.ok(!html.includes('href="javascript:'), html);
});

test("ordinary markdown still renders", () => {
  const html = renderMarkdown('# Title\n\nSome **bold** and a [link](https://example.com/a?b=1&c=2).\n\n- [x] done');
  assert.match(html, /<h1>Title<\/h1>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<a href="https:\/\/example\.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener noreferrer">link<\/a>/);
  assert.match(html, /data-task-index="0" checked/);
});
