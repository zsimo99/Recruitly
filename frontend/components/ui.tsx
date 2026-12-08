'use client';

import { LoaderCircle } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import {
  useId,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import type { CompanyStatus, JobStatus, Stage } from '@/lib/api';
import { avatarGradient, initials } from '@/lib/format';
import { COMPANY_STATUS_META, JOB_STATUS_META, STAGE_META } from '@/lib/stages';

export const cls = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const EASE = [0.22, 1, 0.36, 1] as const;

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';
const btnClass = (variant: Variant, size: Size, className?: string) =>
  cls('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, className);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant = 'secondary', size = 'md', loading, icon, iconRight, children, className, disabled, type = 'button', ref, ...rest }: ButtonProps) {
  return (
    <button ref={ref} type={type} className={btnClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <LoaderCircle className="spin" size={16} aria-hidden /> : icon}
      {children !== undefined && <span>{children}</span>}
      {iconRight}
    </button>
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

export function ButtonLink({ variant = 'secondary', size = 'md', icon, iconRight, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link className={btnClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </Link>
  );
}

interface FieldBase {
  label: string;
  hint?: ReactNode;
  error?: string;
}

export function Input({ label, hint, error, icon, trailing, hideLabel, id, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & FieldBase & { icon?: ReactNode; trailing?: ReactNode; hideLabel?: boolean }) {
  const auto = useId();
  const inputId = id ?? auto;
  const noteId = `${inputId}-note`;
  return (
    <div className={cls('field', error && 'has-error', className)}>
      <label htmlFor={inputId} className={hideLabel ? 'sr-only' : 'label'}>{label}</label>
      <div className="control">
        {icon && <span className="control-icon" aria-hidden>{icon}</span>}
        <input
          id={inputId}
          className={cls('input', !!icon && 'with-icon', !!trailing && 'with-trailing')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? noteId : undefined}
          {...rest}
        />
        {trailing && <span className="control-trailing">{trailing}</span>}
      </div>
      {(error || hint) && <p id={noteId} className={error ? 'field-error' : 'hint'}>{error ?? hint}</p>}
    </div>
  );
}

export function Textarea({ label, hint, error, id, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldBase) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cls('field', error && 'has-error', className)}>
      <label htmlFor={inputId} className="label">{label}</label>
      <textarea id={inputId} className="textarea" aria-invalid={error ? true : undefined} {...rest} />
      {(error || hint) && <p className={error ? 'field-error' : 'hint'}>{error ?? hint}</p>}
    </div>
  );
}

export function Select({ label, hint, hideLabel, id, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & FieldBase & { hideLabel?: boolean }) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cls('field', className)}>
      <label htmlFor={inputId} className={hideLabel ? 'sr-only' : 'label'}>{label}</label>
      <select id={inputId} className="select" {...rest}>{children}</select>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Badge({ color, children, className }: { color?: string; children: ReactNode; className?: string }) {
  return (
    <span className={cls('badge', className)}>
      {color && <span className="badge-dot" style={{ background: color, color }} aria-hidden />}
      {children}
    </span>
  );
}

export const StageBadge = ({ stage }: { stage: Stage }) => <Badge color={STAGE_META[stage].color}>{STAGE_META[stage].label}</Badge>;
export const CompanyStatusBadge = ({ status }: { status: CompanyStatus }) => (
  <Badge color={COMPANY_STATUS_META[status].color}>{COMPANY_STATUS_META[status].label}</Badge>
);
export const JobStatusBadge = ({ status }: { status: JobStatus }) => <Badge color={JOB_STATUS_META[status].color}>{JOB_STATUS_META[status].label}</Badge>;

export function Avatar({ name, size = 36, square }: { name: string; size?: number; square?: boolean }) {
  return (
    <span
      className={cls('avatar', square && 'square')}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: avatarGradient(name) }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export const Skeleton = ({ width = '100%', height = 16, radius }: { width?: number | string; height?: number | string; radius?: number }) => (
  <span className="skeleton" style={{ width, height, borderRadius: radius }} aria-hidden />
);

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <motion.div className="empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </motion.div>
  );
}

export function Alert({ tone = 'error', icon, children }: { tone?: 'error' | 'info' | 'warning'; icon?: ReactNode; children: ReactNode }) {
  return (
    <motion.div role={tone === 'error' ? 'alert' : 'status'} className={`alert alert-${tone}`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
      {icon}
      <div>{children}</div>
    </motion.div>
  );
}

export function Segmented<T extends string>({ id, options, value, onChange, label }: {
  id: string;
  label: string;
  options: { value: NoInfer<T>; label: ReactNode; count?: number }[];
  value: T;
  onChange(value: NoInfer<T>): void;
}) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className="segmented-item" onClick={() => onChange(o.value)}>
          {o.value === value && <motion.span layoutId={`seg-${id}`} className="segmented-pill" transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }} />}
          <span className="segmented-label">
            {o.label}
            {o.count !== undefined && <span className="segmented-count">{o.count}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange(v: boolean): void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" disabled={disabled} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}
