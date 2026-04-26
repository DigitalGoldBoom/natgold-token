import {
  AISC_BREAKDOWN_PCT,
  ALLOCATION,
  AISC_USD_PER_OZ,
  BIV_USD_PER_TOKEN,
  CO2_T_PER_OZ,
  CYANIDE_KG_PER_OZ,
  DIESEL_L_PER_OZ,
  DIGITAL_PSP,
  EXPLOSIVES_KG_PER_OZ,
  GRAMS_PER_TROY_OZ,
  RCC_DIGITAL,
  RCC_TRADITIONAL,
  SPOT_USD_PER_OZ,
  TOKEN_RATIOS,
  TRADITIONAL_PSP,
  TTFR_DIGITAL,
  TTFR_TRADITIONAL_CONCURRENT,
  TTFR_TRADITIONAL_US,
  WATER_L_PER_OZ,
} from './constants';
import type { AssetConfig, ScorecardResults } from './types';

/**
 * Pure function. Config in, structured results out.
 * No file I/O, no side effects — can be imported by CLI, browser, or server unchanged.
 */
export function runEngine(cfg: AssetConfig): ScorecardResults {
  // ---- Classification split ----
  const measuredOz = cfg.resource.total_oz * cfg.resource.classification_mix.measured_pct;
  const indicatedOz = cfg.resource.total_oz * cfg.resource.classification_mix.indicated_pct;
  const inferredOz = cfg.resource.total_oz * cfg.resource.classification_mix.inferred_pct;

  // ---- CapEx pro-rating (Decision 3 note in extraction-review) ----
  // For partial-resource subsets (e.g. NatBridge controls 46.3% of Cahuilla), the
  // forward-looking build-out CapEx and closure liability are scaled by that fraction.
  // Verification cost is NEVER scaled — it's historical / shared across the whole deposit.
  const capexScalingFactor = cfg.traditional_assumptions.capex_scaling_factor ?? 1.0;
  const scaledPreProductionCapex =
    cfg.traditional_assumptions.pre_production_capex_usd * capexScalingFactor;
  const scaledClosureRemediation =
    cfg.traditional_assumptions.closure_remediation_usd * capexScalingFactor;

  // ---- Scorecard 1: Process, Timeline & Risk ----
  // Traditional PRCAR = verification (drilling/testwork) + (scaled) build-out capex.
  // Verification is separated because real assets like Cahuilla have asset-specific
  // historical verification spend; the benchmark uses Schodde's industry avg.
  const prcarTraditional =
    cfg.traditional_assumptions.verification_cost_usd + scaledPreProductionCapex;
  const prcarDigital =
    cfg.digital_assumptions.asset_acquisition_cost_usd +
    cfg.digital_assumptions.legal_due_diligence_usd +
    cfg.digital_assumptions.application_fee_usd;

  // ---- Scorecard 2 traditional: ounces delivered ----
  const { inferred_uplift, r_to_r_conversion, processing_recovery } = cfg.traditional_assumptions;
  const postUpliftMIPool = measuredOz + (indicatedOz + inferredOz * inferred_uplift);
  const reservesOz = postUpliftMIPool * r_to_r_conversion;
  const ouncesSoldTraditional = reservesOz * processing_recovery;

  // ---- Scorecard 2 digital: tokens minted ----
  const tokensMinted =
    measuredOz * TOKEN_RATIOS.measured +
    indicatedOz * TOKEN_RATIOS.indicated +
    inferredOz * TOKEN_RATIOS.inferred;

  // ---- Scorecard 2: gross value ----
  const grossValueTraditional = ouncesSoldTraditional * SPOT_USD_PER_OZ;
  const grossValueDigital = tokensMinted * BIV_USD_PER_TOKEN;

  // ---- Scorecard 2: operating costs ----
  const aiscUsed = cfg.traditional_assumptions.asset_specific_aisc_per_oz ?? AISC_USD_PER_OZ;
  const opexTraditional = ouncesSoldTraditional * aiscUsed;

  // Digital allocation branches on submission pathway
  const pathway = cfg.digital_assumptions.submission_pathway;
  const base = ALLOCATION[pathway];
  const royaltyPct = cfg.digital_assumptions.royalty_rate_pct;
  const resourceOwnerNetPct = base.resource_owner_gross_pct - royaltyPct;

  const tokensResourceOwner = tokensMinted * resourceOwnerNetPct;
  const tokensNatgoldDigital = tokensMinted * base.natgold_digital_pct;
  const tokensIntegrity = tokensMinted * base.integrity_fund_pct;
  const tokensSocial = tokensMinted * base.social_giveback_pct;
  const tokensRoyalty = tokensMinted * royaltyPct;

  const dollarsResourceOwner = tokensResourceOwner * BIV_USD_PER_TOKEN;
  const dollarsNatgoldDigital = tokensNatgoldDigital * BIV_USD_PER_TOKEN;
  const dollarsIntegrity = tokensIntegrity * BIV_USD_PER_TOKEN;
  const dollarsSocial = tokensSocial * BIV_USD_PER_TOKEN;
  const dollarsRoyalty = tokensRoyalty * BIV_USD_PER_TOKEN;

  const opexDigitalPctOfMint = 1 - resourceOwnerNetPct;
  const opexDigitalTokenValue = tokensMinted * opexDigitalPctOfMint * BIV_USD_PER_TOKEN;
  const opexDigitalCash = cfg.digital_assumptions.application_fee_usd;

  // ---- Scorecard 2: net value (ROTH) ----
  // Closure liability uses the (potentially) pro-rated value so a partial-resource
  // subset doesn't carry the full deposit's closure bond.
  const closureValue = scaledClosureRemediation;
  const rothTraditional = grossValueTraditional - opexTraditional - closureValue;
  // Digital ROTH = resource owner's token share dollar value
  //   - application fee (cash, pre-revenue)
  //   - legal & due diligence (cash, pre-revenue)
  //   - deferred acquisition balance (paid from token proceeds at mint — AITC-equivalent)
  const rothDigital =
    dollarsResourceOwner -
    cfg.digital_assumptions.application_fee_usd -
    cfg.digital_assumptions.legal_due_diligence_usd -
    cfg.digital_assumptions.deferred_acquisition_usd;

  // ---- Scorecard 2: ROI ----
  const roiTraditionalOnCapex = rothTraditional / prcarTraditional;
  const roiTraditionalOnTotalCash =
    rothTraditional / (prcarTraditional + opexTraditional + closureValue);
  const roiDigital = rothDigital / prcarDigital;

  // ---- Probability-weighted ----
  const rapdvTraditional = rothTraditional * TRADITIONAL_PSP;
  const rapdvDigital = rothDigital * DIGITAL_PSP;

  const carppmTraditional = prcarTraditional / TRADITIONAL_PSP;

  // ---- AISC breakdown ($/oz) ----
  const aiscBreakdown = {
    extractionProcessingUsd: aiscUsed * AISC_BREAKDOWN_PCT.extraction_processing,
    corporateSustainingUsd: aiscUsed * AISC_BREAKDOWN_PCT.corporate_sustaining,
    royaltiesTaxesUsd: aiscUsed * AISC_BREAKDOWN_PCT.royalties_taxes,
    environmentalReclamationUsd: aiscUsed * AISC_BREAKDOWN_PCT.environmental_reclamation,
    totalUsd: aiscUsed,
  };

  // ---- AITC breakdown ($/NatGold Token components) ----
  const tokenizationFeeUsdPerToken = base.natgold_digital_pct * BIV_USD_PER_TOKEN;
  const integrityFundUsdPerToken = base.integrity_fund_pct * BIV_USD_PER_TOKEN;
  const socialGivebackUsdPerToken = base.social_giveback_pct * BIV_USD_PER_TOKEN;
  const royaltiesUsdPerToken = royaltyPct * BIV_USD_PER_TOKEN;
  const aitcBreakdown = {
    tokenizationFeeUsdPerToken,
    integrityFundUsdPerToken,
    socialGivebackUsdPerToken,
    royaltiesUsdPerToken,
    totalTokenComponentUsd:
      tokenizationFeeUsdPerToken +
      integrityFundUsdPerToken +
      socialGivebackUsdPerToken +
      royaltiesUsdPerToken,
    applicationFeeCashUsd: cfg.digital_assumptions.application_fee_usd,
  };

  // ---- Scorecard 3: environmental (8 metrics) ----
  // Derived from grade + strip (open-pit):
  const oreTPerOz = GRAMS_PER_TROY_OZ / cfg.resource.ore_grade_gpt;
  const rockTPerOz = oreTPerOz * (1 + cfg.resource.strip_ratio);
  const wasteRockTPerOz = rockTPerOz - oreTPerOz;
  // Mass balance: tailings ≈ ore processed (gold recovered is ~0.0004% of ore mass)
  const tailingsTPerOz = oreTPerOz;

  // Override-or-default (per-asset NI 43-101 override, else Ch 5 industry benchmark):
  const co2TPerOz = cfg.environmental_overrides.co2_t_per_oz ?? CO2_T_PER_OZ;
  const waterLPerOz = cfg.environmental_overrides.water_l_per_oz ?? WATER_L_PER_OZ;
  const dieselLPerOz = cfg.environmental_overrides.diesel_l_per_oz ?? DIESEL_L_PER_OZ;
  const explosivesKgPerOz =
    cfg.environmental_overrides.explosives_kg_per_oz ?? EXPLOSIVES_KG_PER_OZ;
  const cyanideKgPerOz = cfg.environmental_overrides.cyanide_kg_per_oz ?? CYANIDE_KG_PER_OZ;

  // Environmental scaling — two different bases per metric, hardwired to their physical source.
  //
  // BASIS A — Tonnes-of-rock (scale by contained oz in Reserves, reservesOz):
  //   Ore Processed, Waste Rock, Tailings, Explosives, Cyanide all scale with rock/ore physically
  //   moved and processed. These metrics are DERIVED from grade + strip + blasting/reagent rates,
  //   so the correct denominator is the contained gold in minable Reserves (post-R-to-R). Ounces
  //   that never get mined don't contribute to rock moved.
  //
  // BASIS B — Refined-oz-produced (scale by ouncesSoldTraditional):
  //   Water, Diesel, CO₂ are reported by industry sources (Skarn, S&P) per refined ounce sold.
  //   The denominator on those benchmarks is already refined gold, so total = per_oz × ounces_sold.
  const basisA_containedOz = reservesOz;          // = 564,000 at benchmark
  const basisB_refinedOz = ouncesSoldTraditional; // = 507,600 at benchmark

  // BASIS A — rock/ore-driven
  const totalOreProcessedT = oreTPerOz * basisA_containedOz;
  const totalWasteRockT = wasteRockTPerOz * basisA_containedOz;
  const totalRockMovedT = rockTPerOz * basisA_containedOz;
  const totalTailingsT = tailingsTPerOz * basisA_containedOz;
  const totalExplosivesKg = explosivesKgPerOz * basisA_containedOz;
  const totalCyanideKg = cyanideKgPerOz * basisA_containedOz;

  // BASIS B — refined-output-driven
  const totalWaterConsumedL = waterLPerOz * basisB_refinedOz;
  const totalDieselBurnedL = dieselLPerOz * basisB_refinedOz;
  const totalCo2EmittedT = co2TPerOz * basisB_refinedOz;

  // ---- Eligibility (Ch 11 / extraction-review Decision 5) ----
  // 100%-Inferred deposits are not accepted for tokenization. Tolerance ±0.001
  // for floating-point classification mixes that nominally sum to 1.0.
  const ELIGIBILITY_TOLERANCE = 0.001;
  const inferredPct = cfg.resource.classification_mix.inferred_pct;
  const isEligible = inferredPct < (1.0 - ELIGIBILITY_TOLERANCE);
  const eligibility = {
    isEligible,
    reason: isEligible
      ? undefined
      : '100% Inferred resource — not accepted for tokenization (Ch 11 eligibility rule)',
  };

  // ---- Low-grade flag (extraction-review Part 1) ----
  const LOW_GRADE_THRESHOLD = 0.10; // g/t
  const lowGradeFlag = {
    isLowGrade: cfg.resource.ore_grade_gpt < LOW_GRADE_THRESHOLD,
    threshold: LOW_GRADE_THRESHOLD,
    actual: cfg.resource.ore_grade_gpt,
  };

  // ---- Unverified env flags (extraction-review Decision 8) ----
  // A `null` override means "engine substituted the industry-average benchmark"
  // — those rows are flagged for primary-source verification before public release.
  const unverifiedMetrics = {
    water: cfg.environmental_overrides.water_l_per_oz === null,
    diesel: cfg.environmental_overrides.diesel_l_per_oz === null,
    cyanide: cfg.environmental_overrides.cyanide_kg_per_oz === null,
    explosives: cfg.environmental_overrides.explosives_kg_per_oz === null,
    co2: cfg.environmental_overrides.co2_t_per_oz === null,
  };

  return {
    bivUsd: BIV_USD_PER_TOKEN,
    aiscUsd: aiscUsed,
    spotUsd: SPOT_USD_PER_OZ,

    measuredOz,
    indicatedOz,
    inferredOz,

    ttfr: {
      traditionalConcurrent: TTFR_TRADITIONAL_CONCURRENT,
      traditionalUs: TTFR_TRADITIONAL_US,
      digital: TTFR_DIGITAL,
    },
    prcar: { traditional: prcarTraditional, digital: prcarDigital },
    psp: { traditional: TRADITIONAL_PSP, digital: DIGITAL_PSP },
    carppm: { traditional: carppmTraditional },
    rcc: { traditional: RCC_TRADITIONAL, digital: RCC_DIGITAL },

    postUpliftMIPool,
    reservesOz,
    ouncesSoldTraditional,
    grossValueTraditional,
    opexTraditional,
    closureValue,
    rothTraditional,
    roiTraditionalOnCapex,
    roiTraditionalOnTotalCash,

    tokensMinted,
    grossValueDigital,
    allocation: {
      pathway,
      resourceOwnerGrossPct: base.resource_owner_gross_pct,
      resourceOwnerNetPct,
      natgoldDigitalPct: base.natgold_digital_pct,
      integrityFundPct: base.integrity_fund_pct,
      socialGivebackPct: base.social_giveback_pct,
      jurisdictionalRoyaltyPct: royaltyPct,
      tokens: {
        resourceOwner: tokensResourceOwner,
        natgoldDigital: tokensNatgoldDigital,
        integrityFund: tokensIntegrity,
        socialGiveback: tokensSocial,
        jurisdictionalRoyalty: tokensRoyalty,
      },
      dollars: {
        resourceOwner: dollarsResourceOwner,
        natgoldDigital: dollarsNatgoldDigital,
        integrityFund: dollarsIntegrity,
        socialGiveback: dollarsSocial,
        jurisdictionalRoyalty: dollarsRoyalty,
      },
    },
    opexDigitalTokenValue,
    opexDigitalCash,
    rothDigital,
    roiDigital,

    rapdv: { traditional: rapdvTraditional, digital: rapdvDigital },

    aiscBreakdown,
    aitcBreakdown,

    oreTPerOz,
    wasteRockTPerOz,
    rockTPerOz,
    tailingsTPerOz,
    co2TPerOz,
    waterLPerOz,
    dieselLPerOz,
    explosivesKgPerOz,
    cyanideKgPerOz,

    totalOreProcessedT,
    totalWasteRockT,
    totalRockMovedT,
    totalTailingsT,
    totalCo2EmittedT,
    totalWaterConsumedL,
    totalDieselBurnedL,
    totalExplosivesKg,
    totalCyanideKg,

    eligibility,
    lowGradeFlag,
    unverifiedMetrics,
  };
}

// Formatting helpers used by components
export const fmt = {
  usd: (n: number, digits = 0): string =>
    `$${n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`,
  usdShort: (n: number): string => {
    const abs = Math.abs(n);
    if (abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (abs >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
    return `$${n.toFixed(0)}`;
  },
  num: (n: number, digits = 0): string =>
    n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }),
  pct: (n: number, digits = 1): string => `${(n * 100).toFixed(digits)}%`,
  mult: (n: number): string => `${n.toFixed(2)}×`,
};
