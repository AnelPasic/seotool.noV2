import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { asPageListItem, builderPageSchema, listingMetadataSchema, resolvePageList, sectionSchema } from '../src/page-builder.ts';
import { composeSiteChrome } from '../src/lib/site-chrome-content.ts';

const source = (path) => JSON.parse(readFileSync(new URL('../src/content/pages/' + path + '.json', import.meta.url)));
const service = (slug) => builderPageSchema.parse({ ...source('tjeneste'), slug });

test('an article can be listed under both of its referenced services', () => {
  const page = builderPageSchema.parse({ ...source('managed-articles/innsikt-artikkel'),
    article: { authors: ['ola', 'kari'], primaryService: 'tjeneste', secondaryServices: ['en-annen-tjeneste'] } });
  const pages = [page, service('tjeneste'), service('en-annen-tjeneste')];
  assert.deepEqual(page.article.authors, ['ola', 'kari']);
  const list = { source: 'articles', currentService: true };
  for (const slug of ['tjeneste', 'en-annen-tjeneste']) {
    assert.deepEqual(resolvePageList(list, pages, [], slug).map(item => item.href), ['/innsikt/artikkel/']);
  }
  assert.deepEqual(resolvePageList(list, pages, [], 'ukjent'), []);
  const hidden = { ...page, listing: { ...page.listing, visible: false } };
  assert.deepEqual(resolvePageList(list, [hidden], [], 'tjeneste'), []);
});

test('appearance owns width defaults and section widths can inherit or override', () => {
  const data = name => JSON.parse(readFileSync(new URL('../src/content/site-chrome/' + name + '.json', import.meta.url)));
  const widths = { service: 'golden', article: 'full', articleToc: 'wide' };
  const chrome = composeSiteChrome(data('header'), data('footer'), { ...data('appearance'), contentWidths: widths });
  assert.deepEqual(chrome.contentWidths, widths);
  const section = source('tjeneste').sections.find(section => section._block === 'content');
  assert.equal(sectionSchema.parse({ ...section, sectionWidth: 'default' }).sectionWidth, undefined);
  assert.equal(sectionSchema.parse({ ...section, sectionWidth: 'full' }).sectionWidth, 'full');
});

test('blank listing summary falls back to the Hero introduction even when both article summaries exist', () => {
  const original = source('managed-articles/innsikt-artikkel');
  const saved = builderPageSchema.parse({ ...original, articleSummary: {summary:{text:'Summary'},quickAnswer:{text:'Answer'}}, listing: { ...original.listing, summary: '  ' } });
  assert.ok(saved.articleSummary.summary.text);
  assert.ok(saved.articleSummary.quickAnswer.text);
  assert.equal(asPageListItem(saved).summary, saved.hero.support);
  assert.equal(asPageListItem(builderPageSchema.parse(original)).summary, original.listing.summary);
  assert.equal(builderPageSchema.parse({ ...original, articleSummary: { quickAnswer: { text: '' } } }).articleSummary.quickAnswer.text, undefined);
});

test('vertical Hero, content cards and listing cards accept this shared video model', () => {
  const original = source('managed-articles/innsikt-artikkel');
  const video = {src:'/videos/explanation.mp4',title:'Se forklaringen',captions:'/videos/explanation.vtt'};
  for (const layout of ['stack-first','stack-last']) {
    const page = builderPageSchema.parse({ ...original, hero: { ...original.hero, layout,
      visual: { kind:'video', video, image:original.hero.visual.image } } });
    assert.equal(page.hero.layout, layout);
    assert.deepEqual(page.hero.visual.video, video);
    assert.deepEqual(page.hero.visual.image, builderPageSchema.parse(original).hero.visual.image);
  }
  assert.deepEqual(listingMetadataSchema.parse({visual:[{kind:'video',video}]}).visual?.video, video);
  const section = source('tjeneste').sections.find(section => section._block === 'content' && section.items?.length);
  assert.deepEqual(sectionSchema.parse({ ...section, items:[{...section.items[0],video:[video]}] }).items[0].video, video);
  assert.equal(listingMetadataSchema.safeParse({visual:[{kind:'video',video:{...video,src:'/videos/../private.mp4'}}]}).success,false);
});
