import { z } from 'astro/zod';
import { safeCmsHref } from './cms-link-choice.ts';
import { surfaceSchema } from './surface.ts';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const articleSlug = z.string().regex(/^innsikt\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
const nonempty = z.string().trim().min(1);
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(value => value == null || value === '' ? undefined : value, schema.optional());
const list = <T extends z.ZodType>(schema: T) => optional(z.array(schema)).transform(rows => [...new Set(rows ?? [])]);

const summaryBlockSchema = optional(z.object({
  text: z.preprocess(value => typeof value === 'string' && !value.trim() ? undefined : value, nonempty.optional()),
  style: optional(z.enum(['plain', 'soft', 'bordered'])),
  surface: optional(surfaceSchema),
}).strict());

export const articleSummarySchema = optional(z.object({
  summary: summaryBlockSchema,
  quickAnswer: summaryBlockSchema,
}).strict());
export type ArticleSummary = z.output<typeof articleSummarySchema>;

export const articleSchema = optional(z.object({
  layout: optional(z.enum(['legacy', 'editorial'])),
  showContents: optional(z.boolean()),
  publishedOn: optional(z.iso.date()),
  updatedOn: optional(z.iso.date()),
  authors: list(slug),
  primaryService: optional(slug),
  secondaryServices: list(slug),
  keyPoints: list(nonempty),
  sidebarCta: z.preprocess(value => {
    if (value && typeof value === 'object' && !Array.isArray(value)
      && Object.values(value).every(field => field == null || field === '')) return undefined;
    return value;
  }, optional(z.object({ heading: nonempty, label: nonempty, href: nonempty.refine(safeCmsHref) }).strict())),
  relatedArticles: list(articleSlug),
}).strict().refine(article => !article.publishedOn || !article.updatedOn || article.publishedOn <= article.updatedOn, {
  path: ['updatedOn'], message: 'The update date must be on or after the publication date.',
}));

const profileUrl = nonempty.refine(value => {
  if (/[\s\\\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}, 'Use a root-relative page address or an HTTPS profile address.');

export const authorSchema = z.object({
  slug,
  name: nonempty,
  role: optional(nonempty),
  bio: optional(nonempty),
  portrait: optional(z.string().regex(/^\/images\/authors\/[a-zA-Z0-9_-]+\.(?:webp|avif|jpe?g|png)$/i)),
  profileUrl: optional(profileUrl),
  ownPage: optional(z.boolean()),
  expertise: optional(z.array(z.object({ label: nonempty, href: optional(profileUrl) }).strict())).transform(rows => rows ?? []),
  experience: optional(nonempty),
}).strict();

export type Article = NonNullable<z.output<typeof articleSchema>>;
export type Author = z.output<typeof authorSchema>;
export function authorPagePath(author: Pick<Author, 'slug'>) {
  return '/forfatter/' + author.slug + '/';
}

export function authorHref(author: Author) {
  return author.ownPage ? authorPagePath(author) : author.profileUrl;
}

export function authorProfileData(author: Author, site: URL | string) {
  const url = new URL(authorPagePath(author), site);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: url.href,
    mainEntity: {
      '@type': 'Person', '@id': url.href + '#person', name: author.name, url: url.href,
      description: author.bio, jobTitle: author.role,
      image: author.portrait ? new URL(author.portrait, site).href : undefined,
      sameAs: author.profileUrl?.startsWith('https://') ? [author.profileUrl] : undefined,
    },
  };
}

export interface ArticleCrumb { label: string; href?: string }

interface LinkablePage {
  slug: string;
  kind: string;
  name: string;
}

export function matchesArticleService(article: Pick<Article, 'primaryService'> & Partial<Pick<Article, 'secondaryServices'>> | undefined, serviceSlug?: string) {
  return Boolean(serviceSlug && (article?.primaryService === serviceSlug || article?.secondaryServices?.includes(serviceSlug)));
}

export function resolveArticleLinks(
  slug: string,
  label: string,
  article: Article | undefined,
  pages: readonly LinkablePage[],
  profiles: readonly Author[],
) {
  const bySlug = new Map(pages.map(page => [page.slug, page]));
  const authorsBySlug = new Map(profiles.map(author => [author.slug, author]));
  if (authorsBySlug.size !== profiles.length) throw new Error('Duplicate author profile slugs');
  const authors = (article?.authors ?? []).map(reference => {
    const author = authorsBySlug.get(reference);
    if (!author) throw new Error(slug + ': unknown author profile ' + reference);
    return author;
  });
  for (const reference of [article?.primaryService, ...(article?.secondaryServices ?? [])]) {
    if (reference && bySlug.get(reference)?.kind !== 'service') throw new Error(slug + ': unknown service ' + reference);
  }
  const related = (article?.relatedArticles ?? []).filter(reference => reference !== slug);
  for (const reference of related) {
    if (bySlug.get(reference)?.kind !== 'article') throw new Error(slug + ': unknown related article ' + reference);
  }
  const parent = article?.primaryService ? bySlug.get(article.primaryService) : bySlug.get('innsikt');
  const crumbs: ArticleCrumb[] = [
    { label: 'Forsiden', href: '/' },
    ...(parent ? [{ label: parent.name, href: '/' + parent.slug + '/' }] : []),
    { label },
  ];
  return { authors, crumbs, related };
}

export function articleStructuredData(input: {
  canonical: string;
  headline: string;
  description: string;
  article?: Article;
  modifiedOn?: string;
  image?: string;
  authors: readonly Author[];
  crumbs: readonly ArticleCrumb[];
  publisherId?: string;
}) {
  const { canonical, headline, description, article, modifiedOn, image, authors, crumbs, publisherId } = input;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': canonical + '#article',
        headline: headline.replace(/\s+/g, ' '),
        description,
        mainEntityOfPage: { '@id': canonical },
        image: image ? new URL(image, canonical).href : undefined,
        author: authors.length ? authors.map(author => ({
          '@type': 'Person',
          name: author.name,
          '@id': author.ownPage ? new URL(authorPagePath(author), canonical).href + '#person' : undefined,
          url: authorHref(author) ? new URL(authorHref(author)!, canonical).href : undefined,
        })) : undefined,
        datePublished: article?.publishedOn,
        dateModified: modifiedOn ?? article?.updatedOn ?? article?.publishedOn,
        publisher: publisherId ? { '@id': publisherId } : undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: crumb.href ? new URL(crumb.href, canonical).href : canonical,
        })),
      },
    ],
  };
}

export function articleContents(sections: readonly { id: string; heading: string }[], enabled: boolean) {
  return enabled ? sections.filter(section => section.id && section.heading.trim()).map(({ id, heading }) => ({ id, heading })) : [];
}
