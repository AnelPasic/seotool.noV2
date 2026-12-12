import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import YAML from 'yaml';
import {timelineSchema,timelineSectionSchema,timelineLayouts,timelineMarkerClasses} from '../src/lib/timeline.ts';
import demo from '../src/design-system/timeline.json' with {type:'json'};
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('timeline defaults and optional fields survive clear and reorder without date assumptions',()=>{
 const source=structuredClone(demo);source.timeline.layout='';source.timeline.boxed=null;
 Object.assign(source.timeline.items[0],{body:'',iconName:'',markerColor:''});
 const parsed=timelineSectionSchema.parse(source);assert.equal(parsed.timeline.layout,'split');assert.equal(parsed.timeline.boxed,false);
 assert.equal(parsed.timeline.items[0].iconName,undefined);assert.equal(parsed.timeline.items[0].body,undefined);assert.equal(parsed.timeline.items[0].markerColor,'default');
 for(const layout of timelineLayouts)assert.equal(timelineSchema.parse({...source.timeline,layout}).layout,layout);
 source.timeline.items.reverse();assert.equal(timelineSectionSchema.parse(source).timeline.items[0].label,source.timeline.items[0].label);
 assert.equal(timelineSchema.parse({items:[{label:'Løpende',title:'Én oppgave'}]}).items.length,1);
});

test('timeline rejects malformed structure, unsafe icon selectors and reserved anchors',()=>{
 for(const mutate of [
  s=>s.timeline.items=[],s=>s.timeline.items=Array(31).fill(s.timeline.items[0]),
  s=>s.timeline.layout='horizontal',s=>s.timeline.items[0].label='',s=>s.timeline.items[0].title='',
  s=>s.timeline.items[0].iconName='../unsafe',s=>s.timeline.items[0].markerColor='red-500',
  s=>s.id='main',s=>s.id='header-desktop-submenu-1',s=>s.timeline.items[0].html='<script></script>',
 ]){const source=structuredClone(demo);mutate(source);assert.equal(timelineSectionSchema.safeParse(source).success,false);}
});

test('CMS projection saves and reopens every timeline field with native section placement choices',()=>{
 const cms=YAML.parse(read('../.pages.yml')),field=cms.components.timelineSection;
 const payload=field.fields.find(f=>f.name==='timeline'),items=payload.fields.find(f=>f.name==='items');
 assert.deepEqual(payload.fields.find(f=>f.name==='layout').options.values.map(v=>v.name),[...timelineLayouts]);
 assert.deepEqual(items.fields.find(f=>f.name==='markerColor').options.values,Object.keys(timelineMarkerClasses));
 assert.equal(items.fields.find(f=>f.name==='iconName').component,'cardIconName');
 assert.equal(items.fields.find(f=>f.name==='body').component,'editorialMarkdown');
 assert.equal(cms.components.dataComparisonSection.fields.some(f=>f.name==='timeline'),false);
 const authored=structuredClone(demo);authored.surface='secondary';authored.headingAlign='center';authored.visibility='hidden';authored.timeline.layout='alternating';authored.timeline.boxed=true;
 Object.assign(authored.timeline.items[0],{label:'Uke 1: æ, ø og å',title:'Lesbar overskrift',body:'**Første oppgave.**\n\nEn forklaring.',iconName:'chart-line',markerColor:'info'});
 const project=(fields,value)=>Object.fromEntries(fields.filter(f=>value[f.name]!==undefined).map(f=>[f.name,f.fields?(Array.isArray(value[f.name])?value[f.name].map(v=>project(f.fields,v)):project(f.fields,value[f.name])):value[f.name]]));
 const directory=mkdtempSync(join(tmpdir(),'timeline-cms-')),file=join(directory,'section.json');
 try{writeFileSync(file,JSON.stringify({_block:'timeline',...project(field.fields,authored)}));assert.deepEqual(timelineSectionSchema.parse(JSON.parse(readFileSync(file,'utf8'))),timelineSectionSchema.parse(authored));}finally{unlinkSync(file);rmdirSync(directory);}
 let lists=0;const visited=new Set();
 const visit=value=>{if(!value||typeof value!=='object'||visited.has(value))return;visited.add(value);
  if(value.blockKey==='_block'&&value.blocks?.some(b=>b.name==='dataComparison')){assert.equal(value.blocks.find(b=>b.name==='timeline')?.component,'timelineSection');lists++;}
  Object.values(value).forEach(child=>Array.isArray(child)?child.forEach(visit):visit(child));
 };visit(cms);assert.ok(lists>0);
});
