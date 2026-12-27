import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/shop/CartDrawer';
import { WishlistDrawer } from '@/components/shop/WishlistDrawer';
import { CheckoutModal } from '@/components/shop/CheckoutModal';
import { SmoothScrollProvider } from '@/components/layout/SmoothScrollProvider';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aurelia Fine Jewelry | Haute Joaillerie & 3D Bespoke Atelier',
  description:
    'Discover sculptural rings, necklaces, earrings, and bracelets handcrafted in 18K gold and Platinum 950. Customize your piece in real-time 3D with GIA & IGI certified gemstones.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0A09] text-[#F5F0E6]">
        <SmoothScrollProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <WishlistDrawer />
          <CheckoutModal />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
