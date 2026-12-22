import { confEntry } from '../../lib/entries';
import { downloadIcs } from '../../lib/ics';
import type { Conference } from '../../lib/types';
import { Dialog, DialogBand } from '../Dialog';
import { Icon } from '../Icon';
import { BTN } from '../PaperPanel';

interface EventPanelProps {
  conf: Conference;
  today: string;
  onClose: () => void;
}

/** Conference overlay, opened by a calendar entry: dates, place, deadlines, description, website, Add to calendar. */
export function EventPanel({ conf, today, onClose }: EventPanelProps) {
  const e = confEntry(conf, today);
  const text = { margin: '14px 0 0', fontSize: '15px', lineHeight: 1.7, color: '#A9AEB6', fontWeight: 300 } as const;
  return (
    <Dialog label="Event" onClose={onClose} focusKey={e.id}>
      {(close) => (
        <>
          <DialogBand
            color={e.color}
            tag={conf.domain.toUpperCase()}
            note={e.dateSub.toUpperCase()}
            title={e.title}
            meta={e.meta}
            facts={e.chips.map((c) => ({ k: c.k.toUpperCase(), v: c.v }))}
            close={close}
          />
          <div class="rt-pbody" style={{ padding: '10px 36px 32px' }}>
            <p style={{ ...text, color: '#ECEDEF', fontWeight: 400 }}>{e.desc}</p>
            {e.more.map((m, i) => (
              <p key={i} style={text}>
                {m}
              </p>
            ))}
            <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {conf.url && (
                <a href={conf.url} target="_blank" rel="noopener" style={{ ...BTN, border: 0, background: e.color, color: '#0E0F11', fontWeight: 500 }}>
                  <Icon name="open_in_new" size={18} />
                  Conference website
                </a>
              )}
              {!conf.tba && (
                <button type="button" class="rt-o" onClick={() => downloadIcs(conf, today)} style={BTN}>
                  <Icon name="calendar_add_on" size={18} />
                  Add to calendar
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
