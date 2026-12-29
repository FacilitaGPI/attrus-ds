import * as React from 'react';
import { Button } from '../Button/Button';
import { Callout } from '../Callout/Callout';
import { Select } from '../Input/Input';
import { Pill, type PillTone } from '../Pill/Pill';
import { Skeleton, SkeletonGroup } from '../Skeleton/Skeleton';

/**
 * ATTRUS VersionCompare — typed wrapper over `.version-compare`
 * (preview/version-compare.html). It shows parts that were already
 * compared; it never computes a diff.
 */

export type VersionChange = 'changed' | 'added' | 'removed' | 'same';

export interface VersionPart {
  /** React key. Default: name. */
  id?: string;
  /** Name of the part, the row header. */
  name: string;
  /** Value in the older version. Ignored when change is 'added'. */
  before?: React.ReactNode;
  /** Value in the newer version. Ignored when change is 'removed'; 'same' shows it on both sides. */
  after?: React.ReactNode;
  change: VersionChange;
}

const LABELS = {
  from: 'From',
  to: 'To',
  close: 'Close',
  part: 'Part',
  change: 'Change',
  changed: 'Changed',
  added: 'Added',
  removed: 'Removed',
  same: 'Same',
  notPresent: 'Not present',
  loading: 'Loading comparison',
  noDifferences: 'No differences between these versions.',
  retry: 'Try again',
  restore: 'Restore',
  restoreNotice: 'Restoring saves the old content as a new version, which needs approval.',
  confirmRestore: 'Confirm restore',
};

export type VersionCompareLabels = typeof LABELS;

export interface VersionCompareProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  versions: Array<{ value: string; label: string }>;
  /** Older version (the one restored). */
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  parts: VersionPart[];
  /** Hide the parts that did not change. Default false (full content). */
  onlyDifferences?: boolean;
  loading?: boolean;
  /** Message shown instead of the comparison. */
  error?: React.ReactNode;
  onRetry?: () => void;
  /** Shows a close button beside the selects. */
  onClose?: () => void;
  /** Called after the user confirms. Without it (and without a reason), or without differences, there is no restore. */
  onRestore?: () => void;
  /** Disables restore and says why. */
  restoreDisabledReason?: string;
  labels?: Partial<VersionCompareLabels>;
}

const TONES: Record<VersionChange, PillTone> = { changed: 'warning', added: 'success', removed: 'danger', same: 'neutral' };

export const VersionCompare: React.FC<VersionCompareProps> = ({
  title, versions, from, to, onFromChange, onToChange, parts, onlyDifferences = false, loading = false,
  error, onRetry, onClose, onRestore, restoreDisabledReason, labels, className, ...rest
}) => {
  const t = { ...LABELS, ...labels };
  const id = React.useId();
  const titleId = id + 'title';
  const reasonId = id + 'reason';
  const labelOf = (value: string) => versions.find((v) => v.value === value)?.label ?? value;
  const ready = !loading && error == null;
  const differs = parts.some((p) => p.change !== 'same');
  const restorable = ready && differs;
  const showTable = ready && parts.length > 0 && (differs || !onlyDifferences);

  const value = (node: React.ReactNode, mark?: 'del' | 'ins') => {
    const Mark = mark ?? React.Fragment;
    return (
      <div className="version-compare-value">
        <Mark>
          {mark ? <span className="sr-only">{(mark === 'del' ? t.removed : t.added) + ': '}</span> : null}
          {node}
        </Mark>
      </div>
    );
  };
  const absent = (
    <div className="version-compare-value">
      <span aria-hidden="true">—</span>
      <span className="sr-only">{t.notPresent}</span>
    </div>
  );
  const select = (label: string, current: string, onChange: (v: string) => void) => (
    <Select label={label} inputSize="sm" value={current} onChange={(e) => onChange(e.target.value)}>
      {versions.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
    </Select>
  );

  return (
    <section
      className={['card', 'version-compare', onlyDifferences ? 'is-differences-only' : '', className || ''].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      {...rest}
    >
      <div className="card-header">
        <h3 className="card-header-title" id={titleId}>{title}</h3>
        <div className="version-compare-controls">
          {select(t.from, from, onFromChange)}
          {select(t.to, to, onToChange)}
          {onClose ? <Button variant="tertiary" size="sm" onClick={onClose}>{t.close}</Button> : null}
        </div>
      </div>

      {loading ? (
        <SkeletonGroup label={t.loading} className="version-compare-state">
          <Skeleton lines={4} />
        </SkeletonGroup>
      ) : error != null ? (
        <div className="version-compare-state">
          <Callout tone="danger" actions={onRetry ? <Button variant="secondary" size="sm" onClick={onRetry}>{t.retry}</Button> : undefined}>
            {error}
          </Callout>
        </div>
      ) : !differs ? (
        <div className="version-compare-state" role="status">{t.noDifferences}</div>
      ) : null}

      {showTable ? (
        <div className="dt-responsive">
          <table className="dt" aria-labelledby={titleId}>
            <thead>
              <tr>
                <th scope="col">{t.part}</th>
                <th scope="col">{labelOf(from)}</th>
                <th scope="col">{labelOf(to)}</th>
                <th scope="col">{t.change}</th>
              </tr>
            </thead>
            <tbody>
              {parts.map((p) => (
                <tr key={p.id ?? p.name} data-change={p.change}>
                  <th scope="row">{p.name}</th>
                  <td className="version-compare-cell" data-label={labelOf(from)}>
                    {p.change === 'added' ? absent
                      : p.change === 'same' ? value(p.after)
                      : value(p.before, 'del')}
                  </td>
                  <td className="version-compare-cell" data-label={labelOf(to)}>
                    {p.change === 'removed' ? absent : value(p.after, p.change === 'same' ? undefined : 'ins')}
                  </td>
                  <td data-label={t.change}><Pill tone={TONES[p.change]}>{t[p.change]}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {restorable && restoreDisabledReason != null ? (
        <div className="card-footer version-compare-restore">
          <Button variant="secondary" size="sm" disabled aria-describedby={reasonId}>{t.restore} {labelOf(from)}</Button>
          <p id={reasonId}>{restoreDisabledReason}</p>
        </div>
      ) : restorable && onRestore ? (
        <div className="card-footer version-compare-restore">
          {/* key: an open confirmation must not carry over to another version */}
          <details key={from}>
            <summary className="btn btn-secondary btn-sm">{t.restore} {labelOf(from)}</summary>
            <p>{t.restoreNotice}</p>
            <Button
              size="sm"
              onClick={(e) => {
                // Closing first makes a second click impossible.
                const details = e.currentTarget.closest('details')!;
                details.open = false;
                details.querySelector('summary')!.focus();
                onRestore();
              }}
            >
              {t.confirmRestore}
            </Button>
          </details>
        </div>
      ) : null}
    </section>
  );
};

export default VersionCompare;
