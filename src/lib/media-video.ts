import { z } from 'astro/zod';
import { realpathSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess(value => value == null || value === '' ? undefined : value, schema.optional());
const mediaPath = /^\/videos\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:mp4|webm)$/i;
const captionsPath = /^\/videos\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.vtt$/i;
const posterPath = /^\/images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif|svg)$/i;

export const videoSchema = z.object({
  src: z.string().regex(mediaPath),
  title: z.string().trim().min(1),
  poster: blank(z.string().regex(posterPath)),
  captions: blank(z.string().regex(captionsPath)),
  transcript: blank(z.string().trim().min(1)),
}).strict();
export type MediaVideo = z.output<typeof videoSchema>;

export const cardVideoSchema = blank(z.union([videoSchema, z.array(videoSchema).max(1)]))
  .transform(value => Array.isArray(value) ? value[0] : value).optional();

export function heroVisualWithVideo<T extends z.ZodType>(image: T) {
  return z.discriminatedUnion('kind', [
    z.object({kind: z.literal('none'), image: image.optional(), video: videoSchema.optional()}).strict(),
    z.object({kind: z.literal('image'), image, video: videoSchema.optional()}).strict(),
    z.object({kind: z.literal('video'), video: videoSchema, image: image.optional()}).strict(),
  ]);
}

function localAsset(src: string, directory: 'images' | 'videos', publicDirectory: string): boolean {
  try {
    const root = realpathSync(resolve(publicDirectory, directory));
    const file = realpathSync(resolve(publicDirectory, src.slice(1)));
    if (!file.startsWith(root + sep)) return false;
    const stat = statSync(file);
    return stat.isFile() && stat.size > 0;
  } catch { return false; }
}

export function resolveVideo(input: MediaVideo | undefined, publicDirectory = 'public'): MediaVideo | undefined {
  if (!input || !localAsset(input.src, 'videos', publicDirectory)) return undefined;
  return {
    ...input,
    poster: input.poster && localAsset(input.poster, 'images', publicDirectory) ? input.poster : undefined,
    captions: input.captions && localAsset(input.captions, 'videos', publicDirectory) ? input.captions : undefined,
  };
}
