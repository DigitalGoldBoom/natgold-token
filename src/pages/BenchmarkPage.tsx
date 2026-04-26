import { runEngine } from '../core/engine';
import { AssetHeader } from '../components/AssetHeader';
import { BenchmarkAnchor } from '../components/BenchmarkAnchor';
import { Scorecard1 } from '../components/Scorecard1';
import { Scorecard2 } from '../components/Scorecard2';
import { Scorecard2Traditional } from '../components/Scorecard2Traditional';
import { Scorecard3 } from '../components/Scorecard3';
import { StakeholderAlignment } from '../components/StakeholderAlignment';
import cfg from '../inputs/ch-5-benchmark.json';
import type { AssetConfig } from '../core/types';

export default function BenchmarkPage() {
  const config = cfg as AssetConfig;
  const results = runEngine(config);
  const isEligible = results.eligibility.isEligible;
  return (
    <div className="sc-page">
      <AssetHeader cfg={config} />
      <BenchmarkAnchor />
      <Scorecard1 cfg={config} r={results} />
      {isEligible ? (
        <Scorecard2 cfg={config} r={results} />
      ) : (
        <Scorecard2Traditional cfg={config} r={results} />
      )}
      {isEligible && <StakeholderAlignment cfg={config} r={results} />}
      <Scorecard3 cfg={config} r={results} />
    </div>
  );
}
