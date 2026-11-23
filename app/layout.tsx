import type { Metadata } from 'next';
import './globals.css';
import { MarketplaceProvider } from '../lib/context/marketplace-context';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export const metadata: Metadata = {
  title: 'GoldMart | Live Indian Gold Jewellery Marketplace',
  description:
    'Buy certified BIS hallmarked gold jewellery priced dynamically at live bullion rates. Transparent price breakup with statutory 3% gold and 5% making GST.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[var(--paper)] text-[var(--ink)] antialiased">
        <MarketplaceProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
