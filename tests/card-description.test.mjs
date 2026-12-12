import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import YAML from 'yaml';
import {cardDescriptionDisplaySchema} from '../src/lib/card-description.ts';
import {sectionSchema,sharedContentSchema} from '../src/page-builder.ts';
const cms=YAML.parse(readFileSync('.pages.yml','utf8'));

test('card description display is bounded and empty/legacy choices keep normal rendering',()=>{
 for(const value of [undefined,null,'','  '])assert.equal(cardDescriptionDisplaySchema.parse(value),undefined);
 for(const value of ['default','plus','arrow','hover'])assert.equal(cardDescriptionDisplaySchema.parse(value),value);
 for(const value of ['open','collapse-plus','plus hidden',false])assert.equal(cardDescriptionDisplaySchema.safeParse(value).success,false);
});

test('local/global CMS card display choices survive schema projection and serialization',()=>{
 for(const group of ['globalMarkdownItems','richItems'])assert.equal(cms.components[group].fields.find(f=>f.name==='descriptionDisplay').component,'cardDescriptionDisplay');
 assert.deepEqual(cms.components.cardDescriptionDisplay.options.values.map(x=>x.label),['Default','Collapsed +','Collapsed Arrow','Collapsed hover']);
 const base={_block:'content',id:'qa-description',heading:'Fiktiv overskrift',items:[{title:'Fiktivt kort',text:'**Fiktiv** beskrivelse'}]};
 for(const descriptionDisplay of ['default','plus','arrow','hover']){
  const raw=JSON.parse(JSON.stringify({...base,items:[{...base.items[0],descriptionDisplay}]}));
  const local=sectionSchema.parse(raw),shared=sharedContentSchema.parse({...raw,uid:'123e4567-e89b-42d3-a456-426614174000',name:'Fiktiv seksjon'});
  assert.equal(local.items[0].descriptionDisplay,descriptionDisplay);assert.equal(shared.items[0].descriptionDisplay,descriptionDisplay);assert.equal(shared.items[0].text,raw.items[0].text);
 }
});
﻿
test('local and global cards accept an omitted description and retain their link and icon', () => {
 for(const group of ['globalMarkdownItems','richItems']){
  const field=cms.components[group].fields.find(field=>field.name==='text');
  assert.notEqual(field.required,true);
 }
 const card={title:'Example card',iconName:'target',href:'/kontakt/',label:'Read more',descriptionDisplay:'arrow'};
 const raw={_block:'content',id:'qa-description',heading:'Example section',items:[card]};
 const shared={...raw,uid:'123e4567-e89b-42d3-a456-426614174000',name:'Example section'};
 for(const record of [sectionSchema.parse(raw),sharedContentSchema.parse(shared)]){
  const [item]=record.items;
  assert.equal(item.text,'');
  assert.equal(item.iconName,card.iconName);
  assert.equal(item.href,card.href);
 }
});
