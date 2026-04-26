// Blank-deposit factory. Every field is a deliberate choice — no Ch 5 pre-fill.
// Numeric fields default to 0; optional fields default to null.
import type { StoredDeposit } from './deposits-store';

/** Returns a fresh deposit with id="" and timestamps="" — the form layer fills these on save. */
export function emptyDeposit(): StoredDeposit {
  return {
    id: '',
    latitude: 0,
    longitude: 0,
    pipeline_status: 'submitted',
    created_at: '',
    updated_at: '',
    meta: {
      name: '',
      resource_owner_entity: '',
      jurisdiction: '',
      reporting_code: 'NI-43-101',
      chapter_reference: '',
      notes: '',
      capex_scaling_note: '',
    },
    resource: {
      total_oz: 0,
      classification_mix: {
        measured_pct: 0,
        indicated_pct: 0,
        inferred_pct: 0,
      },
      ore_grade_gpt: 0,
      strip_ratio: 0,
      mine_type: 'open-pit',
    },
    traditional_assumptions: {
      processing_recovery: 0,
      inferred_uplift: 0,
      r_to_r_conversion: 0,
      verification_cost_usd: 0,
      pre_production_capex_usd: 0,
      closure_remediation_usd: 0,
      capex_scaling_factor: null,
      asset_specific_aisc_per_oz: null,
    },
    digital_assumptions: {
      submission_pathway: 'external',
      asset_acquisition_cost_usd: 0,
      legal_due_diligence_usd: 0,
      application_fee_usd: 0,
      deferred_acquisition_usd: 0,
      royalty_rate_pct: 0,
    },
    environmental_overrides: {
      water_l_per_oz: null,
      diesel_l_per_oz: null,
      explosives_kg_per_oz: null,
      cyanide_kg_per_oz: null,
      co2_t_per_oz: null,
    },
  };
}
