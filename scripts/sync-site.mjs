import { readFileSync, writeFileSync, statSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = 'https://wwz.im';

const context = { window: {} };
runInNewContext(readFileSync(resolve(root, 'data/site-content.js'), 'utf8'), context);
const content = context.window.WWZ_CONTENT;

const escXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const parsePostDate = (post, htmlPath) => {
  if (existsSync(htmlPath)) {
    const html = readFileSync(htmlPath, 'utf8');
    const jsonMatch = html.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
    if (jsonMatch) return new Date(`${jsonMatch[1]}T08:00:00+08:00`);
  }
  const str = String(post.date || '').trim();
  const parsed = Date.parse(str);
  if (!Number.isNaN(parsed)) return new Date(parsed);
  if (/^\d{4}$/.test(str)) return new Date(`${str}-12-01T08:00:00+08:00`);
  return statSync(htmlPath).mtime;
};

const mimeByExt = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

// 1. Generate rss.xml from WWZ_CONTENT.posts
const localPosts = content.posts.filter((post) => !post.external && !/^[a-z]+:/i.test(post.href));
const rssItems = localPosts.map((post) => {
  const link = `${baseUrl}/${post.href.replace(/^\//, '')}`;
  const htmlPath = resolve(root, post.href, 'index.html');
  const pubDate = parsePostDate(post, htmlPath);
  const imgRel = post.image.replace(/^\//, '');
  const imgAbs = resolve(root, imgRel);
  const imgSize = existsSync(imgAbs) ? statSync(imgAbs).size : 0;
  const imgMime = mimeByExt[extname(imgRel).toLowerCase()] || 'image/jpeg';
  const tags = [post.category, ...(post.tags || [])].filter(Boolean);

  return `    <item>
      <title>${escXml(post.title)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${pubDate.toUTCString()}</pubDate>
${tags.map((tag) => `      <category>${escXml(tag)}</category>`).join('\n')}
      <description>${escXml(post.excerpt || post.enExcerpt || '')}</description>
${imgSize ? `      <enclosure url="${escXml(`${baseUrl}/${imgRel}`)}" length="${imgSize}" type="${imgMime}" />` : ''}
    </item>`;
}).join('\n');

const latestBuild = localPosts.reduce((max, post) => {
  const d = parsePostDate(post, resolve(root, post.href, 'index.html'));
  return d > max ? d : max;
}, new Date(0));

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>WWZ.iM · Technical Notes &amp; Workflows</title>
    <link>${baseUrl}/blog.html</link>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Practical documentation across Linux servers, network protocols, and generative AI production workflows by Wang Wenzhi.</description>
    <language>zh-CN</language>
    <lastBuildDate>${latestBuild.toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;

writeFileSync(resolve(root, 'rss.xml'), rssXml, 'utf8');

// 2. Generate sitemap.xml from canonical static routes + posts + tools
const urlEntries = [
  { loc: '/', file: 'index.html', priority: '1.0' },
  { loc: '/videos/', file: 'videos/index.html', priority: '0.9' },
  { loc: '/works.html', file: 'works.html', priority: '0.9' },
  { loc: '/blog.html', file: 'blog.html', priority: '0.9' },
  { loc: '/about.html', file: 'about.html', priority: '0.8' },
  { loc: '/now.html', file: 'now.html', priority: '0.7' },
  { loc: '/lab/', file: 'lab/index.html', priority: '0.8' },
  { loc: '/topics/ai-comfyui/', file: 'topics/ai-comfyui/index.html', priority: '0.8' }
];

for (const post of localPosts) {
  const rel = post.href.replace(/^\//, '').replace(/\/$/, '');
  urlEntries.push({
    loc: `/${rel}/`,
    file: `${rel}/index.html`,
    priority: post.pinned ? '0.9' : '0.8'
  });
}

const projectsDir = resolve(root, 'projects');
if (existsSync(projectsDir)) {
  for (const entry of readdirSync(projectsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const htmlFile = `projects/${entry.name}/index.html`;
    if (existsSync(resolve(root, htmlFile))) {
      urlEntries.push({ loc: `/projects/${entry.name}/`, file: htmlFile, priority: '0.7' });
    }
  }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.map(({ loc, file, priority }) => {
  const abs = resolve(root, file);
  const lastmod = statSync(abs).mtime.toISOString().slice(0, 10);
  return `  <url><loc>${escXml(baseUrl + loc)}</loc><lastmod>${lastmod}</lastmod><priority>${priority}</priority></url>`;
}).join('\n')}
</urlset>
`;

writeFileSync(resolve(root, 'sitemap.xml'), sitemapXml, 'utf8');

// 3. Bundle & minify modular CSS into single zero-@import css/site-system.css
const cssParts = [
  'css/apple-design-system.css',
  'css/apple-pages.css',
  'css/projects-redesign.css',
  'css/site-compat.css'
];

// Note: keep spaces around `+` (and `-`) so CSS calc() expressions stay spec-valid!
const minifyCss = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{}:;,>~])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();

const rawBundle = cssParts.map(f => readFileSync(resolve(root, f), 'utf8')).join('\n');
const minBundle = `/*! WWZ.iM Unified Apple Design System (Generated by scripts/sync-site.mjs) */\n${minifyCss(rawBundle)}\n`;
writeFileSync(resolve(root, 'css/site-system.css'), minBundle, 'utf8');

// 4. Stamp content-hash cache-busters into ALL non-redirect HTML pages
const shortHash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 8);
const assetHashes = {
  'css/site-system.css': shortHash(minBundle),
  'js/site-shell.js': shortHash(readFileSync(resolve(root, 'js/site-shell.js'))),
  'js/site-theme.js': shortHash(readFileSync(resolve(root, 'js/site-theme.js'))),
  'js/works.js': shortHash(readFileSync(resolve(root, 'js/works.js'))),
  'data/site-content.js': shortHash(readFileSync(resolve(root, 'data/site-content.js'))),
  'data/works-data.js': shortHash(readFileSync(resolve(root, 'data/works-data.js')))
};

const stampHtmlFiles = (dir) => {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      count += stampHtmlFiles(full);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    const orig = readFileSync(full, 'utf8');
    if (/meta\s+http-equiv=["']refresh["']/i.test(orig)) continue;
    let next = orig;
    for (const [assetPath, hash] of Object.entries(assetHashes)) {
      const escaped = assetPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      next = next.replace(
        new RegExp(`((?:href|src)=["'](?:\\./|\\.\\./|/)*${escaped})(?:\\?v=[^"']*)?(["'])`, 'g'),
        `$1?v=${hash}$2`
      );
    }
    if (next !== orig) {
      writeFileSync(full, next, 'utf8');
      count++;
    }
  }
  return count;
};

const stampedCount = stampHtmlFiles(root);
console.log(`Synced rss.xml (${content.posts.length} posts), sitemap.xml (${urlEntries.length} URLs), css/site-system.css (${(rawBundle.length/1024).toFixed(1)}KB -> ${(minBundle.length/1024).toFixed(1)}KB, v=${assetHashes['css/site-system.css']}), and stamped ${stampedCount} HTML pages.`);
