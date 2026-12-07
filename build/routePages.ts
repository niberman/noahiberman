/**
 * Static HTML per public route.
 *
 * The site is a single-page app, so before this step every URL was served the
 * same index.html: the homepage title, description, canonical and hero. Link
 * previews (LinkedIn, Slack, iMessage, applicant tracking systems) and any
 * reader that does not run JavaScript saw the homepage for /work, /aviation
 * and every project page, and the canonical told search engines each page was
 * a copy of the homepage.
 *
 * After the build (and after the critical-CSS pass has rewritten index.html),
 * this writes dist/<route>/index.html for each public route with that route's
 * title, description, canonical, Open Graph and Twitter tags, and a plain
 * content block inside the data-shell wrapper. index.html already hides
 * [data-shell] before first paint on any path other than "/", so visitors with
 * JavaScript never see this block: React replaces it exactly as it replaced
 * the homepage hero before. Readers without JavaScript get the page's words.
 *
 * Vercel serves a file that exists before applying the SPA catch-all rewrite,
 * so /work resolves to dist/work/index.html with no vercel.json change, and an
 * unknown path such as /work/nope still falls through to the app.
 * Titles and descriptions come from src/data/routeMeta.ts, the same strings
 * the pages hand to <SEO>, so the two cannot drift.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { caseStudies } from "../src/data/caseStudies";
import { routeMeta, type RouteMeta } from "../src/data/routeMeta";
import { RIGHT_NOW } from "../src/data/now";

const ORIGIN = "https://noahiberman.com";

interface RoutePage extends RouteMeta {
  ogType: string;
  body: string;
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const nav = `
      <nav aria-label="Site">
        <a href="/">Home</a> | <a href="/work">Work</a> | <a href="/aviation">Aviation</a> | <a href="/now">Now</a> | <a href="/inoah">iNoah</a>
      </nav>`;

const page = (heading: string, inner: string, eyebrow = "Noah Berman") => `
    <div data-shell class="min-h-screen">
      <main class="container mx-auto px-4 py-24">
        <p>${esc(eyebrow)}</p>
        <h1>${esc(heading)}</h1>${inner}${nav}
      </main>
    </div>
  `;

const paragraph = (text: string) => `
        <p>${esc(text)}</p>`;

const list = (items: string[]) =>
  `
        <ul>${items.map((i) => `
          <li>${i}</li>`).join("")}
        </ul>`;

// The airplane certificates are commercial, the helicopter rating is private.
// Same four credentials as the Person node in index.html. No flight hours:
// those only come live from ForeFlight on the page itself.
const CREDENTIALS = [
  "FAA Commercial Pilot, Airplane Single-Engine Land",
  "FAA Commercial Pilot, Airplane Multi-Engine Land",
  "FAA Instrument Rating, Airplane",
  "FAA Private Pilot, Rotorcraft Helicopter",
];

export function routePages(): RoutePage[] {
  const pages: RoutePage[] = [
    {
      ...routeMeta.work,
      ogType: "website",
      body: page(
        "Work",
        paragraph(routeMeta.work.description) +
          list(
            caseStudies.map(
              (c) => `<a href="/work/${esc(c.id)}">${esc(c.title)}</a>: ${esc(c.tagline)}`,
            ),
          ),
      ),
    },
    ...caseStudies.map((c) => ({
      path: `/work/${c.id}`,
      title: `${c.title} | Noah Berman`,
      description: c.summary,
      ogType: "article",
      body: page(
        c.title,
        paragraph(c.tagline) +
          paragraph(c.summary) +
          list(c.highlights.map(esc)) +
          paragraph(`${c.category}. ${c.status}.`),
        "Work",
      ),
    })),
    {
      ...routeMeta.aviation,
      ogType: "website",
      body: page(
        "Aviation",
        paragraph(routeMeta.aviation.description) + list(CREDENTIALS.map(esc)),
      ),
    },
    {
      ...routeMeta.now,
      ogType: "website",
      body: page(
        "Now",
        list(RIGHT_NOW.map((i) => `<strong>${esc(i.title)}.</strong> ${esc(i.body)}`)),
      ),
    },
    {
      ...routeMeta.es,
      ogType: "profile",
      body: page("Piloto, Ingeniero", paragraph(routeMeta.es.description)),
    },
    {
      ...routeMeta.inoah,
      ogType: "website",
      body: page("iNoah", paragraph(routeMeta.inoah.description)),
    },
    {
      ...routeMeta.blog,
      ogType: "website",
      body: page("Blog", paragraph(routeMeta.blog.description)),
    },
  ];
  return pages;
}

/** Replace one attribute value on the first tag that matches `selector`. */
function setAttr(html: string, selector: RegExp, attr: string, value: string): string {
  const m = html.match(selector);
  if (!m) throw new Error(`routePages: no tag matches ${selector}`);
  const tag = m[0];
  const next = tag.replace(new RegExp(`${attr}="[^"]*"`), `${attr}="${esc(value)}"`);
  return html.replace(tag, next);
}

