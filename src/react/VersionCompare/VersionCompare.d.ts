import * as React from 'react';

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

export interface VersionCompareLabels {
  from: string;
  to: string;
  close: string;
  part: string;
  change: string;
  changed: string;
  added: string;
  removed: string;
  same: string;
  notPresent: string;
  loading: string;
  noDifferences: string;
  retry: string;
  restore: string;
  restoreNotice: string;
  confirmRestore: string;
}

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

/** Two versions of already compared parts. Does not compute a diff. */
export declare const VersionCompare: React.FC<VersionCompareProps>;
export default VersionCompare;
