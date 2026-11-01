import React from 'react';
import {UniversalCommercialStage} from '../../../engine/UniversalCommercialStage';
import brandData from '../brand.json';
import specData from '../spec.json';
import storyboardData from '../storyboard.json';

const Scene: React.FC = () => (
  <UniversalCommercialStage
    jobId="spotify-ad-001"
    archetype="audio_music"
    brand={brandData as any}
    spec={specData as any}
    storyboard={storyboardData as any}
  />
);

export default Scene;
