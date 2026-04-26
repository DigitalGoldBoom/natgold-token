// Input shape: what the author fills in per asset (or per benchmark run).
export type SubmissionPathway = 'external' | 'direct_acquisition';
export type MineType = 'open-pit' | 'underground';
export type ReportingCode = 'NI-43-101' | 'JORC' | 'S-K-1300';

export interface AssetConfig {
  meta: {
    name: string;
    resource_owner_entity: string;
    jurisdiction: string;
    reporting_code: ReportingCode;
    chapter_reference: string; // e.g. "Ch 5" or "Ch 19"
    notes?: string;
    /**
     * Optional explanatory callout rendered under Step 1 CapEx in Scorecard 2.
     * Used for assets where the traditional CapEx has been pro-rated to a subset
     * of the full deposit (e.g. Cahuilla, where NatBridge controls 46.3% of the
     * 1.336 Moz resource). Benchmark and whole-deposit configs leave this null.
     */
    capex_scaling_note?: string;
  };

  resource: {
    total_oz: number;
    classification_mix: {
      measured_pct: number;
      indicated_pct: number;
      inferred_pct: number;
    };
    ore_grade_gpt: number;
    strip_ratio: number;
    mine_type: MineType;
  };

  traditional_assumptions: {
    processing_recovery: number;
    inferred_uplift: number;
    r_to_r_conversion: number;
    /**
     * Geological verification cost — the spend required (or historically spent) to take
     * the deposit from greenfield to NI 43-101 / JORC / S-K 1300 verified Resource status.
     * Separate from build-out capex. For Ch 5 benchmark this is Schodde's $51/oz industry
     * average × total resource oz. For real assets (e.g. Cahuilla) this is the actual
     * historical spend by prior operators.
     */
    verification_cost_usd: number;
    /**
     * Build-out capex only — feasibility, permitting, environmental, mine construction,
     * infrastructure, social license. Does NOT include verification; engine adds them.
     */
    pre_production_capex_usd: number;
    closure_remediation_usd: number;
    asset_specific_aisc_per_oz: number | null;
    /**
     * Optional pro-rating factor for forward-looking traditional CapEx and closure
     * (e.g. 0.463 for the NatBridge 46.3% subset of the Cahuilla deposit).
     * When non-null, the engine multiplies BOTH `pre_production_capex_usd` AND
     * `closure_remediation_usd` by this factor before flowing them into downstream
     * traditional calcs. `verification_cost_usd` is NEVER scaled (verification is a
     * shared historical cost across the whole deposit; see extraction-review Decision 3).
     * Null = no scaling (factor = 1.0). Default null on every config except partial-resource subsets.
     */
    capex_scaling_factor: number | null;
  };

  digital_assumptions: {
    submission_pathway: SubmissionPathway;
    asset_acquisition_cost_usd: number;
    /**
     * Pre-tokenization legal + due diligence spend the resource owner carries in cash.
     * Covers title transfer, NI 43-101 parcel re-authoring, qualification paperwork, and
     * legal review by outside counsel. ~$50K per parcel is a typical order-of-magnitude
     * anchor for NI 43-101 updates tied to mineral rights transfers.
     */
    legal_due_diligence_usd: number;
    application_fee_usd: number;
    /**
     * Deferred acquisition balance paid from token proceeds at the tokenization event.
     * Structurally equivalent to AITC for this specific deal — same timing (paid at mint
     * from the resource owner's allocation), same mechanism (reduces net proceeds) — but
     * deal-specific rather than platform policy. Set to 0 where no deferred component
     * exists (e.g. Ch 5 benchmark).
     */
    deferred_acquisition_usd: number;
    royalty_rate_pct: number;
  };

  environmental_overrides: {
    // Nullable: null means "use Ch 5 industry benchmark constant".
    // Per-asset configs override with deposit-specific disclosures from NI 43-101 / S-K 1300 / JORC.
    water_l_per_oz: number | null;
    diesel_l_per_oz: number | null;
    explosives_kg_per_oz: number | null;
    cyanide_kg_per_oz: number | null;
    co2_t_per_oz: number | null;
  };
}

// Output shape: what the engine produces. Every number here has a direct source in the input + constants.
export interface ScorecardResults {
  bivUsd: number;
  aiscUsd: number;
  spotUsd: number;

  // Resource breakdown
  measuredOz: number;
  indicatedOz: number;
  inferredOz: number;

