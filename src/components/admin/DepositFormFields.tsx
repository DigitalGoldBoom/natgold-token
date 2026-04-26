// Reusable typed field components for the DepositForm.
// All inputs share a consistent label / hint / error pattern.
import type { ChangeEvent, ReactNode } from 'react';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--dgb-source)',
  marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  background: 'var(--dgb-surface-3)',
  color: 'var(--dgb-ink)',
  border: '1px solid var(--dgb-rule)',
  borderRadius: 4,
  fontSize: 13,
  fontFamily: "'Inter', sans-serif",
  outline: 'none',
};

const errorStyle: React.CSSProperties = {
  color: 'var(--dgb-red)',
  fontSize: 11,
  marginTop: 4,
};

const hintStyle: React.CSSProperties = {
  color: 'var(--dgb-source)',
  fontSize: 11,
  marginTop: 4,
  fontStyle: 'italic',
};

function Required() {
  return <span style={{ color: 'var(--dgb-red)', marginLeft: 2 }}>*</span>;
}

function FieldShell({
  label,
  required,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label htmlFor={htmlFor} style={labelStyle}>
        {label}
        {required ? <Required /> : null}
      </label>
      {children}
      {error ? <div style={errorStyle}>{error}</div> : hint ? <div style={hintStyle}>{hint}</div> : null}
    </div>
  );
}

// ---- Text ----

export function TextField(props: {
  id?: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const { id, label, value, onChange, required, placeholder, hint, error, multiline, rows } = props;
  return (
    <FieldShell label={label} required={required} hint={hint} error={error} htmlFor={id}>
      {multiline ? (
        <textarea
          id={id}
          style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }}
          rows={rows ?? 3}
          value={value}
          placeholder={placeholder}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          style={inputStyle}
          value={value}
          placeholder={placeholder}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

// ---- Number (required-ish; empty string treated as 0) ----

export function NumberField(props: {
  id?: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  required?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  const { id, label, value, onChange, required, placeholder, hint, error, min, max, step } = props;
  return (
    <FieldShell label={label} required={required} hint={hint} error={error} htmlFor={id}>
      <input
        id={id}
        type="number"
        style={inputStyle}
        value={Number.isFinite(value) ? value : 0}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step ?? 'any'}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const raw = e.target.value;
          if (raw === '') {
            onChange(0);
            return;
          }
          const parsed = Number(raw);
          onChange(Number.isFinite(parsed) ? parsed : 0);
        }}
      />
    </FieldShell>
  );
}

// ---- Optional number (null when blank — used for environmental overrides + asset_specific_aisc) ----

export function OptionalNumberField(props: {
  id?: string;
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  const { id, label, value, onChange, placeholder, hint, error, min, max, step } = props;
  // Local string state isn't necessary because React will reflect the parent value
  // and an empty string at the input level maps to null in onChange.
  const display = value === null || value === undefined ? '' : String(value);
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id}>
      <input
        id={id}
        type="number"
        style={inputStyle}
        value={display}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step ?? 'any'}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const raw = e.target.value;
          if (raw === '') {
            onChange(null);
            return;
          }
          const parsed = Number(raw);
          onChange(Number.isFinite(parsed) ? parsed : null);
        }}
      />
    </FieldShell>
  );
}

// ---- Percent (0–1, presented as 0–1 in the input) ----

export function PercentField(props: {
  id?: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  required?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
}) {
  // Same shape as NumberField but constrained to 0..1 via min/max + step 0.01.
  return (
    <NumberField
      {...props}
      min={0}
      max={1}
      step={0.01}
      hint={
        props.hint ??
        'Decimal between 0 and 1 (e.g. 0.06 for 6%).'
      }
    />
  );
}

// ---- Enum (select) ----

export function EnumField<T extends string>(props: {
  id?: string;
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string }[];
  required?: boolean;
  hint?: ReactNode;
  error?: string;
}) {
  const { id, label, value, onChange, options, required, hint, error } = props;
  return (
    <FieldShell label={label} required={required} hint={hint} error={error} htmlFor={id}>
      <select
        id={id}
        style={inputStyle}
        value={value}
        onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
