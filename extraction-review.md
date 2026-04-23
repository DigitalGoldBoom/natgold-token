# Scorecard Engine — Extraction Review

**Purpose.** First deliverable of the scorecard engine build. Every input, formula, locked constant, and source citation the engine needs, pulled from `ch-05-current.md`, `locked-reference-data.md`, and `kpi-framework-v1.md`. Review before any code is written. Anything wrong, missing, or ambiguous gets caught here, before it hardens into JavaScript.

**How to review.**
- Parts 1–3 answer *"what does the engine know and what does it ask for?"*
- Part 4 answers *"what does the engine compute?"*
- Part 5 is a reference table of every citation.
- **Part 6 is the list of decisions I need before I can write the engine.** Most important section.
- **Part 7 is discrepancies I found between sources.** Second most important section.

---

## Part 1 — Locked Constants

Values the engine treats as fixed globally. Imported from one file; future live-dashboard work swaps live feeds for these. Author directive is that anything that came from the 26 Feb 2026 pre-market close is locked.

### 1A. Market reference — locked to 26 February 2026 pre-market close

| Constant | Symbol | Value | Source |
|---|---|---|---|
| COMEX gold spot | `SPOT` | $5,194 / oz | NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close [4] |
| All-In Sustaining Cost (industry avg) | `AISC` | $1,676 / oz | NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close [4] |
| Base Intrinsic Value | `BIV` | $3,518 / NatGold Token | Derived: `SPOT − AISC` [4] |

**Citation convention reminder** (per memory `feedback_aisc_citation_convention.md`): all three cite **NatGold Real-Time AISC Index**, *not* S&P Global.

### 1B. Classification conversion ratios — NatGold Digital platform policy

| Resource classification | Multiplier | Engine behaviour |
|---|---|---|
| Measured | 0.80 | multiply Measured oz by 0.80 |
| Indicated | 0.40 | multiply Indicated oz by 0.40 |
| Inferred | 0.20 | multiply Inferred oz by 0.20 (inside mixed-classification deposits) |

**Engine guard (eligibility rule):** a 100%-Inferred deposit is NOT accepted. Engine rejects with a clear error before running. A deposit that is 100% Measured is permitted. Mixed classifications with any Inferred component are permitted. Source: Ch 11 calibration (memory `project_ch11_conversion_ratios_detail.md`); Ch 5 Critical Concept #3 and Step 3.

**Digital cutoff grade threshold.** 0.10 g/t per locked reference data. Engine should flag (not reject) deposits below this grade so the author can confirm eligibility. Source: locked-reference-data.md.

### 1C. Token allocation model — two submission pathways

Canonical source: **Ch 13 (Minting NatGold Tokens), Fig 13.5**, citing NatGold Lite Paper (2025) "NatGold Token Allocation" section. Every asset belongs to one of two pathways.

**Scenario A — External Submission.** Third party (e.g. NatBridge) owns the deposit and submits it for tokenization.

| Line item | Share of issued NatGold Tokens | Recipient | Payment form |
|---|---:|---|---|
| Mining company / resource owner | 73% | e.g. NatBridge for Cahuilla | NatGold Tokens |
| NatGold Digital | 20% | NatGold Digital Ltd. | NatGold Tokens |
| Integrity Fund *(non-negotiable)* | 5% | NatGold Integrity Vault LLC | NatGold Tokens |
| Social Giveback *(non-negotiable)* | 2% | Host community / program | NatGold Tokens |

**Scenario B — Direct Acquisition.** NatGold Digital directly acquires the deposit (outright or hybrid). Both resource owner and tokenizer are the same entity.

| Line item | Share of issued NatGold Tokens | Recipient | Payment form |
|---|---:|---|---|
| NatGold Digital | 93% | NatGold Digital Ltd. | NatGold Tokens |
| Integrity Fund *(non-negotiable)* | 5% | NatGold Integrity Vault LLC | NatGold Tokens |
| Social Giveback *(non-negotiable)* | 2% | Host community / program | NatGold Tokens |

**On top of the mint allocation, applied per asset:**

| Line item | Value | Recipient | Payment form |
|---|---|---|---|
| Jurisdictional royalty | *variable per asset* (2–10%) | Host jurisdiction | NatGold Tokens, paid from the resource owner's allocation |
| Application fee | *variable per asset* ($100–150K typical) | NatGold Digital | Cash, up front |

