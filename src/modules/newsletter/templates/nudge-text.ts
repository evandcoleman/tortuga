export type NudgeTextPart =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'placeholder'; readonly value: 'portal' | 'request' };

const PLACEHOLDER_PATTERN = /(\{portal\}|\{request\})/g;

/** Splits recognized nudge placeholders from literal text without interpreting other brace text. */
export function splitNudgeText(text: string): readonly NudgeTextPart[] {
  return text
    .split(PLACEHOLDER_PATTERN)
    .filter(part => part.length > 0)
    .map(part => {
      if (part === '{portal}') return { type: 'placeholder', value: 'portal' } as const;
      if (part === '{request}') return { type: 'placeholder', value: 'request' } as const;
      return { type: 'text', value: part } as const;
    });
}
