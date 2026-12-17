import { createHash, randomUUID } from 'node:crypto';
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';

const SITE = 'https://disordia.com';
const KEY = 'f87c05be40a7440a91f7e434adace6f1';
const KEY_FILE = `${KEY}.txt`;
const MANIFEST = 'indexnow-manifest.json';
const API = 'https://api.indexnow.org/indexnow';
const MAX_BATCH = 10000;
const hash = (data) => createHash('sha256').update(data).digest('hex');
const production = ({ IS_LOCAL }) => IS_LOCAL === false && process.env.CONTEXT === 'production';
const pendingPath = () => join(tmpdir(), `disordia-indexnow-${hash(process.env.DEPLOY_ID || process.env.DEPLOY_URL || process.cwd())}.json`);

function ownUrl(value) {
    const url = new URL(value);
    if (url.origin !== SITE || url.username || url.password || url.search || url.hash) throw new Error(`Unexpected sitemap URL: ${value}`);
    return url.href;
}

const unescapeXml = (str) => str.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (entity) => {
    const named = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
    if (Object.hasOwn(named, entity)) return named[entity];
    const hex = entity.startsWith('&#x');
    return String.fromCodePoint(parseInt(entity.slice(hex ? 3 : 2, -1), hex ? 16 : 10));
});

export function sitemapEntries(xml, kind) {
    const root = kind === 'sitemap' ? 'sitemapindex' : 'urlset';
    if (!new RegExp(`<${root}\\b`).test(xml) || !xml.includes(`</${root}>`)) throw new Error(`Invalid ${root}`);
    const records = [...xml.matchAll(new RegExp(`<${kind}(?:\\s[^>]*)?>([\\s\\S]*?)</${kind}>`, 'g'))];
    return records.map(([, record]) => {
        const loc = record.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
        if (!loc) throw new Error(`Missing sitemap ${kind} location`);
        return { url: ownUrl(unescapeXml(loc)), lastmod: record.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null };
    });
}

async function getSitemapPages(read) {
    const pages = new Map(sitemapEntries(await read(`${SITE}/sitemap.xml`), 'url').map(({ url, lastmod }) => [url, lastmod]));
    if (!pages.size) throw new Error('Empty sitemap: refusing to report removals');
    return pages;
}

function safePath(dir, relative) {
    const root = resolve(dir);
    const path = resolve(root, relative);
    if (!path.startsWith(`${root}${sep}`)) throw new Error('Unsafe output path');
    return path;
}

// Disordia uses TanStack Start/Nitro server rendering, not one static HTML file per URL.
// Track the public page source and language-specific guide content instead of GET-ing every live page.
async function readOptional(root, path) {
    try { return await readFile(safePath(root, path), 'utf8'); }
    catch (error) { if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null; throw error; }
}

async function sourceFiles(root, path) {
    let entries;
    try { entries = await readdir(safePath(root, path), { withFileTypes: true }); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
    const files = [];
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        const rel = `${path}/${entry.name}`;
        if (entry.isDirectory()) files.push(...await sourceFiles(root, rel));
        else if (entry.isFile() && /\.(?:tsx?|jsx?|mjs|css|json)$/.test(rel) && !/\.test\./.test(rel)) files.push(rel);
    }
    return files;
}

async function digestFiles(root, paths) {
    return hash(JSON.stringify(await Promise.all([...new Set(paths)].sort().map(async (path) => [path, await readOptional(root, path)]))));
}

