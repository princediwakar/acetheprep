// Path: app/sitemap.xml/route.ts

import { siteConfig } from "@/config/site";

const baseUrl = siteConfig.url;

export async function GET() {
  // Use truthful release dates rather than new Date().toISOString() on every crawl.
  // Pruned sitemap-questions.xml (1,234 boilerplate leaves) and sitemap-quizzes.xml
  // (175 off-topic/duplicate UGC leaves) to recover domain crawl quality.
  const STATIC_LASTMOD = "2026-12-28";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${baseUrl}/sitemap-static.xml</loc>
    <lastmod>${STATIC_LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-blog.xml</loc>
    <lastmod>${STATIC_LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-practice.xml</loc>
    <lastmod>${STATIC_LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap-insights.xml</loc>
    <lastmod>${STATIC_LASTMOD}</lastmod>
  </sitemap>
</sitemapindex>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
