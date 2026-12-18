import type React from 'react';
import type { SceneProps, SCENE_TYPES } from '../schema';
import { AtelierIntroScene } from './AtelierIntroScene';
import { AtelierOutroScene } from './AtelierOutroScene';
import { DropScene } from './DropScene';
import { HookMetricsScene } from './HookMetricsScene';
import { LyricsScene } from './LyricsScene';
import { MeasureDropScene } from './MeasureDropScene';
import { OutroScene } from './OutroScene';
import { PulseScene } from './PulseScene';
import { StudioNotebookScene } from './StudioNotebookScene';
import { TitleScene } from './TitleScene';
import { VisualizerDropScene } from './VisualizerDropScene';

export const SCENES: Record<(typeof SCENE_TYPES)[number], React.FC<SceneProps>> = {
  atelierIntro: AtelierIntroScene,
  hookMetrics: HookMetricsScene,
  visualizerDrop: VisualizerDropScene,
  measureDrop: MeasureDropScene,
  studioNotebook: StudioNotebookScene,
  atelierOutro: AtelierOutroScene,
  title: TitleScene,
  pulse: PulseScene,
  drop: DropScene,
  lyrics: LyricsScene,
  outro: OutroScene,
};
