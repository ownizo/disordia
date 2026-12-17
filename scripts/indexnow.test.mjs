import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSnapshot, changedUrls, sitemapEntries, submitUrls, splitGuideSource, onPostBuild, onSuccess } from '../netlify/plugins/indexnow/core.js';

const site = 'https://disordia.com';
const url = (path) => `${site}${path}`;
const page = (hash, lastmod = null) => ({ hash, lastmod });

test('detects added, updated, deleted and unchanged sitemap pages', () => {
    const old = { pages: { [url('/')]: page('same'), [url('/updated')]: page('old'), [url('/deleted')]: page('old') } };
    const current = { pages: { [url('/')]: page('same'), [url('/updated')]: page('new'), [url('/added')]: page('new') } };
    assert.deepEqual(changedUrls(old, current), [url('/added'), url('/deleted'), url('/updated')]);
    assert.deepEqual(changedUrls(current, current), []);
});

test('first deploy compares sitemap membership and changed lastmod only', () => {
    const old = { pages: { [url('/')]: page(null), [url('/dated')]: page(null, '2026-01-01'), [url('/removed')]: page(null) } };
    const current = { pages: { [url('/')]: page('hash'), [url('/dated')]: page('hash', '2026-02-01'), [url('/new')]: page('new') } };
    assert.deepEqual(changedUrls(old, current), [url('/dated'), url('/new'), url('/removed')]);
});

test('reads canonical sitemap loc only, rejecting a foreign domain', () => {
    assert.deepEqual(sitemapEntries(`<urlset xmlns="x"><url><loc>${url('/')}</loc><xhtml:link href="https://other.invalid"/><lastmod>2026-01-01</lastmod></url></urlset>`, 'url'), [{ url: url('/'), lastmod: '2026-01-01' }]);
    assert.throws(() => sitemapEntries('<urlset><url><loc>https://other.invalid/</loc></url></urlset>', 'url'));
    assert.throws(() => sitemapEntries('<html></html>', 'url'));
});

const sourceWithGuides = (body = 'original') => `const raw = [
  {
    slug: "one",
    title: "First guide",
    paragraphs: ["${body}"],
  },
  {
    slug: "two",
    title: "Second guide",
    paragraphs: ["unchanged"],
  },
];`;

test('SSR guide fingerprint changes only the edited article body and preserves shared metadata', () => {
    const old = splitGuideSource(sourceWithGuides());
    const current = splitGuideSource(sourceWithGuides('updated'));
    assert.equal(old.records.size, 2);
    assert.notEqual(old.records.get('one'), current.records.get('one'));
    assert.equal(old.records.get('two'), current.records.get('two'));
    assert.equal(old.shared, current.shared);
    const fallback = splitGuideSource('const raw = [{slug: "one", title: "New"}];');
    assert.equal(fallback.records.size, 1);
});

test('builds a snapshot from the real SSR source structure and sitemap without per-page HTML', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'indexnow-test-'));
    try {
        const dist = join(dir, 'dist');
        for (const folder of ['dist', 'src/lib/content', 'src/routes/blog', 'src/routes', 'src/components']) await mkdir(join(dir, folder), { recursive: true });
        const write = (p, value) => writeFile(join(dir, p), value);
        await write('dist/sitemap.xml', `<urlset><url><loc>${url('/')}</loc></url><url><loc>${url('/blog/one')}</loc></url><url><loc>${url('/blog/two')}</loc></url><url><loc>${url('/about')}</loc></url></urlset>`);
        await write('src/lib/posts.ts', sourceWithGuides());
        await write('src/lib/posts-2027.ts', 'export const posts2027 = [];');
        await write('src/lib/posts-es.ts', 'export const postsEs = [];');
        await write('src/routes/blog/$slug.tsx', 'article template');
        await write('src/routes/index.tsx', 'home');
        await write('src/routes/about.tsx', 'about');
        const first = await buildSnapshot(dist, 'first', dir);
        await write('src/lib/posts.ts', sourceWithGuides('updated'));
        const second = await buildSnapshot(dist, 'second', dir);
        assert.deepEqual(changedUrls(first, second), [url('/'), url('/blog/one')]);
        await write('src/routes/about.tsx', 'updated about');
        const third = await buildSnapshot(dist, 'third', dir);
        assert.deepEqual(changedUrls(second, third), [url('/about')]);
        await write('dist/sitemap.xml', '<urlset></urlset>');
        await assert.rejects(() => buildSnapshot(dist, 'fourth', dir), /Empty sitemap/);
    } finally { await rm(dir, { recursive: true, force: true }); }
});

test('submits using the correct host/key, retries temporary errors, accepts 202', async () => {
    const calls = [];
    const fake = async (endpoint, opts) => {
        calls.push({ endpoint, ...JSON.parse(opts.body) });
        return { status: calls.length === 1 ? 429 : 202 };
    };
    await submitUrls([url('/')], fake, async () => {});
    assert.equal(calls.length, 2);
    assert.equal(calls[0].endpoint, 'https://api.indexnow.org/indexnow');
    assert.equal(calls[0].host, 'disordia.com');
    assert.equal(calls[0].keyLocation, `${site}/${calls[0].key}.txt`);
    assert.deepEqual(calls[0].urlList, [url('/')]);
    await assert.rejects(() => submitUrls([url('/')], async () => ({ status: 403 })), /HTTP 403/);
});

test('local builds and deploy previews do not run the integration', async () => {
    const old = process.env.CONTEXT;
    try {
        process.env.CONTEXT = 'deploy-preview';
        await onPostBuild({ constants: { IS_LOCAL: false } });
        await onSuccess({ constants: { IS_LOCAL: false } });
        process.env.CONTEXT = 'production';
        await onPostBuild({ constants: { IS_LOCAL: true } });
        await onSuccess({ constants: { IS_LOCAL: true } });
    } finally {
        if (old === undefined) delete process.env.CONTEXT;
        else process.env.CONTEXT = old;
    }
});

test('Netlify entry exports only recognized lifecycle hooks', async () => {
    const entry = await import('../netlify/plugins/indexnow/index.js');
    assert.deepEqual(Object.keys(entry).sort(), ['onPostBuild', 'onSuccess']);
    assert.equal(typeof entry.onPostBuild, 'function');
    assert.equal(typeof entry.onSuccess, 'function');
});