// Guide sources use one literal object per slug, as in scripts/build-sitemap.mjs.
// If their formatting changes, fall back to the full file hash rather than missing an update.
export function splitGuideSource(source) {
    const records = [...source.matchAll(/^ {2}\{[ \t]*\r?\n[ \t]+slug:\s*["']([a-z0-9-]+)["'][\s\S]*?^ {2}\},?[ \t]*$/gm)];
    const allSlugs = [...source.matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)].map((m) => m[1]);
    if (records.length !== allSlugs.length || new Set(allSlugs).size !== allSlugs.length) {
        return { records: new Map(allSlugs.map((slug) => [slug, hash(source)])), shared: hash(source) };
    }
    const summary = records.map(([, slug], i) => [slug, ...records[i][0].split(/\r?\n/).filter((line) => /^\s+(?:enSlug|title|dek|region|topic|date|updated):/.test(line))]);
    const logic = records.reduceRight((text, match) => text.slice(0, match.index) + text.slice(match.index + match[0].length), source);
    return { records: new Map(records.map(([record, slug]) => [slug, hash(record)])), shared: hash(JSON.stringify([logic, summary])) };
}

async function guideGroup(root, lang, files) {
    const paths = [...(lang === 'en' ? ['src/lib/posts.ts', 'src/lib/posts-2027.ts'] : ['src/lib/posts-es.ts']), ...files.filter((path) => path.startsWith(`src/lib/content/${lang}-`))];
    const records = new Map(), shared = [], whole = [];
    for (const path of paths) {
        const content = await readOptional(root, path);
        if (content === null) throw new Error(`Missing guide source: ${path}`);
        const group = splitGuideSource(content);
        for (const [slug, fingerprint] of group.records) records.set(slug, fingerprint);
        shared.push([path, group.shared]);
        whole.push([path, hash(content)]);
    }
    return { records, shared: hash(JSON.stringify(shared)), whole: hash(JSON.stringify(whole)) };
}

export async function buildSnapshot(dir, deployId, sourceRoot = process.cwd()) {
    const sitemap = await getSitemapPages((url) => readFile(safePath(dir, new URL(url).pathname.slice(1)), 'utf8'));
    const contentFiles = await sourceFiles(sourceRoot, 'src/lib/content');
    const en = await guideGroup(sourceRoot, 'en', contentFiles);
    const es = await guideGroup(sourceRoot, 'es', contentFiles);
    const shared = await digestFiles(sourceRoot, [
        'src/routes/__root.tsx', 'src/styles.css', 'src/router.tsx', 'src/lib/seo.ts', 'src/lib/seo-titles.ts',
        'src/lib/i18n.ts', 'src/lib/author.ts', 'src/lib/intents.ts', 'src/lib/from-price.ts', 'src/lib/geo-client.ts',
        ...await sourceFiles(sourceRoot, 'src/components')
    ]);
    const publicRoutes = (await sourceFiles(sourceRoot, 'src/routes')).filter((p) => !p.startsWith('src/routes/api/') && p !== 'src/routes/mcp.ts');
    const allRoutes = await digestFiles(sourceRoot, publicRoutes);
    const pages = {};
    for (const [url, lastmod] of sitemap) {
        const path = new URL(url).pathname.replace(/\/$/, '') || '/';
        const article = path.match(/^\/(es\/)?blog\/([^/]+)$/);
        let route, extra;
        if (article) {
            const group = article[1] ? es : en;
            const other = article[1] ? en : es;
            route = `src/routes/${article[1] || ''}blog/$slug.tsx`;
            // Metadata/related links and hreflang are shared; article bodies are fingerprinted individually.
            extra = [group.records.get(article[2]) ?? group.whole, group.shared, other.shared];
        } else {
            const rel = path === '/' ? 'index' : path.slice(1);
            route = [`src/routes/${rel}.tsx`, `src/routes/${rel}/index.tsx`].find((p) => publicRoutes.includes(p));
            // Home and guide listing pages depend on the language's guide collection.
            extra = ['/', '/blog'].includes(path) ? en.whole : ['/es', '/es/blog'].includes(path) ? es.whole : path === '/experiences' ? await digestFiles(sourceRoot, ['src/lib/experiences.ts', 'src/lib/viator.server.ts']) : null;
        }
        const routeSource = route ? await readOptional(sourceRoot, route) : null;
        pages[url] = { hash: hash(JSON.stringify([shared, routeSource === null ? allRoutes : hash(routeSource), extra, lastmod])), lastmod };
    }
    return { version: 1, deployId, pages };
}

export function changedUrls(previous, current) {
    const changed = [];
    for (const [url, item] of Object.entries(current.pages)) {
        const old = previous.pages[url];
        if (!old || (old.hash ? old.hash !== item.hash : old.lastmod && item.lastmod && old.lastmod !== item.lastmod)) changed.push(url);
    }
    for (const url of Object.keys(previous.pages)) {
        if (!Object.hasOwn(current.pages, url)) changed.push(url);
    }
    return changed.sort();
}

async function get(url) {
    return fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store', redirect: 'error', headers: { 'cache-control': 'no-cache' } });
}

function validateSnapshot(data) {
    if (data.version !== 1 || typeof data.deployId !== 'string' || !data.pages || typeof data.pages !== 'object' || Array.isArray(data.pages)) throw new Error('Invalid production snapshot');
    if (!Object.keys(data.pages).length) throw new Error('Empty production snapshot');
    for (const [url, page] of Object.entries(data.pages)) {
        ownUrl(url);
        if (!page || typeof page.hash !== 'string' || !/^[0-9a-f]{64}$/.test(page.hash)) throw new Error('Invalid production page hash');
    }
    return data;
}

async function previousSnapshot() {
    const response = await get(`${SITE}/${MANIFEST}`);
    if (response.ok) return validateSnapshot(await response.json());
    if (response.status !== 404 && response.status !== 410) throw new Error(`Previous snapshot HTTP ${response.status}`);
    // First installation: compare URL membership and existing sitemap lastmod, without resubmitting unchanged historical pages.
    const old = await getSitemapPages(async (url) => {
        const res = await get(url);
        if (!res.ok) throw new Error(`Previous sitemap HTTP ${res.status}`);
        return res.text();
    });
    return { pages: Object.fromEntries([...old].map(([url, lastmod]) => [url, { hash: null, lastmod }])) };
}

export async function submitUrls(urls, request = fetch, pause = sleep) {
    for (let offset = 0; offset < urls.length; offset += MAX_BATCH) {
        const urlList = urls.slice(offset, offset + MAX_BATCH).map(ownUrl);
        for (let attempt = 0; attempt < 3; attempt++) {
            let response;
            try {
                response = await request(API, {
                    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    body: JSON.stringify({ host: new URL(SITE).hostname, key: KEY, keyLocation: `${SITE}/${KEY_FILE}`, urlList })
                });
            } catch (error) {
                if (attempt === 2) throw error;
            }
            if (response && [200, 202].includes(response.status)) {
                console.log(`[IndexNow] Accepted ${urlList.length} URL(s), HTTP ${response.status}.`);
                break;
            }
            if (response && (!([429, 500, 502, 503, 504].includes(response.status)) || attempt === 2)) throw new Error(`IndexNow HTTP ${response.status}`);
            await pause(2000 * (attempt + 1));
        }
    }
}

// onPostBuild sees the generated sitemap and source files while the previous deployment is still live.
export async function onPostBuild({ constants }) {
    if (!production(constants)) return;
    const pending = pendingPath();
    try {
        await rm(pending, { force: true });
        const directory = constants.PUBLISH_DIR;
        if ((await readFile(join(directory, KEY_FILE), 'utf8')).trim() !== KEY) throw new Error('Public key missing or invalid');
        const current = await buildSnapshot(directory, process.env.DEPLOY_ID || process.env.DEPLOY_URL || randomUUID());
        let urls = [];
        try { urls = changedUrls(await previousSnapshot(), current); }
        catch (error) { console.warn(`[IndexNow] Previous state unavailable: establishing baseline only (${error.message}).`); }
        await writeFile(join(directory, MANIFEST), JSON.stringify(current));
        await writeFile(pending, JSON.stringify({ current, urls }));
        console.log(`[IndexNow] ${current.deployId}: ${Object.keys(current.pages).length} sitemap URLs; ${urls.length} changes pending publication.`);
    } catch (error) {
        console.warn(`[IndexNow] Snapshot skipped: ${error.message}`);
    }
}

// onSuccess runs only on successful deploys. A live manifest check also prevents sending staged/locked deploys.
export async function onSuccess({ constants }) {
    if (!production(constants)) return;
    const pending = pendingPath();
    try {
        const { current, urls } = JSON.parse(await readFile(pending, 'utf8'));
        let verified = false;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const live = await get(`${SITE}/${MANIFEST}?deploy=${encodeURIComponent(current.deployId)}`);
                if (live.ok && (await live.json()).deployId === current.deployId) { verified = true; break; }
            } catch { /* Retry propagation. */ }
            if (attempt < 2) await sleep(5000);
        }
        if (!verified) throw new Error('Deploy not confirmed on canonical production domain');
        const key = await get(`${SITE}/${KEY_FILE}`);
        if (!key.ok || (await key.text()).trim() !== KEY) throw new Error('Published key not accessible');
        if (!urls.length) { console.log('[IndexNow] Published key verified; no changed URLs to submit.'); return; }
        await submitUrls(urls);
    } catch (error) {
        // Search-engine notification issues must not break the website deployment.
        console.warn(`[IndexNow] Submission skipped or failed: ${error.message}`);
    } finally { await rm(pending, { force: true }).catch(() => {}); }
}
