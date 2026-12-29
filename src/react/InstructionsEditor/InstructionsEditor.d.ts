import * as React from 'react';

export interface InstructionsEditorProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'value' | 'defaultValue'> {
  /** Heading of the read-only card. */
  fixedTitle: string;
  /** The fixed instruction. */
  fixedText: string;
  /** Note under the fixed instruction. */
  fixedHelp?: React.ReactNode;
  /** Action of the read-only card, e.g. a tertiary Button. */
  fixedAction?: React.ReactNode;
  /** Label of the editable field. */
  label: string;
  value?: string;
  defaultValue?: string;
  help?: React.ReactNode;
  /** Error message. Replaces the help and marks the field invalid. */
  error?: string;
  /** Summary of the collapsible preview. */
  previewTitle: string;
  /** Optional last part of the preview, added by the system. */
  context?: { title: string; text: string };
  /** Shown in place of a blank instruction. */
  emptyText?: string;
}

/** `className` goes to the root; every other native attribute goes to the textarea. */
export declare const InstructionsEditor: React.FC<InstructionsEditorProps>;
export default InstructionsEditor;
