import { runEngine } from '../core/engine';
import { AssetHeader } from '../components/AssetHeader';
import { CahuillaAnchor } from '../components/CahuillaAnchor';
import { CahuillaTimeline } from '../components/CahuillaTimeline';
import { Scorecard1 } from '../components/Scorecard1';
import { Scorecard2 } from '../components/Scorecard2';
import { Scorecard2Traditional } from '../components/Scorecard2Traditional';
import { OperationalRisk } from '../components/OperationalRisk';
import { Scorecard3 } from '../components/Scorecard3';
import { StakeholderAlignment } from '../components/StakeholderAlignment';
import cfg from '../inputs/cahuilla.json';
import type { AssetConfig } from '../core/types';

export default function CahuillaPage() {
  const config = cfg as AssetConfig;
  const results = runEngine(config);
  const isEligible = results.eligibility.isEligible;
  return (
    <div className="sc-page">
      <AssetHeader cfg={config} />
      <CahuillaAnchor cfg={config} />
      <CahuillaTimeline />
      <Scorecard1 cfg={config} r={results} />
      {isEligible ? (
        <Scorecard2 cfg={config} r={results} />
      ) : (
        <Scorecard2Traditional cfg={config} r={results} />
      )}
      {isEligible && <StakeholderAlignment cfg={config} r={results} />}
      <OperationalRisk cfg={config} />
      <Scorecard3 cfg={config} r={results} />
    </div>
  );
}
