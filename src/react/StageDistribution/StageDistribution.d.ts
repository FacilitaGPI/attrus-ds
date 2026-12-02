import * as React from 'react';
export interface StageDistributionStage { key: string; count: number; }
export interface StageDistributionProps { stages: StageDistributionStage[]; color: string; label?: string; className?: string; }
/** Compact funnel: width by count, key + count under each part, shaded 100% → 32%.
    Width rule (L-54): a column is never narrower than its label ("key count"); the
    count proportion applies above that minimum. If all labels together exceed the
    container, the strip scrolls horizontally rather than overlapping. */
export declare const StageDistribution: React.FC<StageDistributionProps>;
export default StageDistribution;
