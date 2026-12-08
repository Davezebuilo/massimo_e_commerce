import type {Metadata} from 'next';
import {Cormorant_Garamond, Instrument_Sans} from 'next/font/google';
import {Providers} from '@/components/Providers';
import {site} from '@/config/site';
import './globals.css';

// The Massimo theme reads these variables for its heading and body families.
const display = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});
const body = Instrument_Sans({variable: '--font-body', subsets: ['latin']});

export const metadata: Metadata = {
  title: {default: site.name, template: `%s · ${site.name}`},
  description: site.description,
};

export default function RootLayout({children}: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
