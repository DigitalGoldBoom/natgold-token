// Single-page admin form for entering / editing a gold deposit.
// State lives in a useReducer; sections are collapsible <details> blocks.
// Save validates, then either creates (new id + timestamps) or updates (preserves id + created_at).
import { useEffect, useMemo, useReducer, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { MineType, ReportingCode, SubmissionPathway } from '../../core/types';
import {
  saveDeposit,
  type PipelineStatus,
  type StoredDeposit,
} from '../../lib/deposits-store';
import { emptyDeposit } from '../../lib/deposit-defaults';
import { CLASSIFICATION_TOLERANCE, validateDeposit } from '../../lib/deposit-validation';
import {
  EnumField,
  NumberField,
  OptionalNumberField,
  PercentField,
  TextField,
} from './DepositFormFields';

// ---- Reducer ----

type FormState = {
  values: StoredDeposit;
  errors: Record<string, string>;
  isDirty: boolean;
  isSaving: boolean;
};

type Action =
  | { type: 'set'; path: string; value: unknown }
  | { type: 'replace'; values: StoredDeposit }
  | { type: 'errors'; errors: Record<string, string> }
  | { type: 'saving'; saving: boolean };

function setByPath(obj: StoredDeposit, path: string, value: unknown): StoredDeposit {
  const segments = path.split('.');
  // Shallow clone the spine, mutate the leaf parent.
  const cloned: StoredDeposit = JSON.parse(JSON.stringify(obj));
  let cursor: Record<string, unknown> = cloned as unknown as Record<string, unknown>;
  for (let i = 0; i < segments.length - 1; i++) {
    cursor = cursor[segments[i]] as Record<string, unknown>;
  }
  cursor[segments[segments.length - 1]] = value;
  return cloned;
}

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case 'set':
      return {
        ...state,
        values: setByPath(state.values, action.path, action.value),
        isDirty: true,
      };
    case 'replace':
      return { ...state, values: action.values, isDirty: false };
    case 'errors':
      return { ...state, errors: action.errors };
    case 'saving':
      return { ...state, isSaving: action.saving };
  }
}

// ---- Section helpers ----

interface SectionProps {
  title: string;
  filledCount: number;
  totalCount: number;
  defaultOpen?: boolean;
  children: ReactNode;
}

function Section({ title, filledCount, totalCount, defaultOpen, children }: SectionProps) {
  return (
    <details
      open={defaultOpen ?? true}
      style={{
        background: 'var(--dgb-surface-2)',
        border: '1px solid var(--dgb-rule)',
        borderRadius: 8,
        padding: '10px 14px',
        marginBottom: 12,
      }}
    >
      <summary
        style={{
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          listStyle: 'none',
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--dgb-ink)',
        }}
      >
        <span>{title}</span>
        <span
          style={{
            fontSize: 11,
            color: 'var(--dgb-source)',
            fontWeight: 500,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {filledCount} / {totalCount} filled
        </span>
      </summary>
      <div style={{ marginTop: 12 }}>{children}</div>
    </details>
  );
}

// ---- Helpers to count "filled" fields ----

function isFilledStr(s: string): boolean {
  return Boolean(s && s.trim().length > 0);
}
function isFilledNum(n: number): boolean {
  return Number.isFinite(n) && n !== 0;
}
function isFilledOpt(n: number | null): boolean {
  return n !== null && n !== undefined && Number.isFinite(n);
}

// ---- Enums ----

const REPORTING_CODES: { value: ReportingCode; label: string }[] = [
  { value: 'NI-43-101', label: 'NI 43-101 (Canada)' },
  { value: 'JORC', label: 'JORC (Australasia)' },
  { value: 'S-K-1300', label: 'S-K 1300 (United States)' },
];

const MINE_TYPES: { value: MineType; label: string }[] = [
  { value: 'open-pit', label: 'Open-pit' },
  { value: 'underground', label: 'Underground' },
];

const PATHWAYS: { value: SubmissionPathway; label: string }[] = [
  { value: 'external', label: 'External submission · 73 / 20 / 5 / 2' },
  { value: 'direct_acquisition', label: 'Direct acquisition · 93 / 5 / 2' },
];

const PIPELINE_STATUSES: { value: PipelineStatus; label: string }[] = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'pre_approved', label: 'Pre-approved' },
  { value: 'approved', label: 'Approved' },
  { value: 'in_queue', label: 'Tokenization queue' },
  { value: 'tokenized', label: 'Tokenized' },
];

