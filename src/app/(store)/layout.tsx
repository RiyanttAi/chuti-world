import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getSettings } from '@/lib/data';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header announcement={settings.announcement} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
    </>
  );
}