  // Scorecard 1
  ttfr: { traditionalConcurrent: number; traditionalUs: number; digital: number };
  prcar: { traditional: number; digital: number };
  psp: { traditional: number; digital: number };
  carppm: { traditional: number };
  rcc: { traditional: number; digital: number };

  // Scorecard 2 — traditional side
  postUpliftMIPool: number;
  reservesOz: number;
  ouncesSoldTraditional: number;
  grossValueTraditional: number;
  opexTraditional: number;
  closureValue: number;
  rothTraditional: number;
  roiTraditionalOnCapex: number;
  roiTraditionalOnTotalCash: number;

  // Scorecard 2 — digital side
  tokensMinted: number;
  grossValueDigital: number;
  allocation: {
    pathway: SubmissionPathway;
    resourceOwnerGrossPct: number;
    resourceOwnerNetPct: number;
    natgoldDigitalPct: number;
    integrityFundPct: number;
    socialGivebackPct: number;
    jurisdictionalRoyaltyPct: number;
    tokens: {
      resourceOwner: number;
      natgoldDigital: number;
      integrityFund: number;
      socialGiveback: number;
      jurisdictionalRoyalty: number;
    };
    dollars: {
      resourceOwner: number;
      natgoldDigital: number;
      integrityFund: number;
      socialGiveback: number;
      jurisdictionalRoyalty: number;
    };
  };
  opexDigitalTokenValue: number;
  opexDigitalCash: number;
  rothDigital: number;
  roiDigital: number;

  // Probability-weighted
  rapdv: { traditional: number; digital: number };

  // Scorecard 2 — AISC breakdown ($ per traditional oz)
  aiscBreakdown: {
    extractionProcessingUsd: number;
    corporateSustainingUsd: number;
    royaltiesTaxesUsd: number;
    environmentalReclamationUsd: number;
    totalUsd: number;
  };

  // Scorecard 2 — AITC breakdown ($ per NatGold Token, per-token components)
  aitcBreakdown: {
    tokenizationFeeUsdPerToken: number;
    integrityFundUsdPerToken: number;
    socialGivebackUsdPerToken: number;
    royaltiesUsdPerToken: number;
    totalTokenComponentUsd: number; // sum of the four above
    applicationFeeCashUsd: number;  // one-time, not per-token
  };

  // Scorecard 3 — environmental (8 metrics; three derived, five use override-or-default)
  oreTPerOz: number;
  wasteRockTPerOz: number;
  rockTPerOz: number;
  tailingsTPerOz: number;
  co2TPerOz: number;
  waterLPerOz: number;
  dieselLPerOz: number;
  explosivesKgPerOz: number;
  cyanideKgPerOz: number;

  totalOreProcessedT: number;
  totalWasteRockT: number;
  totalRockMovedT: number;
  totalTailingsT: number;
  totalCo2EmittedT: number;
  totalWaterConsumedL: number;
  totalDieselBurnedL: number;
  totalExplosivesKg: number;
  totalCyanideKg: number;

  // ---- Eligibility & flag overlays (Phase 3 gap-fix) ----
  /**
   * Eligibility for tokenization. A 100%-Inferred deposit is not accepted under
   * the Ch 11 calibration / extraction-review Decision 5; the engine still
   * computes the traditional counterfactual but the digital scorecards are
   * suppressed at the page level.
   */
  eligibility: {
    isEligible: boolean;
    reason?: string;
  };

  /**
   * Low-grade flag — fires when the deposit's ore grade sits below the
   * 0.10 g/t cutoff threshold (extraction-review Part 1, locked-reference-data).
   * Renders a Scorecard 2 header badge; does NOT block computation.
   */
  lowGradeFlag: {
    isLowGrade: boolean;
    threshold: number; // 0.10 g/t cutoff
    actual: number;    // the deposit's grade
  };

  /**
   * Per-metric flag for environmental rows that are using industry-average
   * benchmarks (because the asset config has `null` overrides). Each true value
   * means "this metric has not been verified against the deposit's NI 43-101
   * / S-K 1300 / JORC primary source." Surfaces as `<UnverifiedEnvBadge>` plus
   * per-row "(industry default)" tags on Scorecard 3.
   */
  unverifiedMetrics: {
    water: boolean;
    diesel: boolean;
    cyanide: boolean;
    explosives: boolean;
    co2: boolean;
  };
}