**Royalty mechanics.** Royalty is NOT a separate mint-level carve-out. The resource owner transfers a portion of their allocation to the jurisdiction at the tokenization event. At a 6% royalty:
- Scenario A (external): mining company 73% − 6% royalty = **67% net**
- Scenario B (direct acquisition): NatGold Digital 93% − 6% royalty = **87% net**

Ch 5 Scorecard 2 writes the 6% royalty as a separate allocation line in its Scenario A math for comparison clarity, but arithmetically the result is identical.

**Engine behavior.** `submission_pathway: "external" | "direct_acquisition"` input selects the model. All other inputs identical.

### 1D. Environmental per-oz benchmarks (traditional open-pit)

| Metric | Value | Per-oz basis | Source | Status |
|---|---:|---|---|---|
| Rock moved | formula-derived (see §4.3) | per contained oz | Ch 5 appendix; NI 43-101 grade + S&P strip ratio [6] | Derived, not locked |
| CO₂ emitted | 0.85 t / oz | per refined oz, open-pit | S&P Global Commodity Insights *Gold GHG Emissions Curve* Dec 2024, 329 mines [7] | **Locked** |
| Water consumed | UNVERIFIED | — | Pending primary-source verification | **BLOCKER for env scorecard** |
| Cyanide deployed | UNVERIFIED | — | Pending primary-source verification | **BLOCKER for env scorecard** |
| Diesel burned | UNVERIFIED | — | Pending primary-source verification | **BLOCKER for env scorecard** |

Ch 5 explicitly flags water / cyanide / diesel as unsourced in the prose table. Engine will accept them as optional inputs per deposit; if absent, engine renders an "UNVERIFIED — do not publish" overlay on the env scorecard. Before any real env-scorecard output ships for Cahuilla, these three need a primary-source pass. Court-worthy rule applies.

### 1E. Closure & remediation benchmark (traditional — engine default, overridable per asset)

| Value | Basis | Source |
|---|---|---|
| $80M for 1M-oz-class open-pit | Benchmark midpoint of $50–150M industry range | Asset Retirement Obligation disclosures in major miners' SEC 10-K filings; observed 1.5–2× FS-to-as-built uplift across Newmont, Barrick, Agnico Eagle |

Engine default for a 1M-oz-class open-pit. Per-asset override allowed. For materially different deposit scales, engine should warn if the default is used on a non-1M-class deposit.

### 1F. Traditional attrition constants

| Stage | Pass rate | Source |
|---|---:|---|
| Greenfield exploration → Confirmed Discovery | 0.5% (1 in 200) | Lord et al. *SEG Newsletter* 2001; Kreuzer et al. *Economic Geology* 2008 [8] |
| Confirmed Discovery → Producing Gold Mine | ~60% | Schodde MinEx Consulting database, *SEG Discovery* 2025 [9] |
| **Compounded: Greenfield → Producing Mine** | **~0.3% (≈1–3 in 1,000)** | Compounded; endpoint range confirmed by BCG 2015, Burgex 2021, Nat. Academies 2022 [1] |

**PSP (Pipeline Survival Probability) — engine value.** Traditional: **0.3%** (compounded). Digital: **100%** (by construction, post-verification). Engine reports the natural-frequency translation alongside the %.

### 1G. Traditional stage durations (for TTFR calculation)

Ranges from S&P Global / NMA *Mine Development Times* (June 2024) [2]:

| Stage | Range (years) | Midpoint |
|---|---|---:|
| Exploration | 5–10 | 7.5 |
| Advanced exploration | 3–5 | 4.0 |
| Feasibility | 2–4 | 3.0 |
| Permitting (US) | 7–10 | 8.5 |
| Construction | 2–4 | 3.0 |
| Production (pre first-sale) | 10–20 | *N/A for TTFR* |

**Chapter-level TTFR values.** 23 years (industry concurrent-stage avg) and 29 years (US avg), both from [2]. Engine treats these as two locked bounding constants rather than recomputing stage-by-stage — matches the chapter's treatment.

**Digital TTFR.** ~0.5 years (6 months) from advanced exploration to tradeable NatGold Token. Source: Ch 5 Scorecard 1.

### 1H. Verification cost (shared by both models)

| Value | Basis | Source |
|---|---|---|
| $51M for 1M oz | $51/oz industry average, 2019–2023 five-year rolling, constant Dec 2024 USD | Schodde, *SEG Discovery* No. 142, July 2025, Figure 19 [9] |

Applied as `total_resource_oz × $51`. Engine uses this for both traditional and digital CapEx. **Included in the traditional $300M pre-production figure**, not additive.

---

