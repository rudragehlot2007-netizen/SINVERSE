import type { Metadata } from 'next';
import { Orbitron, Rajdhani, Space_Grotesk } from 'next/font/google';
import './globals.css';

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  weight: ['500', '600', '700', '800', '900'],
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const rajdhani = Rajdhani({
  subsets: ['latin'],
  variable: '--font-rajdhani',
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'SINVERSE DOOMSDAY | The End Is Just The Beginning',
  description:
    'Enter SINVERSE DOOMSDAY — a futuristic celebration of hackathons, esports, comic-con, cosplay, music, and dance. Register for the ultimate event on 31 January 2027.',
  openGraph: {
    title: 'SINVERSE DOOMSDAY | The End Is Just The Beginning',
    description:
      'A futuristic gathering of technology, creativity, competition, and entertainment on 31 January.',
    type: 'website',
    images: [
      {
        url: '/assets/hero-fallback.webp',
        width: 640,
        height: 360,
        alt: 'SINVERSE DOOMSDAY',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SINVERSE DOOMSDAY | The End Is Just The Beginning',
    description:
      'Enter SINVERSE DOOMSDAY — Hackathon, Esports, Comic-Con, Cosplay, Singing & Dancing on 31 January 2027.',
    images: ['/assets/hero-fallback.webp'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${spaceGrotesk.variable} ${rajdhani.variable} dark`}
    >
      <body className="min-h-screen bg-[#030504] text-[#F5F5F5] antialiased">
        {children}
      </body>
    </html>
  );
}
