// Deposit form validation. Returns errors (block save) AND warnings (allow save).
// Empty errors map === valid. Warnings render in the form callout but don't gate save.
import type { StoredDeposit } from './deposits-store';

export const CLASSIFICATION_TOLERANCE = 0.001;
const ELIGIBILITY_TOLERANCE = 0.001;
const LOW_GRADE_THRESHOLD = 0.10; // g/t

export type ValidationResult = {
  errors: Record<string, string>;
  warnings: Record<string, string>;
};

export function validateDeposit(d: StoredDeposit): ValidationResult {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  // ---- Project metadata ----
  if (!d.meta.name.trim()) errors['meta.name'] = 'Required.';
  if (!d.meta.resource_owner_entity.trim())
    errors['meta.resource_owner_entity'] = 'Required.';
  if (!d.meta.jurisdiction.trim()) errors['meta.jurisdiction'] = 'Required.';
  if (!d.meta.reporting_code) errors['meta.reporting_code'] = 'Required.';

  // ---- Location & pipeline ----
  if (!Number.isFinite(d.latitude) || d.latitude < -90 || d.latitude > 90) {
    errors['latitude'] = 'Latitude must be between -90 and 90.';
  }
  if (!Number.isFinite(d.longitude) || d.longitude < -180 || d.longitude > 180) {
    errors['longitude'] = 'Longitude must be between -180 and 180.';
  }
  if (!d.pipeline_status) errors['pipeline_status'] = 'Required.';

  // ---- Resource (geological) ----
  if (!(d.resource.total_oz > 0)) errors['resource.total_oz'] = 'Must be greater than 0.';
  if (!(d.resource.ore_grade_gpt > 0))
    errors['resource.ore_grade_gpt'] = 'Must be greater than 0.';
  if (!(d.resource.strip_ratio >= 0))
    errors['resource.strip_ratio'] = 'Must be 0 or greater.';
  if (!d.resource.mine_type) errors['resource.mine_type'] = 'Required.';

  const m = d.resource.classification_mix;
  const inRange = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1;
  if (!inRange(m.measured_pct))
    errors['resource.classification_mix.measured_pct'] = 'Must be between 0 and 1.';
  if (!inRange(m.indicated_pct))
    errors['resource.classification_mix.indicated_pct'] = 'Must be between 0 and 1.';
  if (!inRange(m.inferred_pct))
    errors['resource.classification_mix.inferred_pct'] = 'Must be between 0 and 1.';

  const sum = (m.measured_pct || 0) + (m.indicated_pct || 0) + (m.inferred_pct || 0);
  if (Math.abs(sum - 1) > CLASSIFICATION_TOLERANCE) {
    errors['resource.classification_mix'] = `Classification mix must sum to 1.000 (currently ${sum.toFixed(3)}).`;
  }

  // ---- Traditional assumptions (extraction-review Part 6 / 7 guards) ----
  const t = d.traditional_assumptions;
  const inUnit = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1;
  if (!inUnit(t.processing_recovery))
    errors['traditional_assumptions.processing_recovery'] =
      'Processing recovery must be between 0 and 1.';
  if (!inUnit(t.inferred_uplift))
    errors['traditional_assumptions.inferred_uplift'] =
      'Inferred uplift must be between 0 and 1.';
  if (!inUnit(t.r_to_r_conversion))
    errors['traditional_assumptions.r_to_r_conversion'] =
      'R-to-R conversion must be between 0 and 1.';
  if (!Number.isFinite(t.verification_cost_usd) || t.verification_cost_usd < 0)
    errors['traditional_assumptions.verification_cost_usd'] = 'Must be 0 or greater.';
  if (!(t.pre_production_capex_usd > 0))
    errors['traditional_assumptions.pre_production_capex_usd'] = 'Must be greater than 0.';
  if (!Number.isFinite(t.closure_remediation_usd) || t.closure_remediation_usd < 0)
    errors['traditional_assumptions.closure_remediation_usd'] = 'Must be 0 or greater.';
  if (
    t.asset_specific_aisc_per_oz !== null &&
    t.asset_specific_aisc_per_oz !== undefined &&
    !(t.asset_specific_aisc_per_oz > 0)
  ) {
    errors['traditional_assumptions.asset_specific_aisc_per_oz'] =
      'If set, asset-specific AISC must be greater than 0.';
  }

  // ---- Digital assumptions ----
  if (
    d.digital_assumptions.submission_pathway !== 'external' &&
    d.digital_assumptions.submission_pathway !== 'direct_acquisition'
  ) {
    errors['digital_assumptions.submission_pathway'] = 'Required.';
  }
  if (
    !Number.isFinite(d.digital_assumptions.royalty_rate_pct) ||
    d.digital_assumptions.royalty_rate_pct < 0 ||
    d.digital_assumptions.royalty_rate_pct > 1
  ) {
    errors['digital_assumptions.royalty_rate_pct'] =
      'Royalty rate must be between 0 and 1 (e.g. 0.06 for 6%).';
  }
  const da = d.digital_assumptions;
  const nonNeg = (n: number) => Number.isFinite(n) && n >= 0;
  if (!nonNeg(da.asset_acquisition_cost_usd))
    errors['digital_assumptions.asset_acquisition_cost_usd'] = 'Must be 0 or greater.';
  if (!nonNeg(da.legal_due_diligence_usd))
    errors['digital_assumptions.legal_due_diligence_usd'] = 'Must be 0 or greater.';
  if (!nonNeg(da.application_fee_usd))
    errors['digital_assumptions.application_fee_usd'] = 'Must be 0 or greater.';
  if (!nonNeg(da.deferred_acquisition_usd))
    errors['digital_assumptions.deferred_acquisition_usd'] = 'Must be 0 or greater.';

  // ---- Environmental overrides: positive when set ----
  const env = d.environmental_overrides;
  const envCheck = (key: keyof typeof env, label: string) => {
    const v = env[key];
    if (v !== null && v !== undefined && !(v > 0)) {
      errors[`environmental_overrides.${key}`] =
        `${label} must be greater than 0 when set (leave blank to use industry default).`;
    }
  };
  envCheck('water_l_per_oz', 'Water (L/oz)');
  envCheck('diesel_l_per_oz', 'Diesel (L/oz)');
  envCheck('cyanide_kg_per_oz', 'Cyanide (kg/oz)');
  envCheck('explosives_kg_per_oz', 'Explosives (kg/oz)');
  envCheck('co2_t_per_oz', 'CO₂ (t/oz)');

  // ---- WARNINGS (allow save, surface to user) ----
  if (
    Number.isFinite(m.inferred_pct) &&
    m.inferred_pct >= (1.0 - ELIGIBILITY_TOLERANCE)
  ) {
    warnings['resource.classification_mix.inferred_pct'] =
      '100% Inferred resource — deposit will save but the digital scorecards will be flagged ineligible for tokenization. Traditional counterfactual still renders.';
  }
  if (
    Number.isFinite(d.resource.ore_grade_gpt) &&
    d.resource.ore_grade_gpt > 0 &&
    d.resource.ore_grade_gpt < LOW_GRADE_THRESHOLD
  ) {
    warnings['resource.ore_grade_gpt'] =
      `Below 0.10 g/t cutoff — deposit will save with a low-grade flag for verification.`;
  }

  return { errors, warnings };
}