## Part 2 — Benchmark Deposit Defaults (Ch 5's 1M-oz standardized case study)

Used only when engine renders the Ch 5 chapter scorecards. A real asset (Cahuilla, Idaho, etc.) supplies its own inputs via its JSON config. These defaults are what get loaded when the config's `mode: "ch5-benchmark"` is set.

| Default | Value | Source |
|---|---|---|
| Total resource | 1,000,000 oz | Ch 5 — standardized benchmark |
| Classification mix | 20% Measured / 50% Indicated / 30% Inferred | Ch 5 — representative mid-stage mix |
| Ore grade | 1.31 g/t | NI 43-101 global average 2024 [6] |
| Strip ratio | 4.24 : 1 | S&P Global Market Intelligence 2024 [4][6] |
| Mine type | Open-pit | Most common for lower-grade deposits |
| Processing recovery | 90% | CIP/CIL free-milling definitional threshold [11] |
| Inferred-to-Indicated uplift (traditional only) | 80% | NI 43-101 operator-disclosed 70–95% midpoint [12] |
| R-to-R conversion (traditional) | 60% | CRIRSCO 40–80% midpoint [10] |
| Pre-production CapEx (traditional) | $300M | Goldboro + DeLamar 1M-oz-class two-project midpoint [3] |
| Verification CapEx | $51M | Schodde $51/oz × 1M oz [9] (already inside the $300M above) |
| Closure & remediation (traditional) | $80M | Industry $50–150M midpoint (SEC 10-K ARO disclosures) |
| Jurisdictional royalty | 6% | Midpoint of 2–10% global range [18] |
| Application fee (digital) | $100K–150K | Ch 5 Scorecard 1 |

---

## Part 3 — Per-Asset Input Schema

The JSON shape the author fills in for each real deposit. Cahuilla is the first. Idaho next. Every future asset uses the same shape.

```jsonc
{
  "meta": {
    "name": "Cahuilla",
    "resource_owner_entity": "NatBridge Inc. (CSE: NATB)",
    "jurisdiction": "Riverside County, California, USA",
    "reporting_code": "S-K-1300",                // or NI-43-101 / JORC
    "source_document": "knowledge/natgold/source-files/cahuilla-sk1300.pdf",
    "chapter_reference": "Ch 19"
  },

  "resource": {
    "total_oz": null,                             // required
    "classification_mix": {                       // must sum to 1.0
      "measured_pct": null,
      "indicated_pct": null,
      "inferred_pct": null
    },
    "ore_grade_gpt": null,                        // required (g/t Au)
    "strip_ratio": null,                          // required for open-pit
    "mine_type": "open-pit"                       // or "underground"
  },

  "traditional_assumptions": {
    "processing_recovery": 0.90,                  // default 0.90 (CIP/CIL free-milling)
    "inferred_uplift": 0.80,                      // default 0.80
    "r_to_r_conversion": 0.60,                    // default 0.60
    "pre_production_capex_usd": null,             // use deposit's NI 43-101 FS capex; else null → engine uses $300M 1M-oz-class midpoint
    "closure_remediation_usd": null,              // use deposit-specific if published; else null → engine uses $80M benchmark
    "asset_specific_aisc_per_oz": null            // null → engine uses global locked $1,676
  },

  "digital_assumptions": {
    "submission_pathway": "external",             // "external" (Scenario A: 73/20/5/2) or "direct_acquisition" (Scenario B: 93/5/2)
    "application_fee_usd": 100000,                // default $100K
    "royalty_rate_pct": 0.06,                     // jurisdictional; paid from resource owner's allocation in tokens
    "resource_owner_entity": "NatBridge Inc.",    // the entity holding the resource-owner share (= the submitter under Scenario A; = NatGold Digital under Scenario B)
    // Engine derives the full holders-at-mint breakdown from submission_pathway + royalty_rate_pct.
    // Scenario A at 6% royalty → { NatGold Digital: 20%, Integrity: 5%, Social: 2%, Jurisdiction: 6%, Resource owner: 67% }
    // Scenario B at 6% royalty → { NatGold Digital: 87%, Integrity: 5%, Social: 2%, Jurisdiction: 6% }
  },

  "environmental_overrides": {
    // all optional; if null, engine uses benchmark per-oz averages with UNVERIFIED flag
    "water_l_per_oz": null,
    "cyanide_kg_per_oz": null,
    "diesel_l_per_oz": null,
    "co2_t_per_oz": 0.85                          // locked; override only if deposit-specific data exists
  }
}
```

