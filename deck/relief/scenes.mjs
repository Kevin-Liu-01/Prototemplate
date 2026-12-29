// The carved scenes: what each relief map says and where it sits on the 1600 by 900 sheet.
// A section opens on the word for language or writing in one script; the cover is a wall of
// first letters, one per script. box is where the sign's ink is fitted, in sheet px.
const SUP = '/System/Library/Fonts/Supplemental/';
const KAT = new URL('../../public/atlas/fonts/', import.meta.url).pathname;

export const SIGNS = [
  { id: 'brand', text: '\u{12174}', file: SUP + 'NotoSansCuneiform-Regular.ttf', size: 760, box: [600, 90, 1500, 690], stroke: 10 },
  { id: 'design-system', text: '\u{133DE}', file: SUP + 'NotoSansEgyptianHieroglyphs-Regular.ttf', size: 900, box: [840, 60, 1440, 800], stroke: 9 },
  { id: 'website', text: '語', family: 'Songti SC', weight: 900, size: 900, box: [700, 60, 1440, 800] },
  { id: 'documentation', text: 'भाषा', file: KAT + 'KatagamiText-devanagari.woff2', weight: 700, size: 560, box: [520, 130, 1510, 640] },
  { id: 'blog', text: 'لغة', file: KAT + 'KatagamiText-arabic.woff2', weight: 700, size: 760, box: [560, 90, 1500, 660] },
  { id: 'developer-experience', text: '말', family: 'Apple SD Gothic Neo', weight: 800, size: 900, box: [1010, 80, 1500, 700] },
  { id: 'prototemplate', text: 'ภาษา', family: 'Sukhumvit Set', weight: 700, size: 560, box: [560, 110, 1510, 640] },
  { id: 'status', text: 'שפה', family: 'Arial Hebrew', weight: 700, size: 700, box: [520, 90, 1500, 600] },
  { id: 'closing', text: 'ことば', family: 'Hiragino Mincho ProN', weight: 600, size: 560, box: [200, 70, 1500, 480], stroke: 6 },
];

const L = [
  ['\u{41}', 'Katagami'],
  ['\u{13000}', 'EgyptianHieroglyphs'],
  ['\u{3A9}', 'Katagami'],
  ['\u{12000}', 'Cuneiform'],
  ['\u{639}', 'Arabic'],
  ['\u{6587}', 'JP'],
  ['\u{905}', 'Devanagari'],
  ['\u{D55C}', 'KR'],
  ['\u{5D0}', 'Arial Hebrew'],
  ['\u{3042}', 'JP'],
  ['\u{10000}', 'LinearB'],
  ['\u{416}', 'Katagami'],
  ['\u{10912}', 'Phoenician'],
  ['\u{E01}', 'Thonburi'],
  ['\u{10A10}', 'Kharoshthi'],
  ['\u{10D0}', 'Helvetica'],
  ['\u{10380}', 'Ugaritic'],
  ['\u{F40}', 'Kailasa'],
  ['\u{2D63}', 'Tifinagh'],
  ['\u{1200}', 'Kefa'],
  ['\u{11005}', 'Brahmi'],
  ['\u{561}', 'Mshtakan'],
  ['\u{A500}', 'Vai'],
  ['\u{710}', 'Syriac'],
  ['\u{B95}', 'Tamil Sangam MN'],
  ['\u{2C00}', 'Glagolitic'],
  ['\u{103A0}', 'OldPersian'],
  ['\u{13A3}', 'Galvji'],
  ['\u{1403}', 'CanadianAboriginal'],
  ['\u{A984}', 'Javanese'],
  ['\u{102B4}', 'Carian'],
  ['\u{10600}', 'LinearA'],
  ['\u{7DE}', 'NKo'],
  ['\u{16F00}', 'Miao'],
  ['\u{10330}', 'Gothic'],
  ['\u{1E900}', 'Adlam'],
];
const FILES = {
  Katagami: KAT + 'KatagamiText.woff2', Arabic: KAT + 'KatagamiText-arabic.woff2', Devanagari: KAT + 'KatagamiText-devanagari.woff2',
  JP: KAT + 'KatagamiCJKJP-press.woff2', KR: KAT + 'KatagamiCJKKR-press.woff2',
};
/** The wall's letters in reading order, each with the font file that draws it. */
export const WALL = L.map(([ch, name]) => ({ ch, name, file: FILES[name] ?? `${SUP}NotoSans${name}-Regular`, family: name }));
