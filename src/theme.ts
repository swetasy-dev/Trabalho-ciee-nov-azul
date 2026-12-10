import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/** Paleta: tons naturais, levemente quentes, contraste suave. */
export const C = {
  night: '#16120F',
  ink: '#2A2320',
  inkSoft: '#4A3F38',
  paper: '#EFE4D0',
  paperDark: '#DCCBB0',
  cream: '#FAF3E6',
  amber: '#E8A35A',
  amberDeep: '#C97B3A',
  terracotta: '#C8674A',
  sage: '#8DA383',
  sageDeep: '#5F7A5E',
  teal: '#4F7C80',
  tealDeep: '#2F5559',
  dusk: '#5B3A5E',
  sky: '#F6C88E',
};

export const F = {
  serif: '"Fraunces", Georgia, serif',
  sans: '"Inter", "Helvetica Neue", Arial, sans-serif',
  hand: '"Caveat", "Comic Sans MS", cursive',
  mono: '"IBM Plex Mono", "Courier New", monospace',
};

const fonts: [string, string, string, 'normal' | 'italic'][] = [
  ['Fraunces', 'fraunces-latin-300-italic.woff2', '300', 'italic'],
  ['Fraunces', 'fraunces-latin-400-italic.woff2', '400', 'italic'],
  ['Fraunces', 'fraunces-latin-400-normal.woff2', '400', 'normal'],
  ['Fraunces', 'fraunces-latin-600-normal.woff2', '600', 'normal'],
  ['Fraunces', 'fraunces-latin-700-normal.woff2', '700', 'normal'],
  ['Fraunces', 'fraunces-latin-900-normal.woff2', '900', 'normal'],
  ['Inter', 'inter-latin-400-normal.woff2', '400', 'normal'],
  ['Inter', 'inter-latin-500-normal.woff2', '500', 'normal'],
  ['Inter', 'inter-latin-600-normal.woff2', '600', 'normal'],
  ['Inter', 'inter-latin-700-normal.woff2', '700', 'normal'],
  ['Inter', 'inter-latin-800-normal.woff2', '800', 'normal'],
  ['Caveat', 'caveat-latin-500-normal.woff2', '500', 'normal'],
  ['Caveat', 'caveat-latin-700-normal.woff2', '700', 'normal'],
  ['IBM Plex Mono', 'ibm-plex-mono-latin-400-normal.woff2', '400', 'normal'],
  ['IBM Plex Mono', 'ibm-plex-mono-latin-500-normal.woff2', '500', 'normal'],
];

let loaded = false;
export const loadAllFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const [family, file, weight, style] of fonts) {
    loadFont({family, url: staticFile(`assets/fonts/${file}`), weight, style});
  }
};