**Design choices baked in:**
- Everything has a default so the engine can run on a minimal config (just resource totals + grade + strip).
- Nullable fields signal "engine uses locked/default value"; the scorecard output flags which values used the default vs a per-asset override.
- Every number carries its source trail implicitly via the config — the output scorecards render source lines per row (court-worthy rule).

---

## Part 4 — Formulas & Derivations (in dependency order)

KPI variable names follow `kpi-framework-v1.md` where applicable (TTFR, PRCAR, PSP, CARPPM, RCC, ROTH, RAPDV).

### 4.1 — Preliminaries

```
BIV = SPOT - AISC                                          // = $3,518 locked
measured_oz   = total_oz × measured_pct
indicated_oz  = total_oz × indicated_pct
inferred_oz   = total_oz × inferred_pct
```

### 4.2 — Scorecard 1: Process, Timeline & Risk

```
# TTFR — Time to First Revenue
TTFR_traditional_concurrent = 23                           // years, [2]
TTFR_traditional_us         = 29                           // years, [2]
TTFR_digital                = 0.5                          // years, ~6 months

# PRCAR — Pre-Revenue Capital at Risk
PRCAR_traditional = pre_production_capex_usd               // default $300M for 1M-oz-class
PRCAR_digital     = application_fee_usd                    // ≈$100K
                    # Verification ($51M) excluded from PRCAR_digital because it is
                    # common to both models and already sunk by the time the asset
                    # enters the digital path. See §6 Decision #3.

# PSP — Pipeline Survival Probability
PSP_traditional = 0.003                                    // 0.3% (compounded)
PSP_digital     = 1.00                                     // 100% (construction)

# CARPPM — Capital-at-Risk per Probable Producing Mine
CARPPM_traditional = PRCAR_traditional / PSP_traditional   // ~$100B sector-wide at $300M
                                                           // NOTE: KPI framework v1 used $1B capex → $1,000B
                                                           // At $300M → $100B. See §7 flag.

# RCC — Risk Category Count
RCC_traditional = 8                                        // per Ch 5 + KPI framework
RCC_digital     = 3                                        // Procedural, Title, Liquidity
```

### 4.3 — Scorecard 2: Financial Performance

**Step A — Traditional ounces sold**
```
post_uplift_MI_pool = measured_oz + (indicated_oz + inferred_oz × inferred_uplift)
                    // benchmark: 200k + (500k + 300k × 0.8) = 940k

reserves_oz = post_uplift_MI_pool × r_to_r_conversion
            // benchmark: 940k × 0.60 = 564k

ounces_sold_traditional = reserves_oz × processing_recovery
                        // benchmark: 564k × 0.90 = 508k
```

**Step B — Digital NatGold Tokens minted**
```
tokens_minted = (measured_oz  × 0.80)
              + (indicated_oz × 0.40)
              + (inferred_oz  × 0.20)
              // benchmark: 160k + 200k + 60k = 420k
```

**Step C — Gross value**
```
gross_value_traditional = ounces_sold_traditional × SPOT
                        // benchmark: 508k × $5,194 = $2.639B

gross_value_digital     = tokens_minted × BIV
                        // benchmark: 420k × $3,518 = $1.478B
```

**Step D — Operating costs**
```
# Traditional AISC applied to ounces sold
opex_traditional = ounces_sold_traditional × (asset_specific_aisc_per_oz OR AISC)
                 // benchmark: 508k × $1,676 = $851M

# Digital AITC — allocation in NatGold Tokens + one-time cash app fee
# Scenario A (external submission):
#   resource owner 73% (before royalty), NatGold Digital 20%, Integrity 5%, Social 2%
# Scenario B (direct acquisition):
#   NatGold Digital 93% (before royalty), Integrity 5%, Social 2%
# Jurisdictional royalty is paid from the resource owner's allocation in both scenarios.

if submission_pathway == "external":
    resource_owner_gross_pct = 0.73
    natgold_digital_pct      = 0.20
else:  # "direct_acquisition"
    resource_owner_gross_pct = 0.93
    natgold_digital_pct      = 0
    # In Scenario B, NatGold Digital IS the resource owner.
    # Engine represents this as a single 93% allocation to NatGold Digital
    # and zeroes the separate platform line to avoid double-counting.

integrity_pct         = 0.05
social_pct            = 0.02
royalty_pct           = royalty_rate_pct

# Apply royalty from the resource owner's gross share:
resource_owner_net_pct = resource_owner_gross_pct - royalty_pct
# Scenario A @ 6% → 0.67;  Scenario B @ 6% → 0.87

# From the engine's perspective, "opex" for the resource owner = everything except their net share:
opex_digital_pct_of_mint = 1 - resource_owner_net_pct
# Scenario A @ 6% → 0.33;  Scenario B @ 6% → 0.13

opex_digital_token_value = tokens_minted × opex_digital_pct_of_mint × BIV
                         // benchmark Scenario A @ 6% royalty: 420k × 0.33 × $3,518 = $489M
                         // benchmark Scenario B @ 6% royalty: 420k × 0.13 × $3,518 = $193M

opex_digital_cash        = application_fee_usd                         // ~$100K
```

