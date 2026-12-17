import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const canonical = await readFile(resolve(root, 'index.html'), 'utf8');
const mirror = await readFile(resolve(root, 'Polaroid_Memories_v6.html'), 'utf8');
const scripts = [...canonical.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];

test('release HTML is an exact mirror of the canonical source', () => {
  assert.equal(mirror, canonical);
});

test('app remains a self-contained offline HTML document', () => {
  assert.equal(scripts.length, 1, 'expected exactly one inline application script');
  assert.doesNotMatch(scripts[0][1], /\\bsrc\\s*=/i, 'application script must not load externally');
  assert.doesNotMatch(canonical, /<link\\b[^>]*href\\s*=\\s*["']https?:/i);
  assert.doesNotMatch(canonical, /<(?:script|img|iframe)\\b[^>]*src\\s*=\\s*["']https?:/i);
});

test('inline JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new Function(scripts[0][2]));
});

test('superseded renderers and project serializer are not reintroduced', () => {
  for (const name of ['gallery', 'bg', 'project']) {
    const declarations = [...scripts[0][2].matchAll(new RegExp('function\\\\s+' + name + '\\\\s*\\\\(', 'g'))];
    assert.equal(declarations.length, 1, `expected one canonical function ${name}()`);
  }
});

test('critical input and canvas handlers have one canonical binding', () => {
  const source = scripts[0][2];
  for (const binding of [
    "$('add').onchange=",
    "$('replacement').onchange=",
    "$('load').onchange=",
    "$('save').onclick=",
    "$('stand').onclick=",
    'c.onpointerdown=',
    'c.onpointermove='
  ]) {
    assert.equal(source.split(binding).length - 1, 1, `duplicate or missing handler: ${binding}`);
  }
});

test('editing, persistence and export reliability gates remain present', () => {
  const source = scripts[0][2];
  for (const feature of [
    'function applyProject(',
    'function historyPush(',
    'function undo(',
    'function redo(',
    'function muxAVC(',
    'function verifyMP4Structure(',
    'async function verifyVideoPlayback(',
    'function exportMemoryPreflight(',
    'setExportCancel('
  ]) assert.ok(source.includes(feature), `missing regression target: ${feature}`);
});
