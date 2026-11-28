import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readPosts } from '../bin/content/readContent.js';
import { createDiscoveryModules } from '../bin/content/discovery.js';
import { StaticRouteEmitter } from '../src/vite/StaticRouteEmitter.js';
import { hasDraftsParam } from '../src/utils/drafts.js';

const createProject = t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'geek-blog-drafts-'));
  fs.mkdirSync(path.join(root, 'content', 'posts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'dist'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  return root;
};

const writePost = (root, name, frontmatter) => {
  fs.writeFileSync(path.join(root, 'content', 'posts', name), `---\n${frontmatter}\n---\n\nDraft body.\n`);
};

test('marks drafts from filenames and frontmatter, stripping .draft from the slug', t => {
  const root = createProject(t);
  writePost(root, 'by-name.draft.md', 'title: By Name\ndate: 2026-01-01');
  writePost(root, 'by-flag.md', 'title: By Flag\ndate: 2026-01-02\ndraft: true');
  writePost(root, 'published.md', 'title: Published\ndate: 2026-01-03');

  const posts = readPosts(root);
  const bySlug = Object.fromEntries(posts.map(post => [post.slug, post]));
  assert.deepEqual(Object.keys(bySlug).sort(), ['by-flag', 'by-name', 'published']);
  assert.equal(bySlug['by-name'].draft, true);
  assert.equal(bySlug['by-flag'].draft, true);
  assert.equal(bySlug.published.draft, false);
});

test('excludes drafts from the sitemap', () => {
  const modules = createDiscoveryModules(
    [{ slug: 'published', date: '2026-01-03' }, { slug: 'secret', draft: true }],
    [],
    { siteUrl: 'https://blog.example', basePath: '/', robots: { index: true } },
  );
  assert.match(modules['public/sitemap.xml'], /blog\.example\/published/);
  assert.doesNotMatch(modules['public/sitemap.xml'], /blog\.example\/secret/);
});

test('writes a noindex meta tag into draft static routes only', async t => {
  const root = createProject(t);
  fs.writeFileSync(path.join(root, 'dist', 'index.html'), '<head><title>Blog</title></head>');
  fs.writeFileSync(path.join(root, 'content', 'posts.js'), `export const posts = [
    { slug: 'published', title: 'Published', excerpt: 'Public' },
    { slug: 'secret', title: 'Secret', excerpt: 'Hidden', draft: true },
  ];`);

  await new StaticRouteEmitter(root, { siteName: 'Blog' }).emit();
  const published = fs.readFileSync(path.join(root, 'dist', 'published.html'), 'utf8');
  const draft = fs.readFileSync(path.join(root, 'dist', 'secret.html'), 'utf8');
  assert.doesNotMatch(published, /name="robots"/);
  assert.match(draft, /<meta name="robots" content="noindex,nofollow" \/>/);
});

test('drafts query helper only reacts to the drafts parameter', () => {
  assert.equal(hasDraftsParam(new URLSearchParams('?drafts')), true);
  assert.equal(hasDraftsParam(new URLSearchParams('?drafts=1&tag=ai')), true);
  assert.equal(hasDraftsParam(new URLSearchParams('?tag=ai')), false);
  assert.equal(hasDraftsParam(new URLSearchParams('')), false);
});