**Step E — Net value (ROTH — Resource Owner Take-Home)**
```
closure_value = closure_remediation_usd OR 80_000_000         // benchmark default

roth_traditional = gross_value_traditional - opex_traditional - closure_value
                 // benchmark: $2.639B - $851M - $80M = $1.708B

resource_owner_tokens_retained = tokens_minted × resource_owner_net_pct
                               // Scenario A @ 6%: 420k × 0.67 = 281.4k
                               // Scenario B @ 6%: 420k × 0.87 = 365.4k

roth_digital = resource_owner_tokens_retained × BIV - application_fee_usd
             // benchmark Scenario A: 281.4k × $3,518 - $100K ≈ $990M
             // benchmark Scenario B: 365.4k × $3,518 - $100K ≈ $1.286B
```

**Step F — Return on investment**
```
roi_traditional_on_capex      = roth_traditional / PRCAR_traditional
                              // benchmark: $1.708B / $300M ≈ 5.7× (~6×)

roi_traditional_on_total_cash = roth_traditional / (PRCAR_traditional + opex_traditional + closure_value)
                              // benchmark: $1.708B / ($300M + $851M + $80M) ≈ 1.39×

roi_digital                   = roth_digital / (PRCAR_digital + verification_cost_if_counted)
                              // benchmark treating $51M verification as capex: $990M / $51M ≈ 19×
                              // benchmark treating only app fee as capex: $990M / $100K ≈ 9,900×
                              // See §6 Decision #3 for which to ship.
```

**Step G — Probability-weighted expected value (RAPDV)**
```
rapdv_traditional = roth_traditional × PSP_traditional
                  // benchmark: $1.708B × 0.003 ≈ $5.1M (or $1.7M at 0.1%)

rapdv_digital     = roth_digital × PSP_digital
                  // benchmark: $990M × 1.00 = $990M
```

### 4.4 — Scorecard 3: Environmental Impact

All per-oz metrics are multiplied by `total_oz` (not by `ounces_sold_traditional`), matching Ch 5's "every figure scales linearly with the benchmark deposit's full one million ounces" treatment. **🚩 Treated as a flag in Part 7 — technically per-contained-oz, not per-sold-oz.**

```
# Rock moved per contained ounce (deterministic from grade + strip)
ore_t_per_oz  = 31.1035 / ore_grade_gpt                   // 31.1035 g in a troy ounce
rock_t_per_oz = ore_t_per_oz × (1 + strip_ratio)
              // benchmark: 31.1 / 1.31 = 23.74 t ore/oz
              //            23.74 × (1 + 4.24) = 124.4 t rock/oz

total_rock_moved_traditional     = rock_t_per_oz × total_oz
total_co2_emitted_traditional    = 0.85 × total_oz                 // [7]
total_water_consumed_traditional = (water_l_per_oz  × total_oz) || UNVERIFIED
total_cyanide_deployed_trad.     = (cyanide_kg_per_oz × total_oz) || UNVERIFIED
total_diesel_burned_traditional  = (diesel_l_per_oz × total_oz) || UNVERIFIED

# Digital equivalent for all of the above = 0.
```

**Hero KPI tiles (for Cahuilla and future assets):**
- *Cyanide not deployed:* `total_cyanide_deployed_traditional` — framed as "prevented."
- *Water not consumed:* `total_water_consumed_traditional` — framed as "preserved."
- *Rock not moved:* `total_rock_moved_traditional` — framed as "kept in place."
- *CO₂ not emitted:* `total_co2_emitted_traditional` — framed as "avoided."
- *Diesel not burned:* `total_diesel_burned_traditional` — framed as "avoided."

Each tile renders with the deposit name and the traditional counterfactual, with the number highlighted in DGB Highlight Cream `#FFF3B0` because the underlying per-oz benchmarks are assumption-bearing.

