import { zColor } from '@remotion/zod-types';
import { z } from 'zod';

export const SCENE_TYPES = [
  'atelierIntro',
  'hookMetrics',
  'visualizerDrop',
  'measureDrop',
  'studioNotebook',
  'atelierOutro',
  'title',
  'pulse',
  'drop',
  'lyrics',
  'outro',
] as const;

export const sceneSchema = z.object({
  type: z.enum(SCENE_TYPES),
  from: z.string().describe('Where it starts: a label like bar:1, hit:2, bar:9+1beat, or seconds'),
  to: z.string().optional().describe('Where it ends (default: where the next scene starts)'),
  text: z.string().optional(),
});

export const videoSchema = z.object({
  format: z.enum(['16:9', '9:16', '1:1']),
  title: z.string(),
  subtitle: z.string(),
  cta: z.string().describe('Outro CTA link or text'),
  audio: z.string().describe('File in public/'),
  timing: z.string().describe('timing.json in public/'),
  background: zColor(),
  foreground: zColor(),
  accent: zColor(),
  accent2: zColor(),
  tapeAmber: zColor(),
  debug: z.boolean().describe('Show the song clock overlay'),
  scenes: z.array(sceneSchema),
});

export type VideoProps = z.infer<typeof videoSchema>;
export type SceneEntry = z.infer<typeof sceneSchema>;
export type SceneProps = { scene: SceneEntry; video: VideoProps };