const meta = (key: "name" | "property", value: string) =>
  new RegExp(`<meta\\s+${key}="${value}"[^>]*>`);

export function renderRoute(template: string, route: RoutePage): string {
  const url = `${ORIGIN}${route.path}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`);
  html = setAttr(html, meta("name", "title"), "content", route.title);
  html = setAttr(html, meta("name", "description"), "content", route.description);
  html = setAttr(html, /<link\s+rel="canonical"[^>]*>/, "href", url);

  html = setAttr(html, meta("property", "og:type"), "content", route.ogType);
  html = setAttr(html, meta("property", "og:url"), "content", url);
  html = setAttr(html, meta("property", "og:title"), "content", route.title);
  html = setAttr(html, meta("property", "og:description"), "content", route.description);
  html = setAttr(html, meta("name", "twitter:url"), "content", url);
  html = setAttr(html, meta("name", "twitter:title"), "content", route.title);
  html = setAttr(html, meta("name", "twitter:description"), "content", route.description);

  if (route.lang === "es") {
    html = html.replace(/<html lang="[^"]*"/, '<html lang="es"');
    html = setAttr(html, meta("property", "og:locale"), "content", "es_ES");
    html = setAttr(html, meta("property", "og:locale:alternate"), "content", "en_US");
  } else {
    // Only the homepage and /es are translations of each other, so only they
    // carry hreflang alternates.
    html = html.replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>/g, "");
  }

  // Swap the static shell inside #root for this route's content block.
  const rootOpen = '<div id="root">';
  const start = html.indexOf(rootOpen);
  const scriptAfter = html.indexOf("<script", start);
  const rootClose = html.lastIndexOf("</div>", scriptAfter);
  if (start < 0 || scriptAfter < 0 || rootClose < start) {
    throw new Error("routePages: could not find the #root shell in dist/index.html");
  }
  html = html.slice(0, start + rootOpen.length) + route.body + html.slice(rootClose);

  return html;
}

export async function writeRoutePages(distDir: string): Promise<void> {
  const template = await fs.readFile(path.join(distDir, "index.html"), "utf8");
  const pages = routePages();

  for (const route of pages) {
    const out = path.join(distDir, route.path, "index.html");
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, renderRoute(template, route));
  }

  // Add the routes to the sitemap the build copied from public/.
  const sitemapPath = path.join(distDir, "sitemap.xml");
  const sitemap = await fs.readFile(sitemapPath, "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const entries = pages
    .filter((p) => !sitemap.includes(`<loc>${ORIGIN}${p.path}</loc>`))
    .map(
      (p) => `  <url>
    <loc>${ORIGIN}${p.path}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
    )
    .join("\n");
  if (entries) {
    await fs.writeFile(sitemapPath, sitemap.replace("</urlset>", `${entries}\n</urlset>`));
  }

  console.log(`route-pages: wrote ${pages.length} route pages and updated the sitemap`);
}
