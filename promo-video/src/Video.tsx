import { Audio } from '@remotion/media';
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { TimingProvider } from './beatframe';
import { SceneList } from './SceneList';
import type { VideoProps } from './schema';
import { FONT_SANS } from './theme';

export const Video: React.FC<VideoProps> = (props) => (
  <TimingProvider src={props.timing}>
    <style>
      {`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`}
    </style>
    <AbsoluteFill
      style={{
        background: props.background,
        color: props.foreground,
        fontFamily: FONT_SANS,
      }}
    >
      {/* +1.5 dBFS peak audio normalized safely to 0.85 */}
      <Audio src={staticFile(props.audio)} volume={0.85} />
      <SceneList video={props} />
    </AbsoluteFill>
  </TimingProvider>
);