### 4.5 — Scorecard 4: Stakeholder Alignment

Mostly qualitative. Engine populates the financial cells dynamically; qualitative cells are templated prose.

```
# Mining company / resource owner
- traditional cell  = "$" + PRCAR_traditional + " pre-production CapEx committed over 23+ years; ~0.3% chance of reaching production"
- digital cell      = "Verified asset monetized in ~6 months for $" + roth_digital + " at the deposit scale"

# Government
- traditional cell  = "Royalties (" + royalty_range + ") plus inherited environmental liability and political exposure"
- digital cell      = "Royalties (" + royalty_range + ") without environmental liability or political exposure"

# Indigenous communities, Investors, Environment — static templated prose
# (see Ch 5 SC4 table for exact lines)
```

---

## Part 5 — Source Table

Every endnote the engine uses. Pulled from Ch 5 endnotes. Engine outputs source lines on each scorecard row; each row references one or more of these.

| # | Source | Used for |
|---|---|---|
| [1] | BCG 2015 / Burgex 2021 / National Academies 2022 | PSP endpoint range (1–3 in 1,000) |
| [2] | S&P Global / NMA *Mine Development Times*, June 2024 | TTFR stage durations; 23y concurrent, 29y US averages |
| [3] | Goldboro FS (Anaconda, Jan 2022, US$211M) + DeLamar FS (Integra, Dec 2025, US$389M); broader cohort 10 FSs | Pre-production CapEx $300M midpoint |
| [4] | NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close; underlying S&P Global data | SPOT, AISC, BIV; strip ratio 4.24:1; CIP/CIL recovery range 88–93% |
| [6] | NI 43-101 averages, 2024 | Ore grade 1.31 g/t; strip ratio 4.24:1 |
| [7] | S&P Global Commodity Insights *Gold GHG Emissions Curve*, Dec 2024 (329 mines) | CO₂ 0.85 t/oz open-pit; grade decline projection |
| [8] | Lord et al. *SEG Newsletter* 2001; Kreuzer et al. *Economic Geology* 2008 | Greenfield-to-discovery 1-in-200 |
| [9] | Schodde *SEG Discovery* No. 142 (July 2025); Schodde SEG 2014; Jennings & Schodde *SEG Discovery* 2016 | Verification cost $51/oz; <60% post-discovery conversion |
| [10] | CRIRSCO International Reporting Template (2019); CIM Definition Standards | R-to-R 40–80% midpoint 60% |
| [11] | Marsden & House, *The Chemistry of Gold Extraction* 2e (SME 2006) | 90% free-milling threshold |
| [12] | CIM Best Practice Guidelines (Nov 2019); NI 43-101 operator disclosures | Inferred uplift 70–95% midpoint 80% |
| [13] | Vale S.A. corporate disclosures, Brumadinho Jan 2019 | 270 fatalities; passed stability audit |
| [15] | Global Witness *Missing Voices* Sep 2024; UNEP/ICOLD | 2,106 defenders 2012–2023; 221 tailings failures |
| [17] | CSIS *Reviving Cobre Panamá* | $10B / 40,800 jobs / ~5% Panama GDP |
| [18] | Ghana Revenue Authority; Peru tax code; WA Mineral Royalty Regulations | Royalty ranges 2–10% |
| [19] | World Gold Council *Guidance Note on Non-GAAP Metrics*; Tomlinson *Gold Focus* Oct 2024 | AISC composition; royalty share of AISC ≈6% ≈$90/oz |
| [30] | McKinsey *Getting Big Mining Projects Right* 2022 | 80%+ projects late/over budget by 43% |

---

## Part 6 — Decisions Needed Before Engine Build

Nine items. Most are small; a few reshape the engine.

### Decision 1 — Is the 73/20/5/2 (or 93/5/2) split a locked constant or overridable?

The two allocation splits themselves are locked by Ch 13 / NatGold Lite Paper. What's a per-asset input is the `submission_pathway` choice (external vs direct acquisition). The percentages within each pathway are policy.

**My default:** pathways are locked, pathway choice is a per-asset input. If you ever cut a special allocation for a flagship deal we can add overrides then.

**Need from you:** confirm. Also — for Cahuilla, confirm `submission_pathway = "external"` (NatBridge submits → Scenario A).

---

### Decision 2 — Royalty rate for Cahuilla specifically

Benchmark uses 6%. Cahuilla is Riverside County, California. Per memory `project_ch22_jurisdictional_notes.md`: the relevant structural analogue is US patented claims under BLM moratorium.

