export const FALLBACK_COVER = {
  board: '#1137df',
  paper: '#f1f6ff',
  accent: '#accfff',
};

export const COVERS: Record<string, typeof FALLBACK_COVER> = {
  'the-nutcracker': { board: '#e6a2a2', paper: '#381216', accent: '#912020' },
  'translating-euclid': {
    board: '#ece3cc',
    paper: '#1d1a14',
    accent: '#b8321c',
  },
  'designing-docs-for-humans': FALLBACK_COVER,
  'rewriting-our-docs': {
    board: '#121212',
    paper: '#f4f4f5',
    accent: '#ff5a36',
  },
  'fuma-nama': { board: '#ff7127', paper: '#170a02', accent: '#411a08' },
};
