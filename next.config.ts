/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: false,
	devIndicators: false,
	/* config options here */
	images: {
	  remotePatterns: [
		{
		  protocol: "https",
		  hostname: "**",
		},
	  ],
	},
		async redirects() {
	  return [
		{
		  source: "/dashboard",
		  destination: "/home",
		  permanent: true,
		},
		{
		  source: "/practice/digital-sat",
		  destination: "/practice/sat",
		  permanent: true,
		},
		{
		  source: "/practice/digital-sat/:path*",
		  destination: "/practice/sat/:path*",
		  permanent: true,
		},
		{
		  source: "/icon.ico",
		  destination: "/favicon.ico",
		  permanent: true,
		},
	  ];
	},
	async rewrites() {
	  return [
		{
		  source: "/ingest/static/:path*",
		  destination: "https://us-assets.i.posthog.com/static/:path*",
		},
		{
		  source: "/ingest/:path*",
		  destination: "https://us.i.posthog.com/:path*",
		},
		{
		  source: "/ingest/decide",
		  destination: "https://us.i.posthog.com/decide",
		},
		{
		  source: "/oembed",
		  destination: "/api/oembed",
		},
		{
		  source: "/sitemap-static.xml",
		  destination: "/sitemap-static",
		},
		{
		  source: "/sitemap-blog.xml",
		  destination: "/sitemap-blog",
		},
		{
		  source: "/sitemap-practice.xml",
		  destination: "/sitemap-practice/1",
		},
		{
		  source: "/sitemap-practice/:id.xml",
		  destination: "/sitemap-practice/:id",
		},
		{
		  source: "/sitemap-insights.xml",
		  destination: "/sitemap-insights/1",
		},
		{
		  source: "/sitemap-insights/:id.xml",
		  destination: "/sitemap-insights/:id",
		},
		{
		  source: "/sitemap-questions.xml",
		  destination: "/sitemap-questions/1",
		},
		{
		  source: "/sitemap-questions/:id.xml",
		  destination: "/sitemap-questions/:id",
		},
		{
		  source: "/sitemap-quizzes.xml",
		  destination: "/sitemap-quizzes/1",
		},
		{
		  source: "/sitemap-quizzes/:id.xml",
		  destination: "/sitemap-quizzes/:id",
		},
	  ];
	},
	async headers() {
	  return [
		{
		  // Instruct Vercel Edge CDN to serve static/ISR public routes directly from global edge memory (0 Read Units)
		  source: "/:path((?:q|practice|insights|tools|compare|blog|quizzes|quiz)(?:/.*)?)",
		  headers: [
			{
			  key: "Vercel-CDN-Cache-Control",
			  value: "public, s-maxage=86400, stale-while-revalidate=604800",
			},
			{
			  key: "CDN-Cache-Control",
			  value: "public, s-maxage=86400, stale-while-revalidate=604800",
			},
			{
			  key: "Cache-Control",
			  value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
			},
		  ],
		},
		{
		  // Prevent Google/Bing from indexing plain-text markdown API duplicates
		  // while keeping them readable for llms.txt & AI search retrieval bots.
		  source: "/api/knowledge/:path*",
		  headers: [
			{
			  key: "X-Robots-Tag",
			  value: "noindex, follow",
			},
			{
			  key: "Vercel-CDN-Cache-Control",
			  value: "public, s-maxage=86400, stale-while-revalidate=604800",
			},
		  ],
		},
		{
		  // Cache discovery metadata files at the Edge
		  source: "/:path(sitemap.*|robots\\.txt|llms\\.txt|llms-full\\.txt)",
		  headers: [
			{
			  key: "Vercel-CDN-Cache-Control",
			  value: "public, s-maxage=86400, stale-while-revalidate=604800",
			},
			{
			  key: "Cache-Control",
			  value: "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
			},
		  ],
		},
	  ];
	},
  };
  
  export default nextConfig;