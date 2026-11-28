import type { ReactNode } from 'react';

/**
 * Replace `{name}` tokens in a message. Kept deliberately small: a translator
 * can move a token to fit the grammar, and no message ever becomes code.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  // The same rule as lib/i18n/messages.ts, kept local so the client tool does
  // not pull all twelve message files into its bundle for one helper.
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * A hero title with one emphasised phrase. The message is written as
 * "QR codes that {emphasis}." so a translation can move the emphasis instead of
 * being locked to English word order.
 */
export function Emphasis({ text, emphasis }: { text: string; emphasis: string }): ReactNode {
  const parts = text.split('{emphasis}');
  if (parts.length < 2) return text;
  return (
    <>
      {parts[0]}
      <em>{emphasis}</em>
      {parts.slice(1).join('')}
    </>
  );
}
