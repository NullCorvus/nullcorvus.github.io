import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

// Local-only list of names that must never appear on the page (gitignored).
const privateFile = new URL('./private-terms.json', import.meta.url);
const privateTerms = existsSync(privateFile) ? JSON.parse(readFileSync(privateFile, 'utf-8')) : [];

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf-8');

test('has required sections', () => {
  for (const id of ['projects', 'ai-evaluation', 'skills', 'certifications', 'contact']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing section #${id}`);
  }
});

test('no phone or email', () => {
  assert.doesNotMatch(html, /\+57/);
  assert.doesNotMatch(html, /mailto:/i);
  assert.doesNotMatch(html, /[\w.+-]+@[\w-]+\.[\w.]+/, 'an email address is on the page');
});

test('no private repo links', () => {
  for (const bad of ['github.com/NullCorvus/finance-ai', 'github.com/NullCorvus/data-models']) {
    assert.ok(!html.includes(bad), `links private repo: ${bad}`);
  }
});

test('no confidential names', () => {
  for (const term of privateTerms) {
    assert.ok(!html.toLowerCase().includes(term.toLowerCase()), 'a confidential name is on the page');
  }
});

test('anchors resolve', () => {
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), `#${anchor} has no target`);
  }
});

test('external links are safe', () => {
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    assert.match(tag, /rel="[^"]*noopener[^"]*"/, `unsafe link: ${tag}`);
  }
});

test('public repos linked', () => {
  for (const repo of ['Imdercultor-Enrollment-System', 'birthday-wabot', 'finanza']) {
    assert.ok(html.includes(`github.com/NullCorvus/${repo}`), `missing link to ${repo}`);
  }
});

test('every image has alt text, size and an existing file', () => {
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map(m => m[0]).filter(tag => / src="/.test(tag));
  assert.ok(imgs.length >= 8, `expected screenshots, found ${imgs.length} images`);
  for (const tag of imgs) {
    assert.match(tag, /alt="[^"]{8,}"/, `missing alt: ${tag}`);
    assert.match(tag, /width="\d+"/, `missing width: ${tag}`);
    assert.match(tag, /height="\d+"/, `missing height: ${tag}`);
    const src = tag.match(/src="([^"]+)"/)[1];
    assert.ok(existsSync(new URL(`../site/${src}`, import.meta.url)), `missing file: ${src}`);
  }
});

test('every image file is used', () => {
  for (const f of readdirSync(new URL('../site/img/', import.meta.url))) {
    assert.ok(html.includes(`img/${f}`), `unused image: ${f}`);
  }
});

test('every project shows a screenshot', () => {
  for (const name of ['financeai-home', 'financeai-mcp-chatgpt', 'financeai-mcp-claude', 'financeai-mcp-form', 'financeai-staff-support', 'financeai-api-docs', 'datamodels-blocks', 'sifem-landing', 'wabot-settings', 'icetex-simulator']) {
    assert.ok(html.includes(`img/${name}.webp`), `no screenshot: ${name}`);
  }
});

test('social preview card exists', () => {
  assert.match(html, /property="og:image" content="https:\/\/nullcorvus\.github\.io\/og-card\.jpg"/);
  assert.ok(existsSync(new URL('../site/og-card.jpg', import.meta.url)), 'missing og-card.jpg');
});
