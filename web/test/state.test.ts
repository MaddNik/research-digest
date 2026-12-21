import { act, renderHook } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RT_KEY, readLists, toggleList, useLists, _resetListsMemory } from '../src/lib/bookmarks';
import { parseQuery, serializeQuery, useListState, useParam } from '../src/lib/urlState';
import { navigate } from '../src/routes';

/* ---------- bookmarks ---------- */

// The old Chirpy store as `_includes/bookmarks-js.html` writes it: tags are arrays.
const OLD = {
  toread: {
    '/research-digest/posts/x/': { title: 'Paper X', url: '/research-digest/posts/x/', cat: 'PQC', kind: '', tags: ['ml-kem', 'fpga'] },
    'https://github.com/example/tool': { title: 'A tool', url: 'https://github.com/example/tool', cat: 'FHE', kind: 'Tool', tags: [] },
  },
  saved: {
    '/research-digest/summaries/tfhe-deep/': {
      title: 'TFHE deep dive',
      url: '/research-digest/summaries/tfhe-deep/',
      cat: 'FHE',
      kind: 'Deep Summary',
      tags: ['tfhe'],
      note: 'unknown field kept',
    },
  },
};

describe('rt_lists bookmarks', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetListsMemory();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    _resetListsMemory();
  });

  it('reads the old Chirpy shape back unchanged', () => {
    localStorage.setItem(RT_KEY, JSON.stringify(OLD));
    expect(readLists()).toEqual(OLD);
  });

  it('toggle adds then removes, keeping other items and unknown fields', () => {
    localStorage.setItem(RT_KEY, JSON.stringify(OLD));
    const item = { id: '/research-digest/posts/y/', title: 'Paper Y', url: '/research-digest/posts/y/', cat: 'Photonics', kind: '', tags: ['lidar'] };
    const added = toggleList('saved', item);
    expect(added.saved['/research-digest/posts/y/']).toEqual({ title: 'Paper Y', url: '/research-digest/posts/y/', cat: 'Photonics', kind: '', tags: ['lidar'] });
    expect(JSON.parse(localStorage.getItem(RT_KEY)!).saved['/research-digest/posts/y/'].title).toBe('Paper Y');
    expect(added.saved['/research-digest/summaries/tfhe-deep/']).toEqual(OLD.saved['/research-digest/summaries/tfhe-deep/']);
    const removed = toggleList('saved', item);
    expect(removed).toEqual(OLD);
    expect(JSON.parse(localStorage.getItem(RT_KEY)!)).toEqual(OLD);
  });

  it('adding to one list moves the item out of the other, as the old code does', () => {
    localStorage.setItem(RT_KEY, JSON.stringify(OLD));
    const id = '/research-digest/posts/x/';
    const r = toggleList('saved', { id, ...OLD.toread[id] });
    expect(r.toread[id]).toBeUndefined();
    expect(r.saved[id]).toEqual(OLD.toread[id]);
  });

  it('invalid JSON reads as empty lists', () => {
    localStorage.setItem(RT_KEY, '{not json');
    expect(readLists()).toEqual({ toread: {}, saved: {} });
    localStorage.setItem(RT_KEY, 'null');
    expect(readLists()).toEqual({ toread: {}, saved: {} });
    localStorage.setItem(RT_KEY, '[1,2]');
    expect(readLists()).toEqual({ toread: {}, saved: {} });
  });

  it('a throwing localStorage does not throw; the change lives in memory for the session', () => {
    const boom = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('localStorage', { getItem: boom, setItem: boom, removeItem: boom, clear: boom, key: boom, length: 0 });
    expect(() => readLists()).not.toThrow();
    expect(readLists()).toEqual({ toread: {}, saved: {} });
    const item = { id: '/research-digest/posts/z/', title: 'Z', url: '/research-digest/posts/z/', cat: 'FHE', kind: '', tags: [] };
    let r: ReturnType<typeof toggleList> | undefined;
    expect(() => (r = toggleList('toread', item))).not.toThrow();
    expect(r!.toread['/research-digest/posts/z/'].title).toBe('Z');
    expect(readLists().toread['/research-digest/posts/z/'].title).toBe('Z');
  });

  it('useLists updates on toggle and on a storage event from another tab', () => {
    const { result } = renderHook(() => useLists());
    expect(result.current[0]).toEqual({ toread: {}, saved: {} });
    act(() => {
      result.current[1]('toread', { id: '/research-digest/posts/x/', title: 'X', url: '/research-digest/posts/x/', cat: 'PQC', kind: '', tags: [] });
    });
    expect(Object.keys(result.current[0].toread)).toEqual(['/research-digest/posts/x/']);
    act(() => {
      localStorage.setItem(RT_KEY, JSON.stringify(OLD));
      window.dispatchEvent(new StorageEvent('storage', { key: RT_KEY }));
    });
    expect(result.current[0]).toEqual(OLD);
  });
});

/* ---------- URL list state ---------- */

