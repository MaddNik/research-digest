import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../components/Icon';
import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import { BTN } from '../components/PaperPanel';
import { useLists } from '../lib/bookmarks';
import { PAGE_CONFIG } from '../lib/listEngine';
import { savedEntries } from '../lib/saved';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import { receiveTransfer, transferLink } from '../lib/transfer';
import type { PageProps } from './common';

/** Copies the lists to another device by link, and takes in such a link when the page is opened with one. */
function Transfer({ data }: PageProps) {
  const [status, setStatus] = useState('Bookmarks, reading list and read marks. Open the link on the other device to add them there.');
  useEffect(() => {
    const got = receiveTransfer(window.location.hash, data);
    if (!got) return;
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    setStatus('From the link: ' + got.items + ' saved items and ' + got.read + ' read marks added.');
  }, [data]);
  const copy = async () => {
    const link = transferLink(window.location.origin);
    try {
      await navigator.clipboard.writeText(link);
      setStatus('Link copied. Open it on the other device.');
    } catch {
      setStatus('Copy this link: ' + link);
    }
  };
  return (
    <div style={{ marginTop: '32px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
      <button type="button" class="rt-o" onClick={copy} style={BTN}>
        <Icon name="open_in_new" size={18} />
        Copy link for another device
      </button>
      <span role="status" style={{ minWidth: 0, fontSize: '13px', lineHeight: 1.5, color: '#8A909A', overflowWrap: 'anywhere' }}>
        {status}
      </span>
    </div>
  );
}

/** Bookmarks and the reading list from `rt_lists`: papers, deep summaries and tools. */
export function MyResearch({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.saved;
  const [lists] = useLists();
  const nSaved = Object.keys(lists.saved).length;
  const nToread = Object.keys(lists.toread).length;
  return (
    <>
      <PageHeader
        kicker="YOU / STORED IN THIS BROWSER"
        h1a="My"
        h1b=" research"
        lede="Bookmarked papers and a reading list."
        sideLabel="LISTS"
        side={[
          { big: nSaved, unit: 'ITEMS', color: accent, main: 'Bookmarked', sub: 'kept until you remove them' },
          { big: nToread, unit: 'ITEMS', color: accent, main: 'To read', sub: 'your reading list' },
        ]}
        accent={accent}
      />
      <Transfer data={data} />
      <ListSection
        page="saved"
        items={savedEntries(lists, data)}
        config={PAGE_CONFIG.saved}
        title="Saved items"
        unit="items"
        today={today}
        runs={data.runs}
        accent={accent}
        emptyText="Nothing saved yet. Use the bookmark or reading-list button on any paper, deep summary or tool."
      />
    </>
  );
}
