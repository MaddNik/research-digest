import { describe, expect, it } from 'vitest';
import { nextConferenceRows } from '../src/pages/common';
import { index, installSiteHooks } from './siteHarness';

installSiteHooks();

const conf = (prefix: string) => index.confs.find((c) => c.name.startsWith(prefix))!;

describe('next conferences side rows', () => {
  it('an event in progress shows 0 and NOW, with "until <end date>" in the sub line', () => {
    const vlsid = conf('VLSID 2027');
    const rows = nextConferenceRows(index.confs, '2027-01-03', '#E8C11C');
    expect(rows[0]).toMatchObject({ big: 0, unit: 'NOW', main: 'VLSID 2027', sub: vlsid.location + ' / until 6 Jan 2027' });
    expect(rows[1]).toMatchObject({ big: 22, unit: 'DAYS', main: 'ASP-DAC 2027' });
  });

  it('the first day counts as in progress, the day before is 1 DAYS; a past event is left out', () => {
    expect(nextConferenceRows(index.confs, '2027-01-02', '#E8C11C')[0]).toMatchObject({ big: 0, unit: 'NOW', main: 'VLSID 2027' });
    expect(nextConferenceRows(index.confs, '2027-01-01', '#E8C11C')[0]).toMatchObject({ big: 1, unit: 'DAYS', main: 'VLSID 2027' });
    expect(nextConferenceRows(index.confs, '2026-12-21', '#E8C11C').map((r) => r.main)).toEqual(['VLSID 2027', 'ASP-DAC 2027', 'SPIE Photonics West 2027']);
  });
});
