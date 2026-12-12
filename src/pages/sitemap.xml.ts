import type { APIRoute } from 'astro';
import { authorPagePath } from '../lib/article';
import { pages, articleAuthors } from '../lib/load-site';
import { publicPath } from '../page-builder';

export const GET: APIRoute = ({ site }) => {
  const urls = pages.filter(page => page.kind !== 'utility' && page.slug !== '404' && !page.seo.noindex)
    .map(page => '<url><loc>' + new URL(publicPath(page.slug), site).href + '</loc></url>');
  for (const author of articleAuthors.filter(profile => profile.ownPage)) {
    urls.push('<url><loc>' + new URL(authorPagePath(author), site).href + '</loc></url>');
  }
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join('') + '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
