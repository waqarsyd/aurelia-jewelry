import type { Metadata } from "next";
import { ShopProvider } from "../components/shop/ShopProvider";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./atelier.css";
import "./flagship.css";

export const metadata: Metadata = {
  title: "Aurelia Fine Jewelry | The Solitaire Study",
  description: "Explore the Aurelia Solitaire in a scroll-driven 3D study of fine jewelry craftsmanship, then personalize your own ring.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ShopProvider>{children}</ShopProvider></body></html>;
}
