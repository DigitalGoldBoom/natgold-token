import { runEngine } from '../core/engine';
import { AssetHeader } from '../components/AssetHeader';
import { CahuillaAnchor } from '../components/CahuillaAnchor';
import { CahuillaTimeline } from '../components/CahuillaTimeline';
import { Scorecard2 } from '../components/Scorecard2';
import { OperationalRisk } from '../components/OperationalRisk';
import { Scorecard3 } from '../components/Scorecard3';
import cfg from '../inputs/cahuilla.json';
import type { AssetConfig } from '../core/types';

export default function CahuillaPage() {
  const config = cfg as AssetConfig;
  const results = runEngine(config);
  return (
    <div className="sc-page">
      <AssetHeader cfg={config} />
      <CahuillaAnchor cfg={config} />
      <CahuillaTimeline />
      <Scorecard2 cfg={config} r={results} />
      <OperationalRisk cfg={config} />
      <Scorecard3 cfg={config} r={results} />
    </div>
  );
}
