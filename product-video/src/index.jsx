import React from 'react';
import { AbsoluteFill, Composition, Sequence, registerRoot, staticFile } from 'remotion';
import { Audio } from '@remotion/media';
import { FPS, S, TOTAL } from './timeline';
import { Because, CodeScene, Hush, LogoDrop, Plan, Q1, Q2, Q3, Solved } from './scenes1';
import { BuildScene, DesignScene, End, InterviewScene, Numbers, TestScene, Wall } from './scenes2';

const SCENES = [
  ['solved', Solved, S.offers[1]], ['because', Because], ['q1', Q1], ['q2', Q2], ['q3', Q3], ['hush', Hush], ['logo', LogoDrop], ['plan', Plan],
  ['code', CodeScene], ['design', DesignScene], ['build', BuildScene], ['test', TestScene], ['interview', InterviewScene], ['wall', Wall], ['numbers', Numbers], ['end', End]
];
const ProductVideo = ({ sound }) => (
  <AbsoluteFill style={{ background: '#14181E' }}>
    {SCENES.map(([name, Scene, end]) => (
      <Sequence key={name} name={name} from={S[name][0]} durationInFrames={(end ?? S[name][1]) - S[name][0]}><Scene /></Sequence>
    ))}
    {sound && <Audio src={staticFile('soundtrack.mp3')} />}
  </AbsoluteFill>
);
registerRoot(() => <Composition id="ProductVideo" component={ProductVideo} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} defaultProps={{ sound: true }} />);
