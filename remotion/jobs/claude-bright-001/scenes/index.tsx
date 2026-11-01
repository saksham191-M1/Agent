import React from 'react';
import {UniversalCommercialStage} from '../../../engine/UniversalCommercialStage';
import brandData from '../brand.json';
import specData from '../spec.json';
import storyboardData from '../storyboard.json';

const Scene: React.FC = () => (
  <UniversalCommercialStage
    jobId="claude-bright-001"
    archetype="universal_brand_hero"
    brand={brandData as any}
    spec={specData as any}
    storyboard={storyboardData as any}
  />
);

export default Scene;
