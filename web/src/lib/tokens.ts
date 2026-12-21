export const COLOR = {
  canvas: '#0E0F11',
  face: '#17181B',
  hairline: '#1E2024',
  outline: '#2A2D33',
  text: '#ECEDEF',
  textSecondary: '#A9AEB6',
  textMuted: '#8A909A',
  chartPanel: '#0A0A0B',
} as const;

export type Field = 'Photonics' | 'PQC' | 'FHE' | 'Cryptography' | 'Hardware Security';

export const FIELDS: readonly Field[] = ['Photonics', 'PQC', 'FHE', 'Cryptography', 'Hardware Security'];

export const FIELD_COLOR: Record<Field, string> = {
  Photonics: '#3BABC4',
  PQC: '#A779E9',
  FHE: '#CD8B3D',
  Cryptography: '#39B296',
  'Hardware Security': '#FB6154',
};

export const FIELD_LABEL: Record<Field, string> = {
  Photonics: 'Photonics',
  PQC: 'Post-quantum cryptography',
  FHE: 'Homomorphic encryption',
  Cryptography: 'Cryptography',
  'Hardware Security': 'Hardware security',
};

export const FIELD_SHORT: Record<Field, string> = {
  Photonics: 'Photonics',
  PQC: 'PQC',
  FHE: 'FHE',
  Cryptography: 'Cryptography',
  'Hardware Security': 'Hardware security',
};

export type PageKey =
  | 'home'
  | 'stats'
  | Field
  | 'conf'
  | 'sum'
  | 'reader'
  | 'tools'
  | 'tags'
  | 'archive'
  | 'saved'
  | 'search'
  | 'about'
  | 'vault';

const NEUTRAL = '#C4C8CE';

export const PAGE_ACCENT: Record<PageKey, string> = {
  home: '#FF8A00',
  stats: '#9CDCEB',
  ...FIELD_COLOR,
  conf: '#E8C11C',
  sum: '#DF768A',
  reader: '#DF768A',
  tools: '#83C167',
  tags: NEUTRAL,
  archive: NEUTRAL,
  saved: COLOR.text,
  search: COLOR.text,
  about: COLOR.text,
  vault: COLOR.text,
};

export type ConfDomain = 'Semiconductor' | 'Photonics' | 'Cryptography';

export const DOMAIN_COLOR: Record<ConfDomain, string> = {
  Semiconductor: '#CD8B3D',
  Photonics: '#3BABC4',
  Cryptography: '#39B296',
};

export const RAIL_WIDTH = 76;