**Need from you:** what royalty rate should the Cahuilla config use? Options:
- (a) **6% benchmark midpoint** (matches the book's comparison math)
- (b) **0% or near-0%** if Cahuilla is on patented claims not subject to federal royalty
- (c) **California state royalty rate** (need lookup)
- (d) something deal-specific you know from your NatBridge involvement

---

### Decision 3 — Digital CapEx for ROI: include verification or exclude?

Verification ($51M at 1M-oz scale) is shared with traditional. Three options for `PRCAR_digital`:
- (a) **$100K app fee only** → ROI ~9,900×. Headline-punchy but ignores the $51M sunk cost of getting the asset to verification.
- (b) **$100K + $51M verification = ~$51.1M** → ROI ~19×. Matches Ch 5 Scorecard 2 current treatment.
- (c) **$100K + $51M + <$1M certification/minting ≈ $52M** → ROI ~19×. Most complete.

**My default:** (b), matches what Ch 5 currently ships. Verification is the honest cost even if it is shared with traditional.

**Need from you:** confirm (b), or say which.

---

### Decision 4 — Ounces-sold vs contained-ounces for environmental calcs

Ch 5 applies per-oz environmental metrics (124 t rock, 0.85 t CO₂) to `total_oz` (all 1,000,000), not to `ounces_sold_traditional` (508,000). This treats the environmental cost as if every contained ounce were mined and processed — which overstates the real footprint by ~2×.

**The chapter's choice appears deliberate** — it is making the argument that the full resource is what digital leaves in the ground. But technically the extraction footprint at a traditional operation only covers ore that is actually mined and processed.

**Need from you:** keep Ch 5's treatment (per-contained-oz, scales linearly with total resource) or switch to per-sold-oz (smaller but more technically defensible)? My lean: keep Ch 5's current treatment for consistency, but flag the methodology clearly on the scorecard.

---

### Decision 5 — Inferred-only guard: hard error or warning?

Per Ch 11 eligibility rule, a 100%-Inferred deposit is not accepted for tokenization. Engine can handle this two ways:
- (a) **Hard error.** Engine refuses to render any digital scorecard; prints a clear message.
- (b) **Warning.** Engine renders a "Not eligible for tokenization" overlay on the digital scorecards, financial numbers blanked out, but still produces the traditional side for comparison purposes.

**My default:** (b). A reader might want to see the traditional counterfactual on an ineligible deposit anyway (as a "what would extraction have cost?" analysis).

---

### Decision 6 — Cahuilla-specific AISC vs global AISC

Global locked AISC is $1,676. Cahuilla's S-K 1300 may publish a project-specific AISC. If so, the engine could use it.

**Need from you:** for the book / Ch 19 case study, should Cahuilla use:
- (a) **Global locked $1,676** (keeps comparison on the same basis as Ch 5)
- (b) **Cahuilla's project-specific AISC** (if the S-K 1300 publishes one — may be more or less)
- (c) **Both, shown side by side** (more rigorous, more ink)

**My lean:** (a) for Ch 19 prose consistency; (b) as an optional override the engine supports but the book does not use.

---

### Decision 7 — Engine output format

Scorecards render as HTML. Do you also want:
- PNG via Puppeteer (yes — for drop-in to kindle/docx pipelines)
- JSON (yes — for future web wrapping; also for audit trail of every number)
- CSV of all calculated numbers (optional — useful for reviewers/auditors)

**My default:** HTML + PNG + JSON. CSV only if you want it.

---

### Decision 8 — Water / cyanide / diesel — block or ship?

Until per-oz benchmarks are primary-source verified, the engine has three options for env-scorecard output:
- (a) **Block.** Engine refuses to render the env scorecard without all five metrics verified.
- (b) **Ship with UNVERIFIED overlay.** Engine renders with obvious "UNVERIFIED — do not publish" watermark on the three unsourced rows, and a prominent note on the scorecard.
- (c) **Ship with the three rows hidden.** Only CO₂ and rock-moved render until the others are verified.

**My default:** (c) for the Ch 5 scorecards (it matches what the current chapter does — flags three rows pending). For Cahuilla in Ch 19, we need (a) — those three metrics must be verified before the env scorecard ships publicly. Court-worthy rule.

**Need from you:** confirm (c) for Ch 5, (a) for Cahuilla.

---

### Decision 9 — Where does the engine live long-term?

I have it at `c:/DGB/tools/scorecard-engine/`. When v2 becomes the website-embedded public platform, the engine core module moves into the web app. That means the folder structure I'm building now should look like:

```
c:/DGB/tools/scorecard-engine/
  ├── core/              ← pure functions, framework-agnostic. Copied unchanged into v2.
  ├── cli/               ← node CLI for v0 (runs local, renders to output/)
  ├── inputs/            ← per-asset JSON configs
  ├── templates/         ← HTML scorecard templates
  ├── output/            ← generated scorecards
  └── docs/              ← this doc, change log, etc.
```

**Need from you:** confirm, or say "put it somewhere else."

---

## Part 7 — Flags & Inconsistencies

Four definitional/arithmetic tensions I found. All need resolution before the engine hardens, but **none blocks starting v0 on the financial scorecards** — they only affect specific edges.

### Flag A — RESOLVED. Allocation model reconciliation

Initial reading missed Ch 13's two-pathway model. Resolved by the canonical source:

- **`locked-reference-data.md`** (73/20/5/2) = Scenario A before royalty. Consistent with Ch 13.
- **Ch 5 (67/20/5/2/6)** = Scenario A with a 6% jurisdictional royalty applied. Consistent with Ch 13 — royalty flows from the resource owner's 73% share.
- **93% (Idaho/direct-acquisition mention)** = Scenario B. NatGold Digital is both resource owner and tokenizer; the 73% + 20% collapse into a single 93% allocation.

**Minor recommendation (non-blocking):** update `locked-reference-data.md` to show both Scenario A and Scenario B allocations side by side. The current file only shows Scenario A. Not urgent for the engine (which now handles both).

**Naming nit:** `locked-reference-data.md` uses "NatGold Treasury" and "Custodial services"; Ch 13 uses "NatGold Digital" and "Integrity Fund" (via NatGold Integrity Vault LLC). Canonical = Ch 13 wording. Locked ref should follow at next update.

### Flag B — $1B vs $300M pre-production CapEx

`kpi-framework-v1.md` uses $1,000M as the traditional capex benchmark. Current Ch 5 uses $300M (Goldboro + DeLamar 1M-oz-class two-project midpoint, per memory `project_ch5_roi_construction.md`).

**Current Ch 5 is authoritative** (per the "ch-XX-current.md is the only source of truth" rule). KPI framework v1 is stale. Engine uses $300M.

**Side effect:** `CARPPM_traditional` = $300M ÷ 0.003 ≈ **$100B sector-wide** (not $1,000B as the KPI framework wrote). This number gets cited differently in any public output.

### Flag C — Ore grade: 1.0 g/t vs 1.31 g/t

Same story. KPI framework v1 used 1.0 g/t; Ch 5 current uses 1.31 g/t (NI 43-101 global average 2024 [6]). Engine uses 1.31.

### Flag D — Rock-moved per-oz basis

Ch 5 computes 124 t/oz as `31.1g ÷ 1.31 g/t = 23.74 t ore × 5.24 = 124.4 t rock`. That is **per contained oz**, not per refined oz. A strict per-refined-oz figure at 90% recovery would be 124 / 0.90 = ~138 t/oz.

Chapter multiplies 124 × 1,000,000 = 124 million tonnes for the benchmark. If applied to ounces-sold (508,000) the traditional footprint would be 63 million tonnes instead.

**Neither is wrong**; they answer different questions:
- "What is the rock-moving footprint of the deposit as extracted?" → use contained, scale by total resource (Ch 5 choice).
- "What rock was moved per ounce sold?" → use sold, scale by ounces sold.

See Decision #4. Engine should support both; Ch 5 renders the first, Cahuilla might want the second.

---

## What happens next

1. **You review this document.** Mark up Part 6 answers and flag anything in Parts 1–4 that is wrong.
2. **I write `core/engine.js`** — pure functions, one input config in, one structured output out. No file I/O. Every calculation has a unit test.
3. **I write `templates/`** — one HTML template per scorecard, parameterized from engine output. Matches Ch 5 compact table standard (11px body, 4px padding, soft-yellow highlights, source lines).
4. **I write `cli/run.js`** — ties it together: reads a config, runs engine, renders templates, outputs HTML + PNG + JSON.
5. **First real run: the Ch 5 benchmark.** Output must match what is already in `ch-05-current.md` to the dollar. This is the regression test — if the engine reproduces Ch 5, we know it is working before we point it at Cahuilla.
6. **Second run: Cahuilla.** Drop in Cahuilla's config, generate Section 3 scorecards.

Target for step 2–5: one working session after you sign off on this doc.
