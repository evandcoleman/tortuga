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

  it('parses a portal placeholder with a custom label', () => {
    expect(splitNudgeText('Browse {portal:Browse the library}.')).toEqual([
      { type: 'text', value: 'Browse ' },
      { type: 'placeholder', value: 'portal', label: 'Browse the library' },
      { type: 'text', value: '.' },
    ]);
  });

  it('preserves an empty custom label for fallback at render time', () => {
    expect(splitNudgeText('{portal:}')).toEqual([
      { type: 'placeholder', value: 'portal', label: '' },
    ]);
  });

  it('splits mixed bare and labeled placeholders', () => {
    expect(splitNudgeText('{portal} or {request:ask for something}')).toEqual([
      { type: 'placeholder', value: 'portal' },
      { type: 'text', value: ' or ' },
      { type: 'placeholder', value: 'request', label: 'ask for something' },
    ]);
  });

  it('parses labels with spaces and punctuation', () => {
    expect(splitNudgeText('{request:Ask for a movie, show, or more!}')).toEqual([
      { type: 'placeholder', value: 'request', label: 'Ask for a movie, show, or more!' },
    ]);
  });
});
