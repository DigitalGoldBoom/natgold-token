// Locked reference constants — source of truth for every calculation.
// Mirrors knowledge/natgold/locked-reference-data.md.
// When the live-stats dashboard ships, SPOT / AISC / BIV flip from constants to live feeds.

export const LOCKED_REFERENCE_DATE = '2026-02-26';

// Market reference — NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close
export const SPOT_USD_PER_OZ = 5194;
export const AISC_USD_PER_OZ = 1676;
export const BIV_USD_PER_TOKEN = SPOT_USD_PER_OZ - AISC_USD_PER_OZ; // 3518

// Troy ounce in grams
export const GRAMS_PER_TROY_OZ = 31.1035;

// NatGold classification conversion ratios (Ch 11, locked)
export const TOKEN_RATIOS = {
  measured: 0.8,
  indicated: 0.4,
  inferred: 0.2,
} as const;

// Token allocation model (Ch 13 / NatGold Lite Paper)
export const ALLOCATION = {
  external: {
    resource_owner_gross_pct: 0.73,
    natgold_digital_pct: 0.2,
    integrity_fund_pct: 0.05,
    social_giveback_pct: 0.02,
  },
  direct_acquisition: {
    resource_owner_gross_pct: 0.93,
    natgold_digital_pct: 0, // collapsed into resource_owner_gross_pct
    integrity_fund_pct: 0.05,
    social_giveback_pct: 0.02,
  },
} as const;

// Pipeline Survival Probability — POST-VERIFICATION (apples-to-apples vs digital).
// Both models start at advanced exploration / verified asset. The shared greenfield
// filter (~1-in-200, [8]) applies before the pivot and cancels out of the comparison.
// What remains is the post-discovery survival rate (<60%, Schodde/MinEx [9]).
export const TRADITIONAL_PSP = 0.6; // 60% post-verification; less-than-60% per Ch 5 prose
export const DIGITAL_PSP = 1.0;

// Industry end-to-end attrition context (informational only — NOT the comparison value)
export const GREENFIELD_TO_DISCOVERY_RATE = 0.005; // 1 in 200, [8]
export const GREENFIELD_TO_PRODUCTION_RATE = GREENFIELD_TO_DISCOVERY_RATE * TRADITIONAL_PSP; // ~0.3%

// Timelines (years)
export const TTFR_TRADITIONAL_CONCURRENT = 23;
export const TTFR_TRADITIONAL_US = 29;
export const TTFR_DIGITAL = 0.5;

// Risk category counts
export const RCC_TRADITIONAL = 8;
export const RCC_DIGITAL = 3;

// Environmental benchmarks (per refined oz, industry-average open-pit, traditional)
// All per-oz values are for the Ch 5 benchmark; per-asset configs can override.
export const CO2_T_PER_OZ = 0.85;           // [7] S&P Global Commodity Insights, Dec 2024
export const WATER_L_PER_OZ = 21000;        // [20] Skarn Associates Gold Water Benchmarking (2023)
export const DIESEL_L_PER_OZ = 95;          // [20] S&P Global 2024 gold-mine cost curve
export const EXPLOSIVES_KG_PER_OZ = 13;     // [20] low-end 0.12 kg ANFO/t × ~110 t blasted/oz
export const CYANIDE_KG_PER_OZ = 9;         // [20] SME Handbook 3e midpoint 0.35 kg NaCN/t × ~24 t ore/oz

// AISC breakdown — Ch 5 Fig 5.5; percentages of $1,676/oz AISC
// Source: WGC Guidance Note on Non-GAAP Metrics [19]; Tomlinson Gold Focus Oct 2024 for royalty share
export const AISC_BREAKDOWN_PCT = {
  extraction_processing: 0.69,
  corporate_sustaining: 0.24,
  royalties_taxes: 0.06,
  environmental_reclamation: 0.01,
} as const;

// UI color tokens (match book print styling)
export const DGB_COLORS = {
  highlight: '#FFF3B0',
  ink: '#111111',
  rule: '#D9D9D9',
  source: '#666666',
} as const;
