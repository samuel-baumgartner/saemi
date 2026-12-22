import type { Viewport } from 'next';

/** Public pages have a light and a dark design. Saying so also stops phone browsers from recolouring them. */
export const publicViewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#d9ddde' },
    { media: '(prefers-color-scheme: dark)', color: '#16191c' },
  ],
};