describe('URL list state', () => {
  beforeEach(() => {
    history.replaceState(null, '', '/research-digest/archive/');
  });

  it('omits defaults', () => {
    expect(serializeQuery(parseQuery('', 'archive'), 'archive', '')).toBe('');
    const q = parseQuery('', 'archive');
    expect(q).toMatchObject({ q: '', sort: 'new', group: 'month', pre: 'last4', from: '', to: '', dens: 'compact', pills: {}, pg: {}, shut: {} });
  });

  it('round-trips q, pre, from, to, pg, pills and shut, keeping other parameters', () => {
    const q = { ...parseQuery('', 'archive'), q: 'C++ (FPGA)', pre: '', from: '2026-10-01', to: '2026-11-30', pg: { '2026-11': 2 }, pills: { pill: 'PQC', tag: 'ml-kem' }, shut: { '2026-10': true, 'a,b': true } };
    const s = serializeQuery(q, 'archive', '?paper=abc');
    expect(s.startsWith('?paper=abc&')).toBe(true);
    expect(parseQuery(s, 'archive')).toEqual(q);
  });

  it('ignores unknown and malformed parameters and drops invalid dates', () => {
    const q = parseQuery('?from=2026-02-30&to=nope&sort=bogus&dens=huge&pg.x=-1&pg.y=abc&pill.nokey=1&zzz=1&shut=%E0%A4%A', 'archive');
    expect(q).toMatchObject({ from: '', to: '', sort: 'new', dens: 'compact', pg: {}, pills: {} });
  });

  it('useListState round-trips through location.search; typing replaces, filters push', () => {
    history.replaceState(null, '', '/research-digest/archive/?paper=abc');
    const push = vi.spyOn(history, 'pushState');
    const replace = vi.spyOn(history, 'replaceState');
    const { result } = renderHook(() => useListState('archive'));
    act(() => result.current[1]({ q: 'tfhe' }));
    expect(replace).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
    act(() => result.current[1]({ pre: '', from: '2026-10-01', to: '2026-11-30', pg: { '2026-11': 1 } }));
    expect(push).toHaveBeenCalledTimes(1);
    const params = new URLSearchParams(location.search);
    expect(params.get('paper')).toBe('abc');
    expect(params.get('q')).toBe('tfhe');
    expect(params.get('pre')).toBe('');
    expect(params.get('from')).toBe('2026-10-01');
    expect(params.get('to')).toBe('2026-11-30');
    expect(params.get('pg.2026-11')).toBe('1');
    expect(result.current[0]).toMatchObject({ q: 'tfhe', pre: '', from: '2026-10-01', to: '2026-11-30', pg: { '2026-11': 1 } });
    // A fresh mount reads the same state from the URL.
    const again = renderHook(() => useListState('archive'));
    expect(again.result.current[0]).toEqual(result.current[0]);
    push.mockRestore();
    replace.mockRestore();
  });

  it('an in-app navigate to the same path with a new query re-reads the URL (list state and page parameters)', () => {
    const scroll = window.scrollTo;
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    const list = renderHook(() => useListState('archive'));
    const view = renderHook(() => useParam('view', ['a', 'b'] as const, 'a'));
    act(() => navigate('/research-digest/archive/?q=linked&view=b'));
    expect(list.result.current[0].q).toBe('linked');
    expect(view.result.current[0]).toBe('b');
    window.scrollTo = scroll;
  });

  it('back (popstate) re-reads the URL', () => {
    const { result } = renderHook(() => useListState('archive'));
    act(() => {
      history.replaceState(null, '', '/research-digest/archive/?q=back');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current[0].q).toBe('back');
  });

  it('typing a search resets the group pages with replaceState; a pill change resets them with pushState', () => {
    history.replaceState(null, '', '/research-digest/archive/?pg.x=2&paper=abc');
    const push = vi.spyOn(history, 'pushState');
    const replace = vi.spyOn(history, 'replaceState');
    const { result } = renderHook(() => useListState('archive'));
    expect(result.current[0].pg).toEqual({ x: 2 });
    act(() => result.current[1]({ q: 'tfhe' }));
    expect(new URLSearchParams(location.search).has('pg.x')).toBe(false);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
    expect(result.current[0].pg).toEqual({});

    history.replaceState(null, '', '/research-digest/archive/?pg.x=2&paper=abc');
    replace.mockClear();
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    act(() => result.current[1]({ pills: { pill: 'PQC' } }));
    const params = new URLSearchParams(location.search);
    expect(params.has('pg.x')).toBe(false);
    expect(params.get('pill.pill')).toBe('PQC');
    expect(params.get('paper')).toBe('abc');
    expect(push).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();

    // A patch that sets pg itself keeps it.
    act(() => result.current[1]({ pills: { pill: 'FHE' }, pg: { y: 3 } }));
    expect(new URLSearchParams(location.search).get('pg.y')).toBe('3');
    push.mockRestore();
    replace.mockRestore();
  });

  it('a link with from or to but no pre opens a custom window', () => {
    expect(parseQuery('?from=2026-10-01&to=2026-11-30', 'archive')).toMatchObject({ pre: '', from: '2026-10-01', to: '2026-11-30' });
    expect(parseQuery('?to=2026-11-30', 'archive')).toMatchObject({ pre: '', to: '2026-11-30' });
    expect(parseQuery('?pre=last8&from=2026-10-01', 'archive').pre).toBe('last8');
    expect(parseQuery('', 'archive').pre).toBe('last4');
  });
});