// ---- Main component ----

interface Props {
  initial?: StoredDeposit;
  /** True when editing an existing deposit. Controls whether we generate a new id + created_at. */
  isEditing?: boolean;
}

export function DepositForm({ initial, isEditing }: Props) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    values: initial ?? emptyDeposit(),
    errors: {},
    isDirty: false,
    isSaving: false,
  }));

  // If `initial` changes (rare — e.g. async load), sync the form.
  const initialIdRef = useRef(initial?.id);
  useEffect(() => {
    if (initial && initial.id !== initialIdRef.current) {
      initialIdRef.current = initial.id;
      dispatch({ type: 'replace', values: initial });
    }
  }, [initial]);

  const v = state.values;
  const e = state.errors;

  const set = (path: string, value: unknown) => dispatch({ type: 'set', path, value });

  // ---- Derived: classification sum + form validity ----
  const classMix = v.resource.classification_mix;
  const classSum =
    (classMix.measured_pct || 0) + (classMix.indicated_pct || 0) + (classMix.inferred_pct || 0);
  const classOk = Math.abs(classSum - 1) <= CLASSIFICATION_TOLERANCE;

  const liveValidation = useMemo(() => validateDeposit(v), [v]);
  const liveErrors = liveValidation.errors;
  const liveWarnings = liveValidation.warnings;
  const isValid = Object.keys(liveErrors).length === 0;
  const hasWarnings = Object.keys(liveWarnings).length > 0;

  // ---- Section fill counts ----
  const sectionA = {
    filled:
      Number(isFilledStr(v.meta.name)) +
      Number(isFilledStr(v.meta.resource_owner_entity)) +
      Number(isFilledStr(v.meta.jurisdiction)) +
      Number(isFilledStr(v.meta.reporting_code)) +
      Number(isFilledStr(v.meta.chapter_reference ?? '')) +
      Number(isFilledStr(v.meta.notes ?? '')) +
      Number(isFilledStr(v.meta.capex_scaling_note ?? '')),
    total: 7,
  };
  const sectionB = {
    filled:
      Number(isFilledNum(v.latitude)) +
      Number(isFilledNum(v.longitude)) +
      Number(isFilledStr(v.pipeline_status)),
    total: 3,
  };
  const sectionC = {
    filled:
      Number(isFilledNum(v.resource.total_oz)) +
      Number(isFilledNum(classMix.measured_pct)) +
      Number(isFilledNum(classMix.indicated_pct)) +
      Number(isFilledNum(classMix.inferred_pct)) +
      Number(isFilledNum(v.resource.ore_grade_gpt)) +
      Number(isFilledNum(v.resource.strip_ratio)) +
      Number(isFilledStr(v.resource.mine_type)),
    total: 7,
  };
  const sectionD = {
    filled:
      Number(isFilledNum(v.traditional_assumptions.processing_recovery)) +
      Number(isFilledNum(v.traditional_assumptions.inferred_uplift)) +
      Number(isFilledNum(v.traditional_assumptions.r_to_r_conversion)) +
      Number(isFilledNum(v.traditional_assumptions.verification_cost_usd)) +
      Number(isFilledNum(v.traditional_assumptions.pre_production_capex_usd)) +
      Number(isFilledNum(v.traditional_assumptions.closure_remediation_usd)) +
      Number(isFilledOpt(v.traditional_assumptions.asset_specific_aisc_per_oz)),
    total: 7,
  };
  const sectionE = {
    filled:
      Number(isFilledStr(v.digital_assumptions.submission_pathway)) +
      Number(isFilledNum(v.digital_assumptions.asset_acquisition_cost_usd)) +
      Number(isFilledNum(v.digital_assumptions.legal_due_diligence_usd)) +
      Number(isFilledNum(v.digital_assumptions.application_fee_usd)) +
      Number(isFilledNum(v.digital_assumptions.deferred_acquisition_usd)) +
      Number(isFilledNum(v.digital_assumptions.royalty_rate_pct)),
    total: 6,
  };
  const sectionF = {
    filled:
      Number(isFilledOpt(v.environmental_overrides.water_l_per_oz)) +
      Number(isFilledOpt(v.environmental_overrides.diesel_l_per_oz)) +
      Number(isFilledOpt(v.environmental_overrides.explosives_kg_per_oz)) +
      Number(isFilledOpt(v.environmental_overrides.cyanide_kg_per_oz)) +
      Number(isFilledOpt(v.environmental_overrides.co2_t_per_oz)),
    total: 5,
  };

  // ---- Save ----
  const handleSave = () => {
    const result = validateDeposit(v);
    const errs = result.errors;
    dispatch({ type: 'errors', errors: errs });
    if (Object.keys(errs).length > 0) {
      // Scroll to first error.
      const firstKey = Object.keys(errs)[0];
      const el = document.getElementById(`field-${firstKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    dispatch({ type: 'saving', saving: true });
    const now = new Date().toISOString();
    const toSave: StoredDeposit = isEditing && v.id
      ? { ...v, updated_at: now }
      : {
          ...v,
          id: v.id || (typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `dep-${Date.now()}`),
          created_at: now,
          updated_at: now,
        };
    try {
      saveDeposit(toSave);
      navigate(`/admin/deposit/${toSave.id}`);
    } catch (err) {
      dispatch({ type: 'saving', saving: false });
      alert(`Save failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // ---- Google Maps lookup ----
  const latOk = Number.isFinite(v.latitude) && v.latitude >= -90 && v.latitude <= 90 && v.latitude !== 0;
  const lngOk = Number.isFinite(v.longitude) && v.longitude >= -180 && v.longitude <= 180 && v.longitude !== 0;
  const mapsHref = latOk && lngOk
    ? `https://www.google.com/maps?q=${v.latitude},${v.longitude}`
    : null;

  // ---- Render ----
  return (
    <div>
      {/* SECTION A — Project metadata */}
      <Section title="A. Project metadata" filledCount={sectionA.filled} totalCount={sectionA.total}>
        <div id="field-meta.name">
          <TextField
            label="Project name"
            required
            value={v.meta.name}
            onChange={(x) => set('meta.name', x)}
            placeholder="e.g. Cahuilla Gold Project"
            error={e['meta.name']}
          />
        </div>
        <div id="field-meta.resource_owner_entity">
          <TextField
            label="Resource owner entity"
            required
            value={v.meta.resource_owner_entity}
            onChange={(x) => set('meta.resource_owner_entity', x)}
            placeholder="Legal entity that holds the mineral rights"
            error={e['meta.resource_owner_entity']}
          />
        </div>
        <div id="field-meta.jurisdiction">
          <TextField
            label="Jurisdiction"
            required
            value={v.meta.jurisdiction}
            onChange={(x) => set('meta.jurisdiction', x)}
            placeholder="e.g. Imperial County, California, USA"
            error={e['meta.jurisdiction']}
          />
        </div>
        <div id="field-meta.reporting_code">
          <EnumField
            label="Reporting code"
            required
            value={v.meta.reporting_code}
            onChange={(x) => set('meta.reporting_code', x)}
            options={REPORTING_CODES}
            error={e['meta.reporting_code']}
          />
        </div>
        <TextField
          label="Chapter reference"
          value={v.meta.chapter_reference}
          onChange={(x) => set('meta.chapter_reference', x)}
          placeholder="Internal book reference (e.g. Ch 19)"
        />
        <TextField
          label="Notes"
          value={v.meta.notes ?? ''}
          onChange={(x) => set('meta.notes', x)}
          multiline
          rows={3}
          placeholder="Free-form context, deposit history, anomalies."
        />
        <TextField
          label="CapEx scaling note"
          value={v.meta.capex_scaling_note ?? ''}
          onChange={(x) => set('meta.capex_scaling_note', x)}
          multiline
          rows={3}
          placeholder="Used when traditional CapEx is pro-rated (e.g. partial-resource subsets)."
        />
      </Section>

      {/* SECTION B — Location & pipeline */}
      <Section title="B. Location & pipeline" filledCount={sectionB.filled} totalCount={sectionB.total}>
        <div id="field-latitude">
          <NumberField
            label="Latitude"
            required
            value={v.latitude}
            onChange={(x) => set('latitude', x)}
            min={-90}
            max={90}
            step={0.0001}
            placeholder="-90 to 90"
            error={e['latitude']}
          />
        </div>
        <div id="field-longitude">
          <NumberField
            label="Longitude"
            required
            value={v.longitude}
            onChange={(x) => set('longitude', x)}
            min={-180}
            max={180}
            step={0.0001}
            placeholder="-180 to 180"
            error={e['longitude']}
          />
        </div>
        {mapsHref ? (
          <div style={{ marginTop: -6, marginBottom: 14 }}>
            <a
              href={mapsHref}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--dgb-cyan)', fontSize: 11, textDecoration: 'underline' }}
            >
              Look up on Google Maps →
            </a>
          </div>
        ) : null}
        <div id="field-pipeline_status">
          <EnumField
            label="Pipeline status"
            required
            value={v.pipeline_status}
            onChange={(x) => set('pipeline_status', x)}
            options={PIPELINE_STATUSES}
            error={e['pipeline_status']}
          />
        </div>
      </Section>

      {/* SECTION C — Resource (geological) */}
      <Section title="C. Resource (geological)" filledCount={sectionC.filled} totalCount={sectionC.total}>
        <div id="field-resource.total_oz">
          <NumberField
            label="Total resource (oz)"
            required
            value={v.resource.total_oz}
            onChange={(x) => set('resource.total_oz', x)}
            min={0}
            placeholder="e.g. 1000000"
            error={e['resource.total_oz']}
          />
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
          }}
        >
          <div id="field-resource.classification_mix.measured_pct">
            <PercentField
              label="Measured %"
              required
              value={classMix.measured_pct}
              onChange={(x) => set('resource.classification_mix.measured_pct', x)}
              error={e['resource.classification_mix.measured_pct']}
            />
          </div>
          <div id="field-resource.classification_mix.indicated_pct">
            <PercentField
              label="Indicated %"
              required
              value={classMix.indicated_pct}
              onChange={(x) => set('resource.classification_mix.indicated_pct', x)}
              error={e['resource.classification_mix.indicated_pct']}
            />
          </div>
          <div id="field-resource.classification_mix.inferred_pct">
            <PercentField
              label="Inferred %"
              required
              value={classMix.inferred_pct}
              onChange={(x) => set('resource.classification_mix.inferred_pct', x)}
              error={e['resource.classification_mix.inferred_pct']}
            />
          </div>
        </div>
        <div
          id="field-resource.classification_mix"
          style={{
            fontSize: 11,
            marginTop: -4,
            marginBottom: 14,
            color: classOk ? 'var(--dgb-accent)' : 'var(--dgb-red)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          Sum: {classSum.toFixed(3)} / 1.000 {classOk ? '✓' : '(must equal 1.000)'}
        </div>
        <div id="field-resource.ore_grade_gpt">
          <NumberField
            label="Ore grade (g/t)"
            required
            value={v.resource.ore_grade_gpt}
            onChange={(x) => set('resource.ore_grade_gpt', x)}
            min={0}
            step={0.001}
            placeholder="e.g. 1.31"
            error={e['resource.ore_grade_gpt']}
          />
        </div>
        <div id="field-resource.strip_ratio">
          <NumberField
            label="Strip ratio"
            required
            value={v.resource.strip_ratio}
            onChange={(x) => set('resource.strip_ratio', x)}
            min={0}
            placeholder="Waste : ore (e.g. 4.24)"
            error={e['resource.strip_ratio']}
          />
        </div>
        <div id="field-resource.mine_type">
          <EnumField
            label="Mine type"
            required
            value={v.resource.mine_type}
            onChange={(x) => set('resource.mine_type', x)}
            options={MINE_TYPES}
            error={e['resource.mine_type']}
          />
        </div>
      </Section>

      {/* SECTION D — Traditional assumptions */}
      <Section title="D. Traditional assumptions" filledCount={sectionD.filled} totalCount={sectionD.total}>
        <PercentField
          label="Processing recovery"
          value={v.traditional_assumptions.processing_recovery}
          onChange={(x) => set('traditional_assumptions.processing_recovery', x)}
          placeholder="0.88"
        />
        <NumberField
          label="Inferred uplift"
          value={v.traditional_assumptions.inferred_uplift}
          onChange={(x) => set('traditional_assumptions.inferred_uplift', x)}
          min={0}
          max={1}
          step={0.01}
          placeholder="0.8"
          hint="Fraction of inferred ounces upgraded into the M&I pool (typical: 0.8)."
        />
        <NumberField
          label="Resource → reserve conversion"
          value={v.traditional_assumptions.r_to_r_conversion}
          onChange={(x) => set('traditional_assumptions.r_to_r_conversion', x)}
          min={0}
          max={1}
          step={0.01}
          placeholder="0.6"
          hint="Fraction of M&I pool converted to minable Reserves (typical: 0.6)."
        />
        <NumberField
          label="Verification cost (USD)"
          value={v.traditional_assumptions.verification_cost_usd}
          onChange={(x) => set('traditional_assumptions.verification_cost_usd', x)}
          min={0}
          placeholder="Historical drilling/testwork spend"
        />
        <NumberField
          label="Pre-production CapEx (USD)"
          value={v.traditional_assumptions.pre_production_capex_usd}
          onChange={(x) => set('traditional_assumptions.pre_production_capex_usd', x)}
          min={0}
          placeholder="Build-out only — not verification"
        />
        <NumberField
          label="Closure & remediation (USD)"
          value={v.traditional_assumptions.closure_remediation_usd}
          onChange={(x) => set('traditional_assumptions.closure_remediation_usd', x)}
          min={0}
        />
        <OptionalNumberField
          label="Asset-specific AISC ($/oz)"
          value={v.traditional_assumptions.asset_specific_aisc_per_oz}
          onChange={(x) => set('traditional_assumptions.asset_specific_aisc_per_oz', x)}
          min={0}
          placeholder="Leave blank to use industry default"
          hint="Leave blank to use the industry default ($1,676/oz, locked Ch 5)."
        />
      </Section>

      {/* SECTION E — Digital assumptions */}
      <Section title="E. Digital assumptions" filledCount={sectionE.filled} totalCount={sectionE.total}>
        <div id="field-digital_assumptions.submission_pathway">
          <EnumField
            label="Submission pathway"
            required
            value={v.digital_assumptions.submission_pathway}
            onChange={(x) => set('digital_assumptions.submission_pathway', x)}
            options={PATHWAYS}
            error={e['digital_assumptions.submission_pathway']}
          />
        </div>
        <NumberField
          label="Asset acquisition cost (USD)"
          value={v.digital_assumptions.asset_acquisition_cost_usd}
          onChange={(x) => set('digital_assumptions.asset_acquisition_cost_usd', x)}
          min={0}
        />
        <NumberField
          label="Legal & due diligence (USD)"
          value={v.digital_assumptions.legal_due_diligence_usd}
          onChange={(x) => set('digital_assumptions.legal_due_diligence_usd', x)}
          min={0}
        />
        <NumberField
          label="Application fee (USD)"
          value={v.digital_assumptions.application_fee_usd}
          onChange={(x) => set('digital_assumptions.application_fee_usd', x)}
          min={0}
          placeholder="$100,000"
        />
        <NumberField
          label="Deferred acquisition (USD)"
          value={v.digital_assumptions.deferred_acquisition_usd}
          onChange={(x) => set('digital_assumptions.deferred_acquisition_usd', x)}
          min={0}
          hint="Balance paid from token proceeds at the tokenization event (AITC-equivalent)."
        />
        <div id="field-digital_assumptions.royalty_rate_pct">
          <PercentField
            label="Royalty rate"
            required
            value={v.digital_assumptions.royalty_rate_pct}
            onChange={(x) => set('digital_assumptions.royalty_rate_pct', x)}
            error={e['digital_assumptions.royalty_rate_pct']}
          />
        </div>
      </Section>

      {/* SECTION F — Environmental overrides */}
      <Section title="F. Environmental overrides" filledCount={sectionF.filled} totalCount={sectionF.total}>
        <p
          style={{
            fontSize: 11,
            color: 'var(--dgb-source)',
            marginBottom: 12,
            fontStyle: 'italic',
          }}
        >
          Leave any field blank to use the industry default for that metric (Ch 5 benchmark).
        </p>
        <OptionalNumberField
          label="Water (L / oz)"
          value={v.environmental_overrides.water_l_per_oz}
          onChange={(x) => set('environmental_overrides.water_l_per_oz', x)}
          min={0}
        />
        <OptionalNumberField
          label="Diesel (L / oz)"
          value={v.environmental_overrides.diesel_l_per_oz}
          onChange={(x) => set('environmental_overrides.diesel_l_per_oz', x)}
          min={0}
        />
        <OptionalNumberField
          label="Explosives (kg / oz)"
          value={v.environmental_overrides.explosives_kg_per_oz}
          onChange={(x) => set('environmental_overrides.explosives_kg_per_oz', x)}
          min={0}
        />
        <OptionalNumberField
          label="Cyanide (kg / oz)"
          value={v.environmental_overrides.cyanide_kg_per_oz}
          onChange={(x) => set('environmental_overrides.cyanide_kg_per_oz', x)}
          min={0}
        />
        <OptionalNumberField
          label="CO₂ (t / oz)"
          value={v.environmental_overrides.co2_t_per_oz}
          onChange={(x) => set('environmental_overrides.co2_t_per_oz', x)}
          min={0}
        />
      </Section>

      {/* Warnings callout — surfaces business-rule heads-ups before save (does not block save) */}
      {hasWarnings && (
        <div
          style={{
            marginTop: 20,
            padding: '12px 14px',
            background: 'var(--dgb-highlight-bg)',
            border: '1px solid var(--dgb-highlight)',
            borderLeft: '3px solid var(--dgb-highlight)',
            borderRadius: 8,
            fontSize: 11,
            lineHeight: '16px',
            color: 'var(--dgb-ink)',
          }}
        >
          <div
            style={{
              fontSize: 9,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--dgb-highlight)',
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            Heads-up before you save
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {Object.entries(liveWarnings).map(([key, msg]) => (
              <li key={key} style={{ marginBottom: 4 }}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Save bar */}
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          marginTop: hasWarnings ? 12 : 20,
          padding: '12px 14px',
          background: 'var(--dgb-surface)',
          border: '1px solid var(--dgb-rule)',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div style={{ fontSize: 11, color: 'var(--dgb-source)' }}>
          {isValid ? (
            <span style={{ color: 'var(--dgb-accent)' }}>Ready to save.</span>
          ) : (
            <span>
              {Object.keys(liveErrors).length} field{Object.keys(liveErrors).length === 1 ? '' : 's'}{' '}
              still need attention.
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!isValid || state.isSaving}
          onClick={handleSave}
          style={{
            padding: '8px 18px',
            background: isValid ? 'var(--dgb-accent)' : 'var(--dgb-surface-3)',
            color: isValid ? 'var(--dgb-bg)' : 'var(--dgb-source)',
            border: 'none',
            borderRadius: 4,
            fontSize: 13,
            fontWeight: 700,
            cursor: isValid ? 'pointer' : 'not-allowed',
            letterSpacing: '0.02em',
          }}
        >
          {state.isSaving ? 'Saving…' : isEditing ? 'Update deposit' : 'Save deposit'}
        </button>
      </div>
    </div>
  );
}
