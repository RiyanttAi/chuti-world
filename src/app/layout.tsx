import type { Metadata } from 'next';
import { Nunito, Poppins } from 'next/font/google';
import Chatbot from '@/components/Chatbot';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { getUser } from '@/lib/auth';
import { SITE_URL } from '@/config/business';

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-poppins', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'CHUTI WORLD – Online Toy Store', template: '%s | CHUTI WORLD' },
  description: 'CHUTI WORLD is an online toy store in Madurai. Shop remote control cars, drones, robots and more.',
  openGraph: { siteName: 'CHUTI WORLD', type: 'website', locale: 'en_IN', images: ['/logo.png'] },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en-IN" className={`${nunito.variable} ${poppins.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
        <StoreProvider userId={user?.id ?? null}>{children} <Chatbot /></StoreProvider>
      </body>
    </html>
  );
}
