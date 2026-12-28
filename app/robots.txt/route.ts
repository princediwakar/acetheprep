// Path: app/robots.txt/route.ts

import { siteConfig } from "@/config/site";

export async function GET() {
  const baseUrl = siteConfig.url;

  const robotsTxt = `# Robots.txt for ${siteConfig.name}
# LLM Knowledge Feed: ${baseUrl}/llms.txt
# Full Curriculum Feed: ${baseUrl}/llms-full.txt

# Global Crawlers
User-agent: *
Allow: /
Allow: /practice/
Allow: /pricing
Allow: /predictor
Allow: /tools/
Allow: /compare/
Allow: /insights/
Allow: /blog/
Allow: /quizzes
Allow: /quizzes/
Allow: /quiz/
Allow: /q/
Allow: /privacy
Allow: /terms
Allow: /api/og
Allow: /api/knowledge/
Allow: /llms.txt
Allow: /llms-full.txt
Disallow: /home/
Disallow: /dashboard/
Disallow: /session/
Disallow: /setup
Disallow: /history/
Disallow: /edit/
Disallow: /analytics/
Disallow: /create
Disallow: /api/

# Block Aggressive Scrapers & Commercial SEO Bots (High Read Burners)
User-agent: Bytespider
User-agent: Bytedance
User-agent: Amazonbot
User-agent: PetalBot
User-agent: CCBot
User-agent: SemrushBot
User-agent: Semrush
User-agent: AhrefsBot
User-agent: DotBot
User-agent: MJ12bot
User-agent: DataForSeoBot
User-agent: ZoominfoBot
Disallow: /

# AI Model Training & Citation Crawlers (Allow curated hubs/guides/tools; exclude thin /q/ & UGC /quiz/ leaves)
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /
Allow: /practice/
Allow: /tools/
Allow: /compare/
Allow: /insights/
Allow: /blog/
Allow: /pricing
Allow: /predictor
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /api/knowledge/
Disallow: /q/
Disallow: /quiz/
Disallow: /quizzes
Disallow: /home/
Disallow: /dashboard/
Disallow: /session/
Disallow: /setup
Disallow: /history/
Disallow: /edit/
Disallow: /analytics/
Disallow: /create
Disallow: /admin/
Disallow: /api/

# OpenAI Real-Time Search & Perplexity (Search engines with attribution)
User-agent: OAI-SearchBot
User-agent: PerplexityBot
User-agent: ChatGPT-User
Allow: /
Allow: /practice/
Allow: /tools/
Allow: /compare/
Allow: /insights/
Allow: /blog/
Allow: /quizzes
Allow: /quizzes/
Allow: /quiz/
Allow: /q/
Allow: /pricing
Allow: /predictor
Allow: /api/knowledge/
Allow: /llms.txt
Allow: /llms-full.txt
Disallow: /home/
Disallow: /dashboard/
Disallow: /session/
Disallow: /setup
Disallow: /history/
Disallow: /edit/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      "Vercel-CDN-Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
