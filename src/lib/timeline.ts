import {z} from 'astro/zod';
import {surfaceSchema} from './surface.ts';
import {headingAlignSchema} from './heading-alignment.ts';
import { sectionWidthSchema } from './section-width.ts';
import {phosphorIconSchema} from './card-decoration.ts';

const text=z.string().trim().min(1).max(4000);
const optionalText=z.preprocess(v=>v==null||typeof v==='string'&&!v.trim()?undefined:v,text.optional());
export const timelineLayouts=['split','alternating','compact'] as const;
export const timelineMarkerClasses={
 default:'text-inherit',primary:'text-primary',secondary:'text-secondary',accent:'text-accent',
 neutral:'text-neutral',info:'text-info',success:'text-success',warning:'text-warning',error:'text-error',
} as const;
const markerColor=z.preprocess(v=>v==null||v===''?undefined:v,z.enum(Object.keys(timelineMarkerClasses) as [keyof typeof timelineMarkerClasses,...(keyof typeof timelineMarkerClasses)[]]).default('default'));
export const timelineSchema=z.object({
 layout:z.preprocess(v=>v==null||v===''?undefined:v,z.enum(timelineLayouts).default('split')),
 boxed:z.preprocess(v=>v==null?undefined:v,z.boolean().default(false)),
 items:z.array(z.object({label:text,title:text,body:optionalText,iconName:phosphorIconSchema,markerColor}).strict()).min(1).max(30),
}).strict();
export const timelineSectionSchema=z.object({
 _block:z.literal('timeline'),
 id:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).refine(id=>!['hero','service-hero','main','mobile-menu','site-menu','sjekk','sporsmal','priser','resultater','regneeksempel','skjema','website','email','message'].includes(id)&&!/^(?:calc-|scenario-|term-|package-home-|header-)/.test(id),'Reserved section anchor'),
 heading:text,eyebrow:optionalText,intro:optionalText,surface:surfaceSchema,headingAlign:headingAlignSchema,sectionWidth:sectionWidthSchema,
 visibility:z.preprocess(v=>v==null||v===''?undefined:v,z.literal('hidden').optional()),
 timeline:timelineSchema,
}).strict();
export type Timeline=z.infer<typeof timelineSchema>;
export type TimelineSection=z.infer<typeof timelineSectionSchema>;
