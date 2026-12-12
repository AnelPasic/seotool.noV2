import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {builderPageSchema,resolveSections} from '../src/page-builder.ts';
import {timelineSectionSchema} from '../src/lib/timeline.ts';
import demo from '../src/design-system/timeline.json' with {type:'json'};
const source=JSON.parse(readFileSync(new URL('../src/content/pages/tjeneste.json',import.meta.url),'utf8'));

test('all builder page families dispatch timelines in order and hide them without deleting content',()=>{
 for(const kind of ['home','service','article','utility','index']){
  const authored={...structuredClone(source),kind,slug:kind==='home'?'home':'timeline-fixture',sections:[structuredClone(demo),{...structuredClone(demo),id:'another-timeline'}]};
  const page=builderPageSchema.parse(authored),rendered=resolveSections(page,{},[page],[],{});
  assert.equal(rendered[0].type,'timeline');assert.equal(rendered[1].section.id,'another-timeline');assert.deepEqual(rendered[0].section.timeline,timelineSectionSchema.parse(demo).timeline);
  authored.sections[0].visibility='hidden';assert.equal(resolveSections(builderPageSchema.parse(authored),{},[],[],{})[0].section.id,'another-timeline');
  const duplicate=structuredClone(authored);duplicate.sections[0].visibility=undefined;duplicate.sections[1].id=demo.id;assert.equal(builderPageSchema.safeParse(duplicate).success,false);
  const malformed=structuredClone(authored);malformed.sections[0].timeline.items=[];assert.equal(builderPageSchema.safeParse(malformed).success,false);
 }
 const malformed={...source,sections:[{...demo,body:['Mixed model']}]};assert.equal(builderPageSchema.safeParse(malformed).success,false);
});
