import React from 'react';
import {UniversalCommercialStage} from '../../../engine/UniversalCommercialStage';
import brandData from '../brand.json';
import specData from '../spec.json';

const Scene: React.FC = () => (
  <UniversalCommercialStage
    jobId="claude-bright-001"
    archetype="developer_saas"
    brand={brandData as any}
    spec={specData as any}
  />
);

export default Scene;
