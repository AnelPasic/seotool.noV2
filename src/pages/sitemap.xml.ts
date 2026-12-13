import type { APIRoute } from "astro";
import { pages } from "../lib/load-site";
import { publicPath } from "../page-builder";

export const GET: APIRoute = () => {
  const urls = pages
    .filter((p) => !["404", "tjeneste"].includes(p.slug) && !p.seo.noindex)
    .map(
      (p) =>
        "<url><loc>https://seotool.no" + publicPath(p.slug) + "</loc></url>",
    );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
};
