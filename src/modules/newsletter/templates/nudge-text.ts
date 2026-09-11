export type NudgeTextPart =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'placeholder'; readonly value: 'portal' | 'request'; readonly label?: string };

const PLACEHOLDER_PATTERN = /(\{(?:portal|request)(?::[^}]*)?\})/g;
const PLACEHOLDER_PARSER = /^\{(portal|request)(?::([^}]*))?\}$/;

/** Splits recognized nudge placeholders from literal text without interpreting other brace text. */
export function splitNudgeText(text: string): readonly NudgeTextPart[] {
  return text
    .split(PLACEHOLDER_PATTERN)
    .filter(part => part.length > 0)
    .map(part => {
      const match = PLACEHOLDER_PARSER.exec(part);
      if (!match) return { type: 'text', value: part } as const;
      const value = match[1] as 'portal' | 'request';
      return match[2] === undefined
        ? ({ type: 'placeholder', value } as const)
        : ({ type: 'placeholder', value, label: match[2] } as const);
    });
}
