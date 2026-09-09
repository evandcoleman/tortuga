import { describe, it, expect } from 'vitest';
import { resolveBlocks, resolveItemDisplay, posterScaleFactor, buildLibrarySections } from './resolve';
import { DEFAULT_BLOCK_ORDER, type BlockId } from './schema';
import type { EnrichedItem } from '../types';

const item = (libraryName: string, guid: string): EnrichedItem =>
  ({ guid, libraryName } as unknown as EnrichedItem);

describe('resolveBlocks', () => {
  it('returns the default order all-enabled when undefined', () => {
    expect(resolveBlocks()).toEqual(DEFAULT_BLOCK_ORDER.map(id => ({ id, enabled: true })));
  });
  it('respects a provided order and appends any missing blocks as enabled', () => {
    const r = resolveBlocks([{ id: 'footer', enabled: true }, { id: 'header', enabled: false }]);
    expect(r[0]).toEqual({ id: 'footer', enabled: true });
    expect(r[1]).toEqual({ id: 'header', enabled: false });
    expect(r.map(b => b.id).sort()).toEqual([...DEFAULT_BLOCK_ORDER].sort()); // all present
  });

  it('inserts a newly introduced block kind after libraries, before freeform, for a stored list that predates it', () => {
    const stored: { id: BlockId; enabled: boolean }[] = [
      { id: 'header', enabled: true },
      { id: 'intro', enabled: true },
      { id: 'libraries', enabled: true },
      { id: 'freeform', enabled: true },
      { id: 'actions', enabled: true },
      { id: 'footer', enabled: true },
    ];
    const r = resolveBlocks(stored);
    expect(r.map(b => b.id)).toEqual(['header', 'nudge', 'intro', 'libraries', 'leaving', 'freeform', 'actions', 'footer']);
    expect(r.find(b => b.id === 'leaving')).toEqual({ id: 'leaving', enabled: true });
  });

  it('defaults to the leaving block enabled, positioned after libraries and before freeform', () => {
    const r = resolveBlocks();
    expect(r.map(b => b.id)).toEqual([...DEFAULT_BLOCK_ORDER]);
    expect(r[r.map(b => b.id).indexOf('libraries') + 1]).toEqual({ id: 'leaving', enabled: true });
  });

  it('inserts a stored-order-missing nudge after header, enabled by default', () => {
    const stored = [
      { id: 'header' as BlockId, enabled: true },
      { id: 'intro' as BlockId, enabled: true },
      { id: 'libraries' as BlockId, enabled: true },
      { id: 'leaving' as BlockId, enabled: true },
      { id: 'freeform' as BlockId, enabled: true },
      { id: 'actions' as BlockId, enabled: true },
      { id: 'footer' as BlockId, enabled: true },
    ];
    const r = resolveBlocks(stored);
    expect(r.slice(0, 3)).toEqual([
      { id: 'header', enabled: true },
      { id: 'nudge', enabled: true },
      { id: 'intro', enabled: true },
    ]);
  });
});

describe('resolveItemDisplay', () => {
  it('defaults to all-shown, md, null overview cap', () => {
    expect(resolveItemDisplay()).toEqual({
      showPoster: true, showRating: true, showOverview: true, overviewMaxChars: null, posterScale: 'md',
    });
  });
  it('maps snake_case config to camelCase resolved', () => {
    const r = resolveItemDisplay({ show_poster: false, overview_max_chars: 100, poster_scale: 'lg' });
    expect(r).toEqual({ showPoster: false, showRating: true, showOverview: true, overviewMaxChars: 100, posterScale: 'lg' });
  });
});

describe('posterScaleFactor', () => {
  it('maps scale tokens to multipliers', () => {
    expect(posterScaleFactor('sm')).toBeCloseTo(0.75);
    expect(posterScaleFactor('md')).toBe(1);
    expect(posterScaleFactor('lg')).toBeCloseTo(1.3);
  });
});

describe('buildLibrarySections', () => {
  const items = [item('Movies', 'a'), item('TV', 'b'), item('Movies', 'c'), item('Music', 'd')];

  it('groups by library in first-seen order when no rules', () => {
    const s = buildLibrarySections(items);
    expect(s.map(x => x.name)).toEqual(['Movies', 'TV', 'Music']);
    expect(s.map(x => x.title)).toEqual(['Movies', 'TV', 'Music']);
    expect(s[0].items).toHaveLength(2);
  });
  it('orders by rules, renames, hides, caps, and appends unlisted', () => {
    const s = buildLibrarySections(items, [
      { name: 'Music', enabled: true, title: 'Tunes' },
      { name: 'TV', enabled: false },
      { name: 'Movies', enabled: true, max_items: 1, layout: 'gallery' },
    ]);
    expect(s.map(x => x.name)).toEqual(['Music', 'Movies']); // TV hidden, listed order, no unlisted left
    expect(s[0].title).toBe('Tunes');
    expect(s[1].items).toHaveLength(1);     // capped
    expect(s[1].totalCount).toBe(2);        // true count unaffected by the cap
    expect(s[1].layoutId).toBe('gallery');
  });

  it('applies rule max_items by default (email variant)', () => {
    const s = buildLibrarySections(items, [{ name: 'Movies', enabled: true, max_items: 1 }]);
    const movies = s.find(x => x.name === 'Movies')!;
    expect(movies.items).toHaveLength(1);
    expect(movies.totalCount).toBe(2);
  });

  it('ignores rule max_items when applyRuleCaps is false (web variant), but keeps true totalCount', () => {
    const s = buildLibrarySections(items, [{ name: 'Movies', enabled: true, max_items: 1 }], { applyRuleCaps: false });
    const movies = s.find(x => x.name === 'Movies')!;
    expect(movies.items).toHaveLength(2);
    expect(movies.totalCount).toBe(2);
  });
});
