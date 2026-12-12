import type { APIRoute } from "astro";
import routes from "../lib/seo-routes.json";

export const GET: APIRoute = () => {
  const urls = Object.values(routes)
    .flatMap((paths) => Object.values(paths))
    .map((path) => "<url><loc>https://seotool.no" + path + "</loc></url>");
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
};
