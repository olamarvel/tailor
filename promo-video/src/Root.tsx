import React from 'react';
import { CalculateMetadataFunction, Composition, staticFile } from 'remotion';
import { FORMATS, type Timing } from './beatframe';
import { videoSchema, type VideoProps } from './schema';
import { Video } from './Video';

export const FPS = 60;

const calculateMetadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const res = await fetch(staticFile(props.timing));
  if (!res.ok) throw new Error(`public/${props.timing} not found. Run the Beatframe analyzer first.`);
  const timing: Timing = await res.json();
  return {
    durationInFrames: Math.max(1, Math.ceil(timing.duration * FPS)),
    ...FORMATS[props.format],
  };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    schema={videoSchema}
    calculateMetadata={calculateMetadata}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={FPS * 31}
    defaultProps={{
      format: '16:9',
      title: 'StitchGuide',
      subtitle: 'Bespoke Tailoring Measurement Guide & Digital Notebook',
      cta: 'stitchesInLab.vercel.app',
      audio: 'song.mp3',
      timing: 'timing.json',
      background: '#FAF8F5',
      foreground: '#1C1917',
      accent: '#C25E3E',
      accent2: '#0F766E',
      tapeAmber: '#FACC15',
      debug: false,
      scenes: [
        { type: 'atelierIntro', from: 'start' },
        { type: 'hookMetrics', from: 'bar:1' },
        { type: 'visualizerDrop', from: 'hit:1' },
        { type: 'measureDrop', from: 'hit:2' },
        { type: 'studioNotebook', from: 'bar:12+1beat' },
        { type: 'atelierOutro', from: 'hit:3' },
      ],
    }}
  />
);
