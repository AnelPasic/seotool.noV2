import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import YAML from 'yaml';
import {parseTypographyVariables,typographySchema,typographyVariables,typographyOverridesCss} from '../src/lib/site-chrome-typography.ts';
import {composeSiteChrome} from '../src/lib/site-chrome-content.ts';
import {themeOverridesCss} from '../src/lib/site-chrome-theme.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const appearance=JSON.parse(read('src/content/site-chrome/appearance.json'));

test('advanced CSS accepts DaisyUI button padding and applies it to buttons in the site theme',()=>{
 const input='--text-6xl: 3rem; --btn-p: 1.25rem;';
 assert.deepEqual(parseTypographyVariables(':root { '+input+' }'),parseTypographyVariables(input));
 assert.equal(typographySchema.safeParse({cssVariables:input}).success,true);
 const css=typographyOverridesCss(appearance.themes,typographySchema.parse({cssVariables:input}));
 assert.ok(css.includes('html[data-theme="seotool"] .btn{--btn-p:1.25rem;}'));
 assert.ok(css.includes('html[data-theme="seotool"]{--text-6xl:3rem;}'));
 for(const value of ['-1rem','1rem 2rem','url(https://invalid.example/a)','var(--other)','1.25rem !important'])
  assert.equal(typographySchema.safeParse({cssVariables:'--btn-p: '+value+';'}).success,false,value);
 assert.equal(typographySchema.safeParse({cssVariables:'--btn-bg: red;'}).success,false);
});
const header=JSON.parse(read('src/content/site-chrome/header.json'));
const footer=JSON.parse(read('src/content/site-chrome/footer.json'));

test('single-theme CMS palettes emit one dark scope and keep semantic aliases editable',()=>{
 const edited = { darkCss: appearance.themes.darkCss.replace(/--color-primary\s*:[^;]+;/,'--color-primary: #336699;') };
 const css = themeOverridesCss(edited);
 assert.match(css,/^\[data-theme="seotool"\]\{color-scheme:dark;/);
 assert.match(css,/--color-primary:#336699;/);
 assert.match(css,/--color-focus:var\(--color-primary\);/);
 assert.doesNotMatch(css,/theme-controller|optimalisering|sunset/);
 const chrome = composeSiteChrome(header,footer,{...appearance,showThemeSwitch:true});
 assert.equal(chrome.headerOptions.showThemeSwitch,false);
});

test('SeoTool exports one theme field and shared typography with Geist selected',()=>{
 const themeHead=read('src/components/SiteChromeThemeHead.astro');
 assert.equal(appearance.typography.fontFamily,'geist');
 const cms=YAML.parse(read('.pages.yml'));
 const appearanceEditor=cms.content.find(x=>x.name==='globalUi').items.find(x=>x.name==='siteAppearance');
 const fields=appearanceEditor.fields.find(x=>x.name==='typography').fields;
 assert.deepEqual(fields.map(x=>x.name),['fontFamily','cssVariables']);
 assert.deepEqual(appearanceEditor.fields.find(x=>x.name==='themes').fields.map(x=>x.name),['darkCss']);
 assert.ok(!appearanceEditor.fields.some(x=>x.name==='showThemeSwitch'));
 for (const family of ['current','geist','instrument','figtree','montserrat','hanken-grotesk','outfit-figtree','system','serif','mono'])
  assert.ok(fields[0].options.values.some(option=>option.name===family),family);
 for (const family of ['geist','instrument-sans','figtree','montserrat','hanken-grotesk','outfit']) assert.ok(themeHead.includes('@fontsource-variable/'+family),family);
 const selection=typographySchema.parse({fontFamily:'serif'});
 assert.deepEqual(typographyVariables(selection),{
  '--font-sans':'Georgia, serif','--font-heading':'Georgia, serif','--font-body':'Georgia, serif'
 });
 const outfit=typographyVariables(typographySchema.parse({fontFamily:'outfit-figtree',cssVariables:'--text-6xl:3rem;'}));
 assert.equal(outfit['--font-heading'],"'Outfit Variable', sans-serif");
 assert.equal(outfit['--font-body'],"'Figtree Variable', sans-serif");
 assert.equal(outfit['--font-sans'],outfit['--font-body']);
 assert.equal(outfit['--text-6xl'],'3rem');
 assert.equal(typographyVariables(typographySchema.parse({scale:'compact'}))['--text-5xl'],'clamp(1.625rem, 4.1vw, 3rem)');
 assert.deepEqual(parseTypographyVariables(':root { --text-6xl: 3rem; }'),{'--text-6xl':'3rem'});
 for(const bad of [{fontFamily:'custom'},{cssVariables:'--text-6xl:3rem; body {display:none}'},
  {cssVariables:'@import "https://invalid.example/font.css";'},{cssVariables:'--font-heading:"External", sans-serif;'}])
  assert.equal(typographySchema.safeParse(bad).success,false,JSON.stringify(bad));
});

test('optional customer font overrides apply to the CMS theme without changing geometry',()=>{
 const chrome=composeSiteChrome(header,footer,{...appearance,typography:{fontFamily:'serif'}});
 const css=typographyOverridesCss(chrome.themes,chrome.typography);
 assert.match(css, /html\[data-theme="seotool"\]/);
 assert.match(css, /--font-heading:Georgia, serif;/);
 assert.match(css, /--font-body:Georgia, serif;/);
 assert.doesNotMatch(css,/--text-|--leading-|--tracking-|--color-|--radius-|--font-weight-|url\(/);
 assert.equal(typographyOverridesCss(chrome.themes),'');
});

test('Oslo type scale is loaded once and CSS layout comes from real source files',()=>{
 const global=read('src/styles/global.css');
 const shared=read('src/styles/shared.css');
 const typography=read('src/styles/typography.css');
 const hero=read('src/components/Hero.astro');
 const faq=read('src/components/Faq.astro');
 assert.match(global,/--text-6xl: clamp\(1\.75rem, 4\.5vw, 3\.25rem\)/);
 assert.match(global,/@import "\.\/shared\.css" layer\(composition\);/);
 assert.match(global,/@import "\.\/daisyui-overrides\.css";/);
 assert.ok(typography.includes('--type-display:'));
 assert.ok(shared.includes('.shell'));
 assert.ok(hero.includes("const Heading=demo?'h2':'h1'"));
 assert.match(faq,/class="collapse collapse-plus(?:\s|"\b)/);
 assert.doesNotMatch(global,/site-chrome\.css|page-list-foundation\.css|oslo-primitives\.css/);
});
