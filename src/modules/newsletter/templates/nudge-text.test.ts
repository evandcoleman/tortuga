import { describe, expect, it } from 'vitest';
import { splitNudgeText } from './nudge-text';

describe('splitNudgeText', () => {
  it('splits portal and request placeholders while preserving surrounding text', () => {
    expect(splitNudgeText('Browse {portal} or {request}.')).toEqual([
      { type: 'text', value: 'Browse ' },
      { type: 'placeholder', value: 'portal' },
      { type: 'text', value: ' or ' },
      { type: 'placeholder', value: 'request' },
      { type: 'text', value: '.' },
    ]);
  });

  it('leaves unrecognized brace text untouched', () => {
    expect(splitNudgeText('Use {other} with {portal}.')).toEqual([
      { type: 'text', value: 'Use {other} with ' },
      { type: 'placeholder', value: 'portal' },
      { type: 'text', value: '.' },
    ]);
  });
});
